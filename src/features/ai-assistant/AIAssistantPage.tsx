import './ios-bubbles.css';
import { IOSTailSvg, UserMessageLongPress, UserMessageMenuHost, type UserMessageTarget } from './UserMessageMenu';
import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Copy, Plus, RefreshCw, Sparkles, Trash2, WifiOff } from 'lucide-react';
import { useDataStore } from '@/stores/useDataStore';
import { useUIStore } from '@/stores/useUIStore';
import {
  AI_SUBJECTS, AI_TOOLS, fetchAvailableModels, getAIStatus, resolveProxyUrl, sendAIChatRequest,
  type AIModelInfo, type AIChatContentPart,
} from '@/services/aiService';
import type { AIConversation, AIMessage, AIMessageAttachment } from '@/types/models';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { MarkdownRenderer } from '@/components/ui/MarkdownRenderer';
import { createId } from '@/utils/id';
import { ChatComposer, ImagePreviewModal, MessageAttachments, buildOutgoingUserContent, defaultAttachmentPrompt } from './ChatComposer';

export const AIAssistantPage: React.FC = () => {
  const conversations = useDataStore((s) => s.aiConversations);
  const messagesByConv = useDataStore((s) => s.aiMessagesByConv);
  const settings = useDataStore((s) => s.settings);
  const tasks = useDataStore((s) => s.tasks);
  const notes = useDataStore((s) => s.notes);
  const subjects = useDataStore((s) => s.subjects);
  const saveAIConversation = useDataStore((s) => s.saveAIConversation);
  const deleteAIConversation = useDataStore((s) => s.deleteAIConversation);
  const saveAIMessage = useDataStore((s) => s.saveAIMessage);
  const deleteAIMessagesFrom = useDataStore((s) => s.deleteAIMessagesFrom);
  const [userMenuTarget, setUserMenuTarget] = useState<UserMessageTarget | null>(null);
  const updateSettings = useDataStore((s) => s.updateSettings);
  const aiPrefill = useUIStore((s) => s.aiPrefill);
  const setAIPrefill = useUIStore((s) => s.setAIPrefill);
  const setRoute = useUIStore((s) => s.setRoute);
  const pushToast = useUIStore((s) => s.pushToast);

  const [activeConvId, setActiveConvId] = useState<string | null>(conversations[0]?.id ?? null);
  const [selectedTool, setSelectedTool] = useState<string>('explain_topic');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [attachContext, setAttachContext] = useState(false);
  const [input, setInput] = useState('');
  const [generating, setGenerating] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [pendingAttachments, setPendingAttachments] = useState<AIMessageAttachment[]>([]);
  const [thinkHarder, setThinkHarder] = useState(false);
  const [previewImage, setPreviewImage] = useState<{ url: string; name: string } | null>(null);
  const [models, setModels] = useState<AIModelInfo[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  const aiStatus = getAIStatus(settings.aiProxyUrl);
  const activeMessages = activeConvId ? (messagesByConv[activeConvId] ?? []) : [];

  const chatContainerRef = useRef<HTMLDivElement | null>(null);
  const shouldAutoScrollRef = useRef(true);
  const autoScrollIgnoreUntilRef = useRef(0);
  const didInitialScrollRef = useRef(false);
  const prevMessageCountRef = useRef(activeMessages.length);
  const prevGeneratingRef = useRef(generating);
  const lastMessageKey = activeMessages.length > 0 ? String(activeMessages[activeMessages.length - 1].id ?? '') : '';
  const prevLastMessageKeyRef = useRef(lastMessageKey);

  const scrollChatToBottom = (behavior: ScrollBehavior = 'smooth') => {
    const el = chatContainerRef.current;
    if (!el) return;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distance <= 2) return;
    autoScrollIgnoreUntilRef.current = Date.now() + (behavior === 'smooth' ? 450 : 60);
    el.scrollTo({ top: el.scrollHeight, behavior });
  };

  const handleChatScroll = () => {
    if (Date.now() < autoScrollIgnoreUntilRef.current) return;
    const el = chatContainerRef.current;
    if (!el) return;
    shouldAutoScrollRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 140;
  };

  useEffect(() => {
    if (!didInitialScrollRef.current && activeMessages.length > 0) {
      didInitialScrollRef.current = true;
      shouldAutoScrollRef.current = true;
      const initRaf = window.requestAnimationFrame(() => scrollChatToBottom('auto'));
      return () => window.cancelAnimationFrame(initRaf);
    }

    const countIncreased = activeMessages.length > prevMessageCountRef.current;
    const countChanged = activeMessages.length !== prevMessageCountRef.current;
    const lastKeyChanged = lastMessageKey !== prevLastMessageKeyRef.current;
    const startedGenerating = generating && !prevGeneratingRef.current;
    const finishedGenerating = !generating && prevGeneratingRef.current;
    prevMessageCountRef.current = activeMessages.length;
    prevGeneratingRef.current = generating;
    prevLastMessageKeyRef.current = lastMessageKey;

    if (startedGenerating || countIncreased || lastKeyChanged) {
      shouldAutoScrollRef.current = true;
    }

    if (!shouldAutoScrollRef.current && !startedGenerating) return;
    if (!countChanged && !lastKeyChanged && !startedGenerating && !finishedGenerating && !streamingText) return;

    const behavior: ScrollBehavior = streamingText && generating ? 'auto' : 'smooth';
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      scrollChatToBottom(behavior);
      raf2 = window.requestAnimationFrame(() => scrollChatToBottom(behavior));
    });
    const timer = window.setTimeout(() => {
      if (shouldAutoScrollRef.current || startedGenerating) {
        scrollChatToBottom(behavior);
      }
    }, 120);

    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      window.clearTimeout(timer);
    };
  }, [activeMessages.length, lastMessageKey, generating, streamingText]);

  useEffect(() => {
    if (aiPrefill) {
      if (aiPrefill.toolId) setSelectedTool(aiPrefill.toolId);
      if (aiPrefill.prompt) setInput(aiPrefill.prompt);
      if (aiPrefill.subject) setSelectedSubject(aiPrefill.subject);
      setAIPrefill(null);
    }
  }, [aiPrefill, setAIPrefill]);

  useEffect(() => {
    const proxy = resolveProxyUrl(settings.aiProxyUrl);
    if (!proxy || !navigator.onLine) return;
    void fetchAvailableModels(proxy).then((res) => {
      if (res.models.length > 0) setModels(res.models);
    });
  }, [settings.aiProxyUrl]);

  const ensureConversation = async (firstTitle: string): Promise<string> => {
    if (activeConvId && conversations.some((c) => c.id === activeConvId)) return activeConvId;
    const now = new Date().toISOString();
    const conv: AIConversation = {
      id: createId('conv'),
      userId: '',
      title: firstTitle.slice(0, 48) || 'Obrolan Baru',
      subjectId: null,
      language: settings.aiLanguage,
      draft: '',
      createdAt: now,
      updatedAt: now,
    };
    await saveAIConversation(conv);
    setActiveConvId(conv.id);
    return conv.id;
  };

  const buildContextBlock = (): string => {
    if (!attachContext) return '';
    const subNames = subjects.map((s) => s.name).slice(0, 8).join(', ');
    const openTasks = tasks.filter((t) => t.status !== 'done' && !t.archived).slice(0, 5)
      .map((t) => `- ${t.title}${t.deadline ? ` (deadline ${t.deadline})` : ''}`).join('\n');
    const recentNote = notes[0] ? `${notes[0].title}: ${notes[0].content.slice(0, 200)}` : '';
    return `\n\n[Konteks Akademik Pengguna]\nMapel: ${subNames || '-'}\nTugas aktif:\n${openTasks || '-'}\nCatatan terbaru: ${recentNote || '-'}`;
  };

  const handleSend = async (overrideText?: string, overrideAttachments?: AIMessageAttachment[], overrideHistory?: AIMessage[]) => {
    const text = (overrideText ?? input).trim();
    const isOverride = overrideText !== undefined || overrideAttachments !== undefined;
    const currentAttachments = overrideAttachments !== undefined ? overrideAttachments : (overrideText ? [] : pendingAttachments);
    const hasAttachments = currentAttachments.length > 0;
    if ((!text && !hasAttachments) || generating) return;
    const effectiveText = text || defaultAttachmentPrompt(currentAttachments);
    if (aiStatus === 'configuration_required') {
      pushToast({
        title: 'AI belum dikonfigurasi',
        description: 'Atur URL proxy Cloudflare Worker di Pengaturan > AI terlebih dahulu.',
        variant: 'warning',
      });
      return;
    }
    if (aiStatus === 'offline') {
      pushToast({ title: 'Sedang offline', description: 'Pesan tidak dikirim. Drafmu tetap tersimpan.', variant: 'warning' });
      return;
    }

    const convId = await ensureConversation(effectiveText);
    const userMsg: AIMessage = {
      id: createId('msg'),
      conversationId: convId,
      role: 'user',
      content: effectiveText,
      toolUsed: selectedTool,
      model: null,
      createdAt: new Date().toISOString(),
          ...(hasAttachments ? { attachments: currentAttachments } : {}),
    };
    await saveAIMessage(userMsg);
    if (!isOverride) setInput('');
    if (!isOverride) setPendingAttachments([]);

    const toolObj = AI_TOOLS.find((t) => t.id === selectedTool);
    const systemPrompt = ((`Kamu adalah Tugasin AI, asisten belajar ramah berbahasa ${settings.aiLanguage === 'en' ? 'Inggris' : 'Indonesia'} untuk siswa. Bantu dengan jelas, terstruktur, dan mudah dipahami. Mode alat: ${toolObj?.label || 'Umum'}${selectedSubject ? `. Mata pelajaran: ${selectedSubject}` : ''}.${buildContextBlock()}`) + (thinkHarder ? '\n\nMODE BERPIKIR LEBIH KERAS AKTIF: Analisis pertanyaan secara mendalam, uraikan penalaran langkah demi langkah, periksa kembali hitungan atau asumsi sebelum menyimpulkan, lalu sajikan jawaban secara runtut.' : '')) + "\n\nFORMAT MATEMATIKA & PENULISAN: Untuk semua rumus dan hitungan (pecahan, perkalian, pembagian, penjumlahan, pengurangan, pangkat, akar, persamaan), gunakan LaTeX valid yang kompatibel dengan KaTeX: \\(...\\) untuk rumus di dalam kalimat dan \\[...\\] untuk langkah hitung tersendiri. Gunakan \\frac{a}{b} untuk pecahan, \\times untuk perkalian (×), \\div untuk pembagian (÷), + untuk penjumlahan, - untuk pengurangan, dan \\boxed{...} untuk hasil akhir. Pecah langkah hitung panjang menjadi satu langkah per baris agar rapi dan terbaca jelas di layar HP.";

    const history: { role: 'user' | 'assistant' | 'system'; content: string | AIChatContentPart[] }[] = [
      ...(overrideHistory ?? activeMessages)
        .filter((m) => m.id !== userMsg.id)
        .slice(-8)
        .map((m) => ({
          role: m.role,
          content:
            m.content +
            (m.attachments ?? [])
              .filter((a) => a.kind === 'file' && a.textContent)
              .map((a) => `\n\n[Isi file "${a.name}"]\n${(a.textContent || '').slice(0, 4000)}`)
              .join('') +
            ((m.attachments ?? []).some((a) => a.kind === 'image')
              ? '\n[Pengguna sebelumnya melampirkan gambar]'
              : ''),
        })),
      { role: 'user', content: buildOutgoingUserContent(effectiveText, currentAttachments) },
    ];
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setGenerating(true);
    setStreamingText('');

    try {
      const res = await sendAIChatRequest({
        proxyUrl: settings.aiProxyUrl,
        model: settings.aiModel,
        messages: [{ role: 'system', content: systemPrompt }, ...history],
        temperature: settings.aiTemperature,
        maxTokens: thinkHarder ? Math.max(settings.aiMaxTokens || 1024, 2048) : settings.aiMaxTokens,
        stream: settings.aiStreaming,
        signal: ctrl.signal,
        onToken: (chunk) => setStreamingText((s) => s + chunk),
      });
      await saveAIMessage({
        id: createId('msg'),
        conversationId: convId,
        role: 'assistant',
        content: res.content,
        toolUsed: selectedTool,
        model: res.modelUsed || null,
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        const msg = err instanceof Error ? err.message : 'Gagal menghubungi layanan AI.';
        await saveAIMessage({
          id: createId('msg'),
          conversationId: convId,
          role: 'assistant',
          content: msg,
          toolUsed: selectedTool,
          model: null,
          createdAt: new Date().toISOString(),
          error: true,
        });
      }
    } finally {
      setGenerating(false);
      setStreamingText('');
      abortRef.current = null;
    }
  };
  const handleEditUserMessage = async (
    msg: AIMessage,
    newText: string,
    newAttachments: AIMessageAttachment[],
  ) => {
    if (generating) {
      pushToast({ title: 'Tunggu jawaban AI selesai dulu', variant: 'warning' });
      return;
    }
    const convMsgs = messagesByConv[msg.conversationId] ?? activeMessages;
    const idx = convMsgs.findIndex((x) => x.id === msg.id);
    const prior = idx >= 0 ? convMsgs.slice(0, idx) : [];
    await deleteAIMessagesFrom(msg.conversationId, msg.id);
    await handleSend(newText, newAttachments, prior);
  };


  const handleNewChat = async () => {
    const now = new Date().toISOString();
    const conv: AIConversation = {
      id: createId('conv'),
      userId: '',
      title: 'Percakapan Baru',
      subjectId: null,
      language: settings.aiLanguage,
      draft: '',
      createdAt: now,
      updatedAt: now,
    };
    await saveAIConversation(conv);
    setActiveConvId(conv.id);
  };

  const currentToolMeta = AI_TOOLS.find((t) => t.id === selectedTool) || AI_TOOLS[0];

  return (
    <div className="tugasin-ai-page w-full min-w-0 max-w-full space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-[#E3A64F]" /> Tugasin AI Assistant
          </h1>
          <p className="text-xs sm:text-sm text-[#5A648E] dark:text-[#AAB4DA]">
            Asisten belajar terhubung lewat proxy server-side yang aman (BangunWeb AI Router).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone={aiStatus === 'ready' ? 'green' : aiStatus === 'offline' ? 'yellow' : 'red'}>
            {aiStatus === 'ready' ? 'Proxy Terkonfigurasi' : aiStatus === 'offline' ? 'Offline' : 'CONFIGURATION REQUIRED'}
          </Badge>
          {models.length > 0 && (
            <select
              value={settings.aiModel}
              onChange={(e) => void updateSettings({ aiModel: e.target.value })}
              className="rounded-xl border border-[#D4DDF8] dark:border-[#3A4674] bg-white dark:bg-[#1F2644] px-2.5 py-1.5 text-xs font-bold"
            >
              <option value="">Model default server</option>
              {models.map((m) => <option key={m.id} value={m.id}>{m.name || m.id}</option>)}
            </select>
          )}
        </div>
      </div>

      {aiStatus === 'configuration_required' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#FCCE8E] bg-[#FFF8EB] dark:bg-[#3F3220] px-4 py-3 text-xs text-[#7F5210] dark:text-[#FCCE8E]">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              <strong>CONFIGURATION REQUIRED:</strong> URL proxy AI belum diisi. Aplikasi tidak pernah menampilkan jawaban AI palsu.
              Deploy Cloudflare Worker di folder <code className="font-mono">backend/cloudflare-worker</code> lalu isi URL-nya di Pengaturan AI.
            </span>
          </div>
          <Button size="sm" variant="warm" onClick={() => setRoute('settings')}>Buka Pengaturan AI</Button>
        </div>
      )}

      {aiStatus === 'offline' && (
        <div className="flex items-center gap-2 rounded-3xl border border-[#FCCE8E] bg-[#FFF8EB] px-4 py-2.5 text-xs font-bold text-[#7F5210]">
          <WifiOff className="h-4 w-4" /> Sedang offline — riwayat percakapan tetap bisa dibaca, pengiriman aktif saat terhubung kembali.
        </div>
      )}

      <div className="grid lg:grid-cols-4 gap-4 min-h-[540px] min-w-0 max-w-full">
        {/* Chat Sidebar */}
        <div className="card-glass rounded-3xl p-3.5 space-y-2.5">
          <Button size="sm" className="w-full" icon={<Plus className="h-4 w-4" />} onClick={() => void handleNewChat()}>
            Chat Baru
          </Button>
          <div className="space-y-1.5 max-h-[460px] overflow-y-auto">
            {conversations.length === 0 ? (
              <p className="py-8 text-center text-[11px] text-[#6B759E] dark:text-[#9CA8CF]">Belum ada riwayat obrolan.</p>
            ) : (
              conversations.map((c) => (
                <div
                  key={c.id}
                  className={`flex items-center justify-between gap-1 rounded-2xl px-3 py-2 text-xs transition ${
                    activeConvId === c.id ? 'bg-[#EBF4FF] dark:bg-[#233963] font-extrabold' : 'hover:bg-[#F5F8FF] dark:hover:bg-[#242D50]'
                  }`}
                >
                  <button type="button" onClick={() => setActiveConvId(c.id)} className="truncate flex-1 text-left">
                    {c.title}
                  </button>
                  <button type="button" onClick={() => void deleteAIConversation(c.id)} className="text-[#B93844] p-0.5"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="card-glass rounded-3xl p-4 sm:p-5 lg:col-span-3 flex flex-col gap-3">
          {/* 14 Tool Selector */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 w-full min-w-0 max-w-full">
            {AI_TOOLS.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => setSelectedTool(tool.id)}
                className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                  selectedTool === tool.id
                    ? 'bg-[#182058] text-white dark:bg-[var(--color-primary)] dark:text-[#182058]'
                    : 'bg-[#EEF2FF] text-[#4E5882] dark:bg-[#273054] dark:text-[#C5CEEC]'
                }`}
              >
                {tool.label}
              </button>
            ))}
          </div>

          {/* 13 Subject Chips + Context Toggle */}
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="rounded-xl border border-[#D4DDF8] dark:border-[#3A4674] bg-white dark:bg-[#1A203A] px-2.5 py-1 font-bold"
            >
              <option value="">Mapel: Umum</option>
              {AI_SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            
          </div>

          {/* Messages */}
          <div className="flex-1 min-h-[280px] max-h-[420px] overflow-y-auto space-y-3 pr-1" ref={chatContainerRef} onScroll={handleChatScroll}>
            {activeMessages.length === 0 && !generating ? (
              <div className="py-12 text-center space-y-1">
                <Sparkles className="h-7 w-7 mx-auto text-[#E3A64F]" />
                <p className="font-display text-sm font-extrabold">Tanya apa saja seputar pelajaranmu</p>
                <p className="text-xs text-[#6B759E] dark:text-[#9CA8CF]">Pilih alat bantu di atas, tulis soal atau topik, lalu tekan Kirim.</p>
              </div>
            ) : (
              activeMessages.map((m, idx, arr) => {
                    const prevMsg = arr[idx - 1];
                    const nextMsg = arr[idx + 1];
                    const isGroupStart = !prevMsg || prevMsg.role !== m.role;
                    const isTail = !nextMsg || nextMsg.role !== m.role;
                    return (
                      <div
                        key={m.id}
                        className={`ios-msg-row ${m.role === 'user' ? 'ios-msg-row-user' : 'ios-msg-row-assistant'}`}
                        data-group-start={isGroupStart ? 'true' : 'false'}
                      >
                        {m.role === 'user' ? (
                          <UserMessageLongPress
                            message={m}
                            isTail={isTail}
                            isMenuOpen={userMenuTarget?.message.id === m.id}
                            onOpenMenu={setUserMenuTarget}
                          >
                            {m.attachments && m.attachments.length > 0 && (
                              <MessageAttachments attachments={m.attachments} onPreview={setPreviewImage} />
                            )}
                            {m.content && <div className="whitespace-pre-wrap">{m.content}</div>}
                          </UserMessageLongPress>
                        ) : (
                          <>
                            <div
                              className="ios-bubble ios-bubble-assistant"
                              data-tail={isTail ? 'true' : 'false'}
                              data-error={m.error ? 'true' : 'false'}
                            >
                              {m.attachments && m.attachments.length > 0 && (
                                <MessageAttachments attachments={m.attachments} onPreview={setPreviewImage} />
                              )}
                              <MarkdownRenderer content={m.content} />
                              {isTail && <IOSTailSvg variant={m.error ? 'error' : 'assistant'} />}
                            </div>
                            {m.role === 'assistant' && !m.error && (
                              <div className="ios-assistant-meta">
                                {m.model && <span>{m.model}</span>}
                                <button
                                  type="button"
                                  onClick={() => { void navigator.clipboard?.writeText(m.content); pushToast({ title: 'Disalin', variant: 'info' }); }}
                                  className="inline-flex items-center gap-1 hover:underline"
                                >
                                  <Copy className="h-3 w-3" /> Salin
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const lastUser = [...activeMessages].reverse().find((x) => x.role === 'user');
                                    if (lastUser) void handleSend(lastUser.content, lastUser.attachments);
                                  }}
                                  className="inline-flex items-center gap-1 hover:underline"
                                >
                                  <RefreshCw className="h-3 w-3" /> Ulangi
                                </button>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })
            )}
            {generating && (
                  <div className="ios-msg-row ios-msg-row-assistant" data-group-start="true">
                    <div className="ios-bubble ios-bubble-assistant" data-tail="true" data-error="false">
                      {streamingText ? <MarkdownRenderer content={streamingText} /> : <span className="text-xs font-bold text-[#6B759E]">Sedang menyusun jawaban...</span>}
                      <IOSTailSvg variant="assistant" />
                    </div>
                  </div>
                )}
          </div>

          {/* Input Bar */}
          <ChatComposer
            input={input}
            onInputChange={setInput}
            placeholder={currentToolMeta.placeholder}
            generating={generating}
            attachments={pendingAttachments}
            onAttachmentsChange={setPendingAttachments}
            thinkHarder={thinkHarder}
            onToggleThinkHarder={() => setThinkHarder((v) => !v)}
            includeContext={attachContext}
            onToggleContext={() => setAttachContext((v) => !v)}
            onSend={() => void handleSend()}
            onStop={() => abortRef.current?.abort()}
            onNotify={(title, description, variant = 'warning') => pushToast({ title, description, variant })}
          />
        </div>
      </div>
    
      <ImagePreviewModal image={previewImage} onClose={() => setPreviewImage(null)} />
    
      <UserMessageMenuHost
        target={userMenuTarget}
        onCloseMenu={() => setUserMenuTarget(null)}
        onNotify={(title, variant) => pushToast({ title, variant })}
        onEditSubmit={handleEditUserMessage}
      />
</div>
  );
};
