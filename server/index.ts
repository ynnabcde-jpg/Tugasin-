import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { securityHeaders } from './middleware/security.ts';
import { bangunwebRouter } from './routes/bangunwebProxy.ts';

const app = express();
const port = Number(process.env.PORT || 8787);
const allowedOrigins = (process.env.CORS_ALLOWED_ORIGINS || 'http://localhost:5173,https://localhost,capacitor://localhost')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(securityHeaders);
app.use(cors({ origin: allowedOrigins, credentials: false }));
app.use(express.json({ limit: '128kb' }));

app.get('/health', (_req, res) => {
  res.json({
    service: 'tugasin-bangunweb-proxy',
    status: 'ok',
    routerConfigured: Boolean(process.env.BANGUNWEB_API_KEY && !process.env.BANGUNWEB_API_KEY.includes('replace_with')),
  });
});

app.use('/api', bangunwebRouter);

app.listen(port, () => {
  console.log(`[TUGASIN! AI Proxy] Aktif di http://localhost:${port}`);
});
