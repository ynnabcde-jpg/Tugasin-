/**
 * TUGASIN! Serverless Proxy -> BangunWeb Router
 * Menjaga BANGUNWEB_API_KEY tetap 100% di sisi server.
 */

interface IncomingMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

const SYSTEM_PROMPT = [
  'Kamu adalah Tugi AI, asisten belajar ramah berbahasa Indonesia di aplikasi TUGASIN!.',
  'Gaya bahasamu hangat, suportif, ringkas, dan jelas untuk pelajar SMA/SMK.',
  'Bantu memecah tugas, merangkum catatan, membuat latihan soal, dan memberi saran fokus Pomodoro.',
  'Tolak topik berbahaya dan arahkan kembali ke tujuan akademik.',
].join(' ');

export default async function handler(req: any, res: any) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.BANGUNWEB_API_KEY;
  const baseUrl = (process.env.BANGUNWEB_ROUTER_BASE_URL || 'https://router.bangunweb.id/v1').replace(/\/$/, '');
  const primaryModel = process.env.BANGUNWEB_DEFAULT_MODEL || 'tugasin-study-fast';
  const fallbackModel = process.env.BANGUNWEB_FALLBACK_MODEL || 'tugasin-study-lite';
  const timeoutMs = Number(process.env.AI_REQUEST_TIMEOUT_MS || 20000);

  if (!apiKey || apiKey.includes('replace_with_your_server_key')) {
    return res.status(503).json({
      error: 'BANGUNWEB_API_KEY belum dikonfigurasi di server.',
    });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
  const messages: IncomingMessage[] = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
  if (messages.length === 0) {
    return res.status(400).json({ error: 'Parameter messages wajib diisi.' });
  }

  const callRouter = async (model: string) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const upstream = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          'X-Client-App': 'tugasin-app/1.0.0',
        },
        body: JSON.stringify({
          model,
          temperature: 0.5,
          max_tokens: 700,
          messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
        }),
        signal: controller.signal,
      });
      if (!upstream.ok) {
        const text = await upstream.text().catch(() => '');
        throw new Error(`BangunWeb HTTP ${upstream.status}: ${text.slice(0, 180)}`);
      }
      const data = await upstream.json();
      const reply = data?.choices?.[0]?.message?.content;
      if (!reply) throw new Error('Empty completion from BangunWeb Router');
      return { reply, model: data?.model || model };
    } finally {
      clearTimeout(timer);
    }
  };

  try {
    const result = await callRouter(primaryModel);
    return res.status(200).json(result);
  } catch (primaryErr) {
    try {
      const fallback = await callRouter(fallbackModel);
      return res.status(200).json({ ...fallback, fallbackUsed: true });
    } catch (fallbackErr) {
      return res.status(502).json({
        error: 'BangunWeb Router sedang tidak dapat dihubungi.',
        detail: fallbackErr instanceof Error ? fallbackErr.message : String(primaryErr),
      });
    }
  }
}
