import { Router, type Request, type Response } from 'express';
import { rateLimitAi, validateAiPayload } from '../middleware/security.ts';

export const bangunwebRouter = Router();

const SYSTEM_PROMPT = [
  'Kamu adalah Tugi AI di dalam aplikasi produktivitas pelajar TUGASIN!.',
  'Gunakan bahasa Indonesia yang ramah, ringkas, terstruktur, dan akurat.',
  'Fokus membantu manajemen tugas, teknik Pomodoro, ringkasan materi, dan latihan soal.',
].join(' ');

async function forwardToBangunWeb(model: string, messages: Array<{ role: string; content: string }>, context?: string) {
  const baseUrl = (process.env.BANGUNWEB_ROUTER_BASE_URL || 'https://router.bangunweb.id/v1').replace(/\/$/, '');
  const apiKey = process.env.BANGUNWEB_API_KEY;
  const timeoutMs = Number(process.env.AI_REQUEST_TIMEOUT_MS || 20000);

  if (!apiKey || apiKey.includes('replace_with_your_server_key')) {
    throw Object.assign(new Error('BANGUNWEB_API_KEY belum diisi di server'), { statusCode: 503 });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'X-Tugasin-Router': 'bangunweb-server-proxy',
      },
      body: JSON.stringify({
        model,
        temperature: 0.45,
        max_tokens: 750,
        messages: [
          { role: 'system', content: `${SYSTEM_PROMPT} Konteks: ${context || 'Pelajar'}` },
          ...messages.slice(-12),
        ],
      }),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw Object.assign(new Error(`Upstream BangunWeb ${response.status}`), { statusCode: response.status });
    }
    const data = (await response.json()) as {
      model?: string;
      choices?: Array<{ message?: { content?: string } }>;
    };
    const reply = data.choices?.[0]?.message?.content;
    if (!reply) throw new Error('Respons BangunWeb kosong');
    return { reply, model: data.model || model };
  } finally {
    clearTimeout(timer);
  }
}

bangunwebRouter.post('/ai', rateLimitAi, validateAiPayload, async (req: Request, res: Response) => {
  const primary = process.env.BANGUNWEB_DEFAULT_MODEL || 'tugasin-study-fast';
  const fallback = process.env.BANGUNWEB_FALLBACK_MODEL || 'tugasin-study-lite';
  const { messages, context } = req.body;

  try {
    const result = await forwardToBangunWeb(primary, messages, context);
    return res.json(result);
  } catch (err: any) {
    if (err?.statusCode === 503) {
      return res.status(503).json({ error: err.message });
    }
    try {
      const fb = await forwardToBangunWeb(fallback, messages, context);
      return res.json({ ...fb, fallbackUsed: true });
    } catch {
      return res.status(502).json({ error: 'BangunWeb Router sedang sibuk. Coba beberapa saat lagi.' });
    }
  }
});
