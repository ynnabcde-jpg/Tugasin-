# Panduan Deployment TUGASIN!

## 1. Frontend Web / PWA (Cloudflare Pages / Vercel / Netlify)
- Build command: `npm run build`
- Output directory: `dist`
- Environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_AI_PROXY_URL`.
- Pastikan SPA fallback diarahkan ke `index.html` untuk rute deep-link (`/tasks`, `/streak`, `/pomodoro`, dll.).

## 2. Cloudflare Worker AI Proxy
```bash
cd backend/cloudflare-worker
npm install
wrangler secret put BANGUNWEB_API_KEY
wrangler deploy
```
Perbarui `ALLOWED_ORIGINS` di `wrangler.toml` ke domain produksimu.

## 3. Supabase
Jalankan `001_initial_schema.sql` dan `002_storage_policies.sql` lewat Supabase SQL Editor.

## 4. Android APK / App Bundle
```bash
npm run build
npx cap sync android
npx cap open android
```
Pastikan Java 17, Android SDK 34, dan Android Studio terbaru terpasang.
