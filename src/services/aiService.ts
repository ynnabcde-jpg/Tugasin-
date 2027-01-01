export interface AIModelInfo {
  id: string;
  name?: string;
  supportsVision?: boolean;
}

export type AIChatContentPart =
  | { type: 'text'; text: string }
  | { type: 'image_url'; image_url: { url: string } };

export interface AIChatPayload {
  proxyUrl: string;
  model: string;
  messages: { role: 'user' | 'assistant' | 'system'; content: string | AIChatContentPart[] }[];
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
  signal?: AbortSignal;
  onToken?: (chunk: string) => void;
}

export type AIProviderStatus = 'ready' | 'configuration_required' | 'offline' | 'error';

export function resolveProxyUrl(override?: string): string {
  const raw = (override?.trim() || (import.meta.env.VITE_AI_PROXY_URL as string | undefined) || '').trim();
  return raw.replace(/\/+$/, '');
}

export function getAIStatus(overrideProxy?: string): AIProviderStatus {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return 'offline';
  const url = resolveProxyUrl(overrideProxy);
  if (!url) return 'configuration_required';
  return 'ready';
}

export async function fetchAvailableModels(proxyUrl: string): Promise<{
  models: AIModelInfo[];
  error?: string;
}> {
  const base = resolveProxyUrl(proxyUrl);
  if (!base) return { models: [], error: 'URL proxy AI belum diatur (CONFIGURATION REQUIRED).' };
  if (!navigator.onLine) return { models: [], error: 'Kamu sedang offline. Cek koneksi internet dulu, ya.' };

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(`${base}/api/models`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: ctrl.signal,
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      return { models: [], error: `Proxy mengembalikan status ${res.status}. ${text.slice(0, 160)}` };
    }
    const json = (await res.json()) as { data?: { id: string; name?: string; vision?: boolean }[]; models?: AIModelInfo[] };
    const list = Array.isArray(json.models)
      ? json.models
      : Array.isArray(json.data)
      ? json.data.map((m) => ({ id: m.id, name: m.name || m.id, supportsVision: Boolean(m.vision) }))
      : [];
    return { models: list };
  } catch (err) {
    return {
      models: [],
      error: err instanceof Error ? err.message : 'Gagal menghubungi proxy AI.',
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function testAIConnection(proxyUrl: string): Promise<{ ok: boolean; message: string; modelCount?: number }> {
  const base = resolveProxyUrl(proxyUrl);
  if (!base) {
    return { ok: false, message: 'CONFIGURATION REQUIRED: Isi URL proxy Cloudflare Worker / server di Pengaturan AI.' };
  }
  if (!navigator.onLine) {
    return { ok: false, message: 'Sedang offline. Hubungkan internet untuk menguji koneksi.' };
  }
  try {
    const res = await fetch(`${base}/api/health`, { method: 'GET' });
    if (!res.ok) {
      return { ok: false, message: `Server merespons status ${res.status}. Periksa deployment proxy.` };
    }
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; configured?: boolean; message?: string };
    if (data.configured === false) {
      return { ok: false, message: 'Proxy berjalan, tetapi BANGUNWEB_API_KEY belum diset di server.' };
    }
    const modelRes = await fetchAvailableModels(base);
    return {
      ok: true,
      modelCount: modelRes.models.length,
      message: modelRes.models.length > 0
        ? `Terhubung! ${modelRes.models.length} model tersedia.`
        : 'Proxy merespons normal, tetapi daftar model kosong atau perlu dicek terhadap dokumentasi BangunWeb.',
    };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Tidak bisa menjangkau URL proxy.' };
  }
}

export async function sendAIChatRequest(payload: AIChatPayload): Promise<{ content: string; modelUsed: string }> {
  const base = resolveProxyUrl(payload.proxyUrl);
  if (!base) {
    throw new Error('CONFIGURATION REQUIRED: URL proxy AI belum dikonfigurasi. Atur di Pengaturan > AI.');
  }
  if (!navigator.onLine) {
    throw new Error('Sedang offline. Riwayat chat tetap bisa dibaca dan drafmu disimpan.');
  }

  const res = await fetch(`${base}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: payload.stream ? 'text/event-stream, application/json' : 'application/json' },
    signal: payload.signal,
    body: JSON.stringify({
      model: payload.model || undefined,
      messages: payload.messages,
      temperature: payload.temperature,
      max_tokens: payload.maxTokens,
      stream: Boolean(payload.stream),
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Permintaan AI gagal (${res.status}): ${body.slice(0, 220) || 'Cek konfigurasi proxy & API key.'}`);
  }

  const contentType = res.headers.get('content-type') || '';
  if (payload.stream && contentType.includes('text/event-stream') && res.body) {
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let full = '';
    let modelUsed = payload.model;

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        const raw = trimmed.slice(5).trim();
        if (raw === '[DONE]') continue;
        try {
          const parsed = JSON.parse(raw) as {
            model?: string;
            choices?: { delta?: { content?: string }; message?: { content?: string } }[];
          };
          if (parsed.model) modelUsed = parsed.model;
          const chunk = parsed.choices?.[0]?.delta?.content ?? parsed.choices?.[0]?.message?.content ?? '';
          if (chunk) {
            full += chunk;
            payload.onToken?.(chunk);
          }
        } catch {
          // Lewati baris non-JSON yang tidak relevan
        }
      }
    }
    return { content: full, modelUsed };
  }

  const data = (await res.json()) as {
    model?: string;
    choices?: { message?: { content?: string } }[];
    content?: string;
  };
  const content = data.choices?.[0]?.message?.content ?? data.content ?? '';
  if (!content) {
    throw new Error('Respons dari provider AI kosong.');
  }
  return { content, modelUsed: data.model || payload.model };
}

export const AI_TOOLS = [
  { id: 'explain_topic', label: 'Jelaskan Materi', placeholder: 'Topik apa yang mau dipahami lebih mudah?' },
  { id: 'solve_homework', label: 'Bantu Kerjakan PR', placeholder: 'Tulis soalnya, biar dibantu langkah demi langkah...' },
  { id: 'summarize', label: 'Ringkas Materi', placeholder: 'Tempel teks atau pilih materi yang mau diringkas...' },
  { id: 'make_notes', label: 'Buat Catatan', placeholder: 'Mau bikin catatan rapi tentang topik apa?' },
  { id: 'generate_quiz', label: 'Buat Kuis', placeholder: 'Tulis materi atau bab untuk dijadikan soal latihan...' },
  { id: 'flashcards', label: 'Buat Flashcard', placeholder: 'Topik apa yang mau dijadikan kartu tanya-jawab?' },
  { id: 'essay_assistant', label: 'Bantu Esai', placeholder: 'Ceritakan tema, argumen, atau kerangka esaimu...' },
  { id: 'grammar_checker', label: 'Cek Tata Bahasa', placeholder: 'Tempel paragraf yang mau diperiksa...' },
  { id: 'translate', label: 'Terjemahkan', placeholder: 'Masukkan kalimat yang mau diterjemahkan...' },
  { id: 'math_assistant', label: 'Asisten Matematika', placeholder: 'Tulis persamaan atau soal cerita matematika...' },
  { id: 'study_plan', label: 'Susun Jadwal Belajar', placeholder: 'Tulis target ujian, mapel, dan waktu luangmu...' },
  { id: 'exam_prep', label: 'Persiapan Ujian', placeholder: 'Ujian mapel apa dan materi apa yang keluar?' },
  { id: 'question_gen', label: 'Buat Pertanyaan', placeholder: 'Tulis bab untuk membuat soal latihan diskusi...' },
  { id: 'answer_eval', label: 'Evaluasi Jawaban', placeholder: 'Tempel soal dan jawabanmu untuk diberi masukan...' },
] as const;

export const AI_SUBJECTS = [
  'Matematika', 'Fisika', 'Kimia', 'Biologi', 'Sejarah', 'Geografi', 'Ekonomi',
  'Bahasa Indonesia', 'Bahasa Inggris', 'Informatika', 'Bisnis', 'Pemasaran', 'Lainnya',
] as const;
