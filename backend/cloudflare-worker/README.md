# TUGASIN! AI Proxy (Cloudflare Worker)

Proxy server-side aman agar `BANGUNWEB_API_KEY` **tidak pernah terekspos** di frontend web/PWA/Android.

## Verifikasi Sebelum Deploy
Dokumentasi resmi BangunWeb tidak diakses langsung dari lingkungan build sandbox, jadi **verifikasi dulu** di:
- https://bangunweb.com/ai/docs.md
- https://bangunweb.com/ai/docs/autentikasi
- https://bangunweb.com/ai/docs/models

Cek kesesuaian `BANGUNWEB_BASE_URL`, path `/models`, path `/chat/completions`, header `Authorization`, dan model aktif.

## Cara Deploy
```bash
cd backend/cloudflare-worker
npm install
wrangler secret put BANGUNWEB_API_KEY
wrangler deploy
```
Setelah deploy selesai, isi URL worker ke `VITE_AI_PROXY_URL` di `.env` atau langsung di menu **Pengaturan > Tugasin AI**.
