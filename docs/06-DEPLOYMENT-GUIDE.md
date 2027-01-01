# 06 — Panduan Deployment (Web, VPS & Android)

## 1. Deploy Web/PWA (Vercel / Netlify / Cloudflare Pages)
- Build command: `npm run build`
- Output directory: `dist`
- Set Environment Variables di dashboard hosting:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
  - `BANGUNWEB_API_KEY` *(server-only untuk `api/ai.ts`)*
  - `BANGUNWEB_ROUTER_BASE_URL`

## 2. Deploy Proxy BangunWeb di VPS Ubuntu + PM2 + Nginx
```bash
cd server
npm install
pm2 start "npx tsx index.ts" --name tugasin-ai-proxy
pm2 save
```
Tambahkan blok Nginx untuk meneruskan `/api/ai` ke `http://127.0.0.1:8787`.

## 3. Build APK Android Signed
1. Jalankan `npm run build && npx cap sync android`.
2. Buka `android/` di Android Studio → **Build → Generate Signed Bundle / APK**.
3. Pilih **APK** atau **AAB**, buat keystore pribadi, lalu build varian `release`.
