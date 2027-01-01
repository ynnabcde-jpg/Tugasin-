# 03 — Integrasi BangunWeb Router (Server-Side Proxy)

## Endpoint
- **Method:** `POST /api/ai`
- **Serverless:** `api/ai.ts`
- **Standalone Node/Express:** `server/index.ts` → `server/routes/bangunwebProxy.ts`
- **Health check (Express):** `GET /health`

## Request Body
```json
{
  "messages": [
    { "role": "user", "content": "Pecah tugas presentasi jadi 4 langkah kecil" }
  ],
  "context": "Pemasaran Digital Kelas XI"
}
```

## Response Sukses (`200 OK`)
```json
{
  "reply": "Berikut 4 langkah kecil...",
  "model": "tugasin-study-fast"
}
```

## Mekanisme Keamanan & Fallback
- `BANGUNWEB_API_KEY` dibaca **hanya** dari environment server.
- Pembatasan ukuran body (`128kb`), batas panjang pesan (`4000` karakter), dan rate limit per IP (`20 req/menit` default).
- Fallback otomatis dari `BANGUNWEB_DEFAULT_MODEL` ke `BANGUNWEB_FALLBACK_MODEL` bila upstream mengalami gangguan.
- Bila perangkat offline atau proxy belum aktif, `src/lib/aiClient.ts` otomatis mengaktifkan **mode bantu lokal** sehingga pengguna tidak pernah melihat layar error mentah.
