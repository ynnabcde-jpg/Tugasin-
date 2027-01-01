# TUGASIN!

**Urus Tugas, Atur Waktu, Raih Prestasi!**

TUGASIN! adalah ekosistem produktivitas akademik dan belajar bergamifikasi yang dirancang hangat, ramah siswa, lokal-first (bisa dipakai offline), siap disinkronkan ke Supabase, dilengkapi proxy AI server-side yang aman (BangunWeb AI Router), serta proyek native Android dengan 7 Home Screen Widget berbasis Jetpack Glance.

> **Status Kejujuran Build:** Paket ini dihasilkan di lingkungan sandbox Python tanpa Node.js/npm, tanpa Android SDK, dan tanpa akses jaringan ke GitHub/BangunWeb. Lihat rincian lengkap di [`docs/RESEARCH_AND_STATUS.md`](docs/RESEARCH_AND_STATUS.md).

## Daftar Isi & Topik Utama
1. **Identitas & Logo Resmi** — Logo asli `Tugasin!` dari gambar pengguna digunakan utuh di seluruh favicon, ikon PWA, splash screen, Auth page, sidebar, header, dan launcher Android tanpa digambar ulang.
2. **Fitur Utama** — Auth-first (Login/Register/Lupa Password/Reset/Google OAuth + Mode Tamu lokal), Dashboard Bento dengan **Tugasin Streak Card** langsung terlihat, Kalender Streak lengkap (indikator lingkaran, target 15 mnt/hari, jurnal harian, milestone `3–365` hari, Streak Freeze, riwayat streak), Manajemen Tugas (List/Grid/Kanban drag-and-drop/Calendar), Mata Pelajaran (+ template opsional), Kalender Akademik, Study Planner, Timer Pomodoro wall-clock akurat, Catatan & Jurnal Markdown aman, Materi & Lampiran IndexedDB (PDF/DOC/PPT/XLS/JPG/PNG/TXT + pratinjau), Tugas Kelompok, Persiapan Ujian, Flashcard, Kuis, Kalkulator & Konversi, Statistik Belajar SVG, Pencapaian & XP anti-farming, Tugasin AI (14 alat bantu), Pusat Notifikasi, Profil, dan Pengaturan.
3. **Arsitektur Lokal-First** — Semua data pengguna tersimpan pertama kali di IndexedDB (`src/database/db.ts`) dengan antrean sinkronisasi opsional ke Supabase (`src/database/syncEngine.ts`). Pengguna baru selalu mulai dari **data kosong** (tanpa data dummy otomatis).
4. **Tech Stack** — React 18, TypeScript, Vite 5, Tailwind CSS 3, Framer Motion, Zustand, Lucide React, `idb`, `@supabase/supabase-js`, Capacitor 6, Vitest, Cloudflare Workers, PostgreSQL/Supabase RLS, Kotlin + Jetpack Glance.

## Cara Menjalankan Secara Lokal

```bash
# 1. Pasang dependensi
npm install

# 2. Salin environment variables
cp .env.example .env

# 3. Jalankan mode pengembangan
npm run dev

# 4. Jalankan pemeriksaan tipe, lint, build, dan unit test
npm run typecheck
npm run lint
npm run build
npm test
```

## Konfigurasi Supabase (Opsional)
1. Buat project di Supabase lalu jalankan SQL di `supabase/migrations/001_initial_schema.sql` dan `002_storage_policies.sql`.
2. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` di `.env`.
3. Jika dibiarkan kosong, layar Login tetap tampil pertama kali dan pengguna bisa memilih **Mode Tamu (Lokal)** secara eksplisit.

## Konfigurasi Tugasin AI (Cloudflare Worker)
1. Verifikasi dokumentasi resmi BangunWeb (`https://bangunweb.com/ai/docs.md`).
2. Masuk ke `backend/cloudflare-worker`, jalankan `npm install`, simpan API key via `wrangler secret put BANGUNWEB_API_KEY`, lalu `wrangler deploy`.
3. Masukkan URL Worker ke `VITE_AI_PROXY_URL` atau di menu **Pengaturan > Tugasin AI**.
4. Frontend **tidak pernah** menyimpan API key atau menampilkan jawaban AI palsu; bila belum diatur, UI menampilkan status **CONFIGURATION REQUIRED**.

## Android & 7 Home Screen Widget
Proyek native berada di folder `android/`:
- Today's Tasks Widget (`TodayTasksWidget.kt`)
- Upcoming Deadline Widget (`UpcomingDeadlineWidget.kt`)
- Class Schedule Widget (`ClassScheduleWidget.kt`)
- Study Progress Widget (`StudyProgressWidget.kt`)
- Pomodoro Timer Widget (`PomodoroWidget.kt`)
- Quick Action Widget (`QuickActionWidget.kt`)
- Academic Streak Widget (`AcademicStreakWidget.kt`)

Untuk sinkronisasi dan kompilasi di komputer yang memiliki Node.js + Android Studio:
```bash
npm run build
npx cap sync android
npx cap open android
```
Detail lengkap tersedia di [`docs/ANDROID_WIDGETS.md`](docs/ANDROID_WIDGETS.md).

## Dokumentasi Tambahan
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- [`docs/AI_INTEGRATION.md`](docs/AI_INTEGRATION.md)
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)
- [`docs/TESTING.md`](docs/TESTING.md)
- [`docs/ANDROID_WIDGETS.md`](docs/ANDROID_WIDGETS.md)
- [`docs/MOTION_SYSTEM.md`](docs/MOTION_SYSTEM.md)
- [`docs/RESEARCH_AND_STATUS.md`](docs/RESEARCH_AND_STATUS.md)

## Backup & Ekspor Data
Di menu **Pengaturan > Data, Backup & Ekspor**:
- **Backup JSON** berversi (tervalidasi saat Restore).
- **Ekspor Tugas CSV**.
- **Ekspor Kalender ICS**.
- **Reset Semua Data Lokal** dengan dialog konfirmasi.

## Keterbatasan & Catatan Penting
- `Tugas Kelompok` saat ini mengelola data lokal/sinkron per pengguna; kolaborasi multi-user realtime lintas akun memerlukan perluasan policy/edge function Supabase.
- `Web Push` di latar belakang memerlukan backend VAPID server; saat ini pengingat in-app dan Browser Notification API (foreground) sudah tersedia.
- Kompilasi `npm run build`, Vitest, ESLint, deploy Worker, dan build Gradle APK Android belum dijalankan di sandbox ini dan perlu dijalankan secara lokal oleh pengembang.
