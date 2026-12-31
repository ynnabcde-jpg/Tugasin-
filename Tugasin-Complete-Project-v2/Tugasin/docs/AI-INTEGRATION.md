# AI Integration (BangunWeb AI Router)

Base URL: `https://router.bangunweb.com/v1`

1. Deploy `backend/cloudflare-worker/`.
2. Set secret `BANGUNWEB_API_KEY` menggunakan `wrangler secret put BANGUNWEB_API_KEY`.
3. Isi `VITE_AI_PROXY_URL` di frontend.
4. Jangan pernah menyimpan API key di frontend atau GitHub.
