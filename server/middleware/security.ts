import type { NextFunction, Request, Response } from 'express';

const buckets = new Map<string, { count: number; resetAt: number }>();

export function securityHeaders(_req: Request, res: Response, next: NextFunction) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
}

export function rateLimitAi(req: Request, res: Response, next: NextFunction) {
  const maxPerMin = Number(process.env.AI_RATE_LIMIT_MAX_PER_MIN || 20);
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = buckets.get(ip);

  if (!entry || now > entry.resetAt) {
    buckets.set(ip, { count: 1, resetAt: now + 60_000 });
    return next();
  }
  if (entry.count >= maxPerMin) {
    return res.status(429).json({
      error: 'Terlalu banyak permintaan AI. Tunggu 1 menit lalu coba lagi ya.',
    });
  }
  entry.count += 1;
  return next();
}

export function validateAiPayload(req: Request, res: Response, next: NextFunction) {
  const { messages } = req.body || {};
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages harus berupa array non-kosong.' });
  }
  for (const m of messages) {
    if (!m || !['user', 'assistant', 'system'].includes(m.role) || typeof m.content !== 'string') {
      return res.status(400).json({ error: 'Format pesan tidak valid.' });
    }
    if (m.content.length > 4000) {
      return res.status(400).json({ error: 'Panjang satu pesan maksimal 4000 karakter.' });
    }
  }
  return next();
}
