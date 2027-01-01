# Arsitektur TUGASIN!

- **Frontend Web/PWA (`src/`):** Arsitektur modular berbasis fitur (`features/*`), UI primitives (`components/ui`), centralized motion (`components/animation`, `lib/motion.ts`, `styles/motion.css`), Zustand stores (`stores/*`), dan domain engines murni (`lib/streakEngine.ts`, `lib/gamification.ts`).
- **Database Lokal (`src/database/`):** IndexedDB (`tugasin-local-db`) dengan 23+ object store berindeks `by-user` serta penyimpanan biner terpisah (`attachmentBlobs`) untuk file lampiran.
- **Sync Queue (`src/database/syncEngine.ts`):** Mutasi menulis ke IndexedDB terlebih dahulu lalu masuk antrean sync jika Supabase dikonfigurasi. Background Sync didaftarkan bila browser mendukung.
- **Backend AI Proxy (`backend/cloudflare-worker/`):** Memisahkan `BANGUNWEB_API_KEY` sepenuhnya dari browser, menambahkan CORS allowlist, validasi payload, batas ukuran, timeout, dan streaming SSE.
- **Supabase (`supabase/`):** 30+ tabel PostgreSQL dengan RLS `auth.uid() = user_id` dan bucket Storage `tugasin-attachments` privat per folder user.
- **Android Bridge (`android/`):** Capacitor `WidgetBridgePlugin` menulis snapshot JSON ringkas ke `SharedPreferences` native, lalu `WorkManager` memperbarui 7 widget Jetpack Glance secara hemat baterai.
