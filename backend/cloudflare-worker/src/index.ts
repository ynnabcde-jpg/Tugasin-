/**
 * TUGASIN! — Secure Server-Side AI Proxy (Cloudflare Worker)
 *
 * CATATAN VERIFIKASI PENTING:
 * Sebelum deploy produksi, verifikasi secara langsung terhadap dokumentasi resmi BangunWeb:
 *   - https://bangunweb.com/ai/docs.md
 *   - https://bangunweb.com/ai/docs/autentikasi
 *   - https://bangunweb.com/ai/docs/models
 * Pastikan format path endpoint (/chat/completions, /models), header Authorization (Bearer),
 * payload streaming SSE, dan dukungan multimodal sesuai dengan dokumentasi terbaru.
 */

export interface Env {
  BANGUNWEB_BASE_URL: string;
  BANGUNWEB_API_KEY?: string;
  BANGUNWEB_DEFAULT_MODEL?: string;
  ALLOWED_ORIGINS?: string;
  MAX_BODY_BYTES?: string;
  RATE_LIMIT_PER_MINUTE?: string;
}

// Catatan: rate limit berbasis Map ini bersifat per-isolate.
// Untuk skala produksi tinggi, gunakan Cloudflare KV / Durable Objects / Rate Limiting binding.
const ipBuckets = new Map<string, { count: number; resetAt: number }>();

function getCorsHeaders(request: Request, env: Env): HeadersInit {
  const origin = request.headers.get('Origin') || '';
  const allowed = (env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const allowOrigin = origin && allowed.includes(origin) ? origin : allowed[0] || '*';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function checkRateLimit(ip: string, limit: number): boolean {
  const now = Date.now();
  const bucket = ipBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    ipBuckets.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (bucket.count >= limit) return false;
  bucket.count += 1;
  return true;
}

function jsonResponse(body: unknown, status: number, cors: HeadersInit): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...cors },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const cors = getCorsHeaders(request, env);
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    const url = new URL(request.url);
    const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';
    const limit = Number(env.RATE_LIMIT_PER_MINUTE || 20);

    // Health check endpoint
    if (url.pathname === '/api/health' && request.method === 'GET') {
      return jsonResponse(
        {
          ok: true,
          configured: Boolean(env.BANGUNWEB_API_KEY),
          baseUrl: env.BANGUNWEB_BASE_URL,
          notice: env.BANGUNWEB_API_KEY
            ? 'Proxy siap. Verifikasi path & model terhadap dokumentasi BangunWeb terbaru.'
            : 'CONFIGURATION REQUIRED: Set BANGUNWEB_API_KEY dengan wrangler secret put BANGUNWEB_API_KEY.',
        },
        200,
        cors
      );
    }

    if (!checkRateLimit(clientIp, limit)) {
      return jsonResponse({ error: 'Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.' }, 429, cors);
    }

    if (!env.BANGUNWEB_API_KEY) {
      return jsonResponse(
        { error: 'CONFIGURATION REQUIRED: BANGUNWEB_API_KEY belum diset di server.' },
        503,
        cors
      );
    }

    const baseUrl = (env.BANGUNWEB_BASE_URL || 'https://router.bangunweb.com/v1').replace(/\/+$/, '');

    // GET /api/models — daftar model dinamis dari provider
    if (url.pathname === '/api/models' && request.method === 'GET') {
      try {
        const res = await fetch(`${baseUrl}/models`, {
          headers: {
            Authorization: `Bearer ${env.BANGUNWEB_API_KEY}`,
            Accept: 'application/json',
          },
          signal: AbortSignal.timeout(15_000),
        });
        const text = await res.text();
        return new Response(text, {
          status: res.status,
          headers: { 'Content-Type': 'application/json', ...cors },
        });
      } catch (err) {
        return jsonResponse(
          { error: err instanceof Error ? err.message : 'Gagal mengambil daftar model dari provider.' },
          502,
          cors
        );
      }
    }

    // POST /api/chat — proxied chat completions dengan dukungan streaming SSE
    if (url.pathname === '/api/chat' && request.method === 'POST') {
      const maxBytes = Number(env.MAX_BODY_BYTES || 65_536);
      const rawBody = await request.text();
      if (rawBody.length > maxBytes) {
        return jsonResponse({ error: 'Ukuran pesan melebihi batas maksimum.' }, 413, cors);
      }

      let parsed: {
        model?: string;
        messages?: { role: string; content: unknown }[];
        temperature?: number;
        max_tokens?: number;
        stream?: boolean;
      };
      try {
        parsed = JSON.parse(rawBody);
      } catch {
        return jsonResponse({ error: 'Format JSON tidak valid.' }, 400, cors);
      }

      if (!Array.isArray(parsed.messages) || parsed.messages.length === 0) {
        return jsonResponse({ error: 'Field messages wajib berupa array tidak kosong.' }, 400, cors);
      }

      const model = parsed.model || env.BANGUNWEB_DEFAULT_MODEL || undefined;
      const upstreamPayload: Record<string, unknown> = {
        messages: parsed.messages.slice(-24),
        temperature: typeof parsed.temperature === 'number' ? Math.min(2, Math.max(0, parsed.temperature)) : 0.7,
        max_tokens: typeof parsed.max_tokens === 'number' ? Math.min(8000, Math.max(64, parsed.max_tokens)) : 1500,
        stream: Boolean(parsed.stream),
      };
      if (model) upstreamPayload.model = model;

      try {
        const upstream = await fetch(`${baseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${env.BANGUNWEB_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(upstreamPayload),
          signal: AbortSignal.timeout(60_000),
        });

        const contentType = upstream.headers.get('Content-Type') || 'application/json';
        if (parsed.stream && contentType.includes('text/event-stream') && upstream.body) {
          return new Response(upstream.body, {
            status: upstream.status,
            headers: {
              'Content-Type': 'text/event-stream; charset=utf-8',
              'Cache-Control': 'no-cache',
              ...cors,
            },
          });
        }

        const text = await upstream.text();
        return new Response(text, {
          status: upstream.status,
          headers: { 'Content-Type': contentType, ...cors },
        });
      } catch (err) {
        return jsonResponse(
          { error: err instanceof Error ? err.message : 'Gagal menghubungi endpoint provider AI.' },
          502,
          cors
        );
      }
    }

    return jsonResponse({ error: 'Endpoint tidak ditemukan.' }, 404, cors);
  },
};
