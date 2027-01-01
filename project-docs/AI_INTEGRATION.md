# Integrasi Tugasin AI (BangunWeb AI Router)

## Prinsip Keamanan
- Frontend **tidak pernah** menyimpan `BANGUNWEB_API_KEY`.
- Semua panggilan ke provider melewati Cloudflare Worker proxy di `backend/cloudflare-worker/`.
- Jika URL proxy belum diatur, status aplikasi jujur menampilkan **`CONFIGURATION REQUIRED`** tanpa jawaban AI palsu.

## Titik Verifikasi Wajib Sebelum Produksi
Karena lingkungan pembuatan kode tidak memiliki akses internet langsung, silakan periksa kembali ke dokumentasi resmi BangunWeb:
1. `https://bangunweb.com/ai/docs.md` — base URL & spesifikasi endpoint.
2. `https://bangunweb.com/ai/docs/autentikasi` — format header autentikasi.
3. `https://bangunweb.com/ai/docs/models` — daftar model aktif & dukungan vision/streaming.

## Endpoint Proxy
- `GET /api/health` — status server & apakah secret key sudah terpasang.
- `GET /api/models` — mengambil daftar model langsung dari provider.
- `POST /api/chat` — mengirim percakapan (mendukung streaming SSE).
