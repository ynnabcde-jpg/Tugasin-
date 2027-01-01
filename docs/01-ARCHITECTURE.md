# 01 — Arsitektur Sistem TUGASIN!

## Prinsip Utama
1. **Local-First:** Semua aksi tulis langsung masuk ke IndexedDB (`tugasin_local_db`) sehingga UI terasa instan dan tetap bekerja 100% tanpa koneksi internet.
2. **Eventual Consistency:** Perubahan ditandai di `sync_queue` lalu dikirim ke Supabase secara berurutan (Last-Write-Wins berbasis `updated_at`) saat online dan sudah login.
3. **Zero Client Secret:** Semua panggilan ke BangunWeb Router melewati server-side proxy (`api/ai.ts` atau `server/index.ts`).
4. **Native Parity:** `nativeBridge.ts` menulis snapshot ringan ke `SharedPreferences` Android untuk langsung merender 3 widget **Jetpack Glance**.

## Diagram Alur Data
```mermaid
flowchart LR
  UI["React UI (Playful Kawaii)"] --> Store["Zustand Store"]
  Store --> IDB["IndexedDB (29 Object Stores)"]
  Store --> Sync["syncEngine.ts (Outbox)"]
  Sync -->|HTTPS + RLS| Supa["Supabase PostgreSQL (29 Tabel)"]
  UI --> AIClient["aiClient.ts"]
  AIClient --> Proxy["/api/ai (Server-Side Proxy)"]
  Proxy -->|Bearer Secret| BW["BangunWeb Router"]
  Store --> Bridge["nativeBridge.ts (Capacitor)"]
  Bridge --> SP["SharedPreferences"]
  SP --> Glance["Jetpack Glance Widgets (3)"]
```
