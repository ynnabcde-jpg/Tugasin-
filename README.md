# TUGASIN! — Ekosistem Produktivitas Akademik & Pembelajaran Gamifikasi

**TUGASIN!** adalah aplikasi **Web, PWA, dan Android Native (Capacitor + Jetpack Glance Widgets)** bergaya **Playful Kawaii Pastel** (`Sky Blue`, `Lavender`, `Butter Yellow`, `Peach`) dengan arsitektur **local-first (IndexedDB)**, sinkronisasi cloud opsional **Supabase (29 entitas dengan RLS aktif)**, serta asisten belajar **Tugi AI** melalui **server-side proxy BangunWeb Router**.

- **Package Name Android / Capacitor:** `id.tugasin.app`
- **Desain UI:** Playful Kawaii Pastel (`#7EC8E3`, `#BFA2DB`, `#FFE082`, `#FFB399`) dengan font Fredoka & Nunito
- **Database:** 29 entitas terstruktur di IndexedDB (`tugasin_local_db`) & PostgreSQL Supabase (RLS aktif)
- **Status Paket:** Lengkap 10 Fase — Siap dikembangkan, diuji, dan di-build ke produksi

---

## Struktur Proyek

```text
Tugasin-Complete-Project/
├── README.md
├── package.json                  # React 18 + Vite 6 + TS + Tailwind + Zustand + idb + Capacitor
├── vite.config.ts
├── tailwind.config.js            # Design tokens Playful Kawaii
├── capacitor.config.ts           # Konfigurasi Android (`id.tugasin.app`)
├── .env.example
├── public/                       # manifest.webmanifest, sw.js, offline.html, icons SVG+PNG
├── src/
│   ├── types/index.ts            # Tipe TypeScript untuk 29 entitas + AI + Widget bridge
│   ├── constants/                # theme.ts, gamification.ts, seeds.ts
│   ├── lib/                      # db.ts (IndexedDB), supabase.ts, syncEngine.ts, aiClient.ts, nativeBridge.ts
│   ├── store/useAppStore.ts      # State global reaktif terhubung ke IndexedDB
│   ├── components/               # UI Kawaii, layout shell, maskot Tugi, sub-komponen fitur
│   └── pages/                    # 8 halaman: Beranda, Tugas, Jadwal, Fokus, Belajar, Streak & XP, Tugi AI, Setelan
├── api/ai.ts                     # Serverless proxy aman ke BangunWeb Router
├── server/                       # Proxy Express standalone (VPS / PM2 / lokal)
├── supabase/
│   ├── migrations/001_initial_schema.sql   # 29 tabel + index + trigger + FULL RLS
│   └── seed.sql                  # Katalog achievements & reward_items
├── android/                      # Konfigurasi Gradle, Manifest, plugin Capacitor & 3 Widget Jetpack Glance (Kotlin)
├── docs/                         # 7 dokumen arsitektur, DB, API, Android, 10 fase, deployment, & QA
└── standalone-preview/index.html # Pratinjau interaktif single-file tanpa build/npm
```

---

## Cara Menjalankan Cepat

### Opsi A — Pratinjau Langsung (Tanpa Install Apa Pun)
Cukup buka file **`standalone-preview/index.html`** di browser laptop atau HP untuk langsung mencoba tema pastel, tugas, XP/streak, Pomodoro, dan flashcard offline.

### Opsi B — Aplikasi Web & PWA Lengkap (Mode Dev)
```bash
npm install
cp .env.example .env
npm run dev
```
Aplikasi berjalan langsung dalam **mode lokal IndexedDB** meski `.env` Supabase belum diisi.

### Opsi C — Aktifkan Cloud Sync Supabase (29 Tabel + RLS)
1. Buat proyek baru di Supabase.
2. Jalankan isi `supabase/migrations/001_initial_schema.sql` di **SQL Editor**.
3. Jalankan `supabase/seed.sql` untuk katalog pencapaian & item toko.
4. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` di `.env`.

### Opsi D — Aktifkan Proxy BangunWeb AI
> **Keamanan:** `BANGUNWEB_API_KEY` **wajib** disimpan di server, **jangan pernah** memakai prefix `VITE_`.
```bash
cd server
npm install
# Isi BANGUNWEB_API_KEY di environment atau ../.env
npm run dev
```
Secara default proxy berjalan di `http://localhost:8787` dan diteruskan oleh Vite dari `/api/ai`. Untuk deployment serverless (Vercel/Netlify), gunakan `api/ai.ts`.

### Opsi E — Android Native & Widget Jetpack Glance
```bash
npm run build
npx cap sync android
```
Lalu ikuti panduan lengkap di `android/README_ANDROID.md`.

---

## Ringkasan 10 Fase Pengembangan
1. **Fase 1:** Perencanaan Produk, Arsitektur & Spesifikasi
2. **Fase 2:** Design System "Playful Kawaii" Pastel & Komponen UI
3. **Fase 3:** Skema Database 29 Entitas (IndexedDB + Supabase RLS)
4. **Fase 4:** Modul Akademik (Tugas, Subtugas, Jadwal, Ujian, Catatan)
5. **Fase 5:** Ruang Fokus Pomodoro, Flashcard SM-2 & Kuis
6. **Fase 6:** Mesin Gamifikasi (XP, Level, Streak, Freeze, Misi, Toko)
7. **Fase 7:** Asisten Belajar BangunWeb AI via Server-Side Proxy
8. **Fase 8:** PWA Offline-First (Service Worker, Manifest, Ikon PNG/SVG)
9. **Fase 9:** Integrasi Android Capacitor & 3 Widget Jetpack Glance
10. **Fase 10:** QA, Dokumentasi & Pengemasan `Tugasin-Complete-Project.zip`

Detail lengkap tersedia di folder `docs/`.
