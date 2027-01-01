import React, { useState } from 'react';
import { Bot, Send, ShieldCheck } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Mascot } from '@/components/ui/Mascot';
import { QuickPromptChips } from '@/components/ai/QuickPromptChips';
import { sendAiMessage } from '@/lib/aiClient';

export const AiAssistantPage: React.FC = () => {
  const { aiConversations, appendAiTurn } = useAppStore();
  const [convId, setConvId] = useState<string | null>(aiConversations[0]?.id || null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const activeConv = aiConversations.find((c) => c.id === convId);
  const messages = activeConv?.messages_json || [];

  const send = async (text: string) => {
    const clean = text.trim();
    if (!clean || loading) return;
    setInput('');
    setLoading(true);
    const history = [...messages.map((m) => ({ role: m.role, content: m.content })), { role: 'user' as const, content: clean }];
    const res = await sendAiMessage(history);
    const nextId = await appendAiTurn(convId, clean, res.reply, res.model);
    setConvId(nextId);
    setLoading(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold text-pastel-ink">Tugi AI • Asisten Belajar</h2>
          <p className="text-sm font-semibold text-pastel-ink-soft">Terhubung ke BangunWeb Router melalui server-side proxy aman.</p>
        </div>
        <Badge tone="mint">
          <ShieldCheck className="w-3.5 h-3.5" /> API Key Aman di Server
        </Badge>
      </div>

      <Card className="flex flex-col h-[520px] p-4 gap-4">
        <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-3 p-6">
              <Mascot mood="happy" size={92} />
              <p className="font-display font-bold text-lg text-pastel-ink">Halo! Mau dibantu belajar apa hari ini?</p>
              <p className="text-xs font-semibold text-pastel-ink-soft max-w-md">
                Kamu bisa minta Tugi memecah tugas besar, merangkum materi, atau menyusun jadwal belajar. Kalau offline, mode bantu lokal tetap jalan!
              </p>
              <QuickPromptChips onSelect={send} />
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[82%] rounded-3xl px-4 py-3 text-sm font-semibold whitespace-pre-line border-2 ${
                    m.role === 'user'
                      ? 'bg-pastel-sky-light border-pastel-sky text-[#1F536B]'
                      : 'bg-pastel-lavender-light border-pastel-lavender text-[#3B2650]'
                  }`}
                >
                  {m.role === 'assistant' && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold mb-1 opacity-75">
                      <Bot className="w-3 h-3" /> Tugi AI
                    </span>
                  )}
                  <p>{m.content}</p>
                </div>
              </div>
            ))
          )}
          {loading && (
            <div className="text-xs font-bold text-[#52396E] px-3 animate-pulse">Tugi sedang menyiapkan penjelasan...</div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex gap-2 pt-2 border-t border-pastel-ink/10"
        >
          <input
            className="kawaii-input flex-1"
            placeholder="Tulis pertanyaan atau tempel catatan untuk diringkas..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <Button type="submit" variant="lavender" disabled={loading}>
            <Send className="w-4 h-4" /> Kirim
          </Button>
        </form>
      </Card>
    </div>
  );
};
