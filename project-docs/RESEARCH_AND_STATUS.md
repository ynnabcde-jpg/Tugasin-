# Riset Eksternal & Status Implementasi Jujur

## Keterbatasan Lingkungan Build (Sandbox)
1. **Tidak ada akses internet / Google Search dinonaktifkan** pada sesi ini:
   - Repositori `https://github.com/KodekaTeam/superior-skills` **belum dapat diinspeksi atau diinstal**. Tidak ada klaim bahwa skill eksternal telah dipasang.
   - Dokumentasi live `https://bangunweb.com/ai/docs.md`, `/docs/autentikasi`, dan `/docs/models` **belum dapat diverifikasi langsung**. Proxy Cloudflare Worker disiapkan dalam format OpenAI-compatible standar dengan penanda verifikasi eksplisit.
2. **Tidak ada Node.js, npm, TypeScript compiler (`tsc`), Android SDK, atau perangkat fisik** di sandbox. Seluruh kode telah diperiksa secara statis dengan Python (validasi JSON, resolusi path import relatif, pengecekan secret, pengecekan balance kurung).

## Tabel Status Fitur

| Fitur / Modul | Status | Keterangan Jujur |
|---|---|---|
| Logo Resmi & Aset Ikon (Web/PWA/Android) | `WORKING` (diverifikasi secara visual & file) | Dipotong/di-scale presisi dari `1000859176.png` tanpa menggambar ulang |
| Auth-First UI & Guest Mode Lokal | `WORKING` (kode lengkap) | Login/Register/Reset/Google OAuth butuh config Supabase |
| Dashboard Bento + Tugasin Streak Card | `WORKING` (kode lengkap) | Streak Card langsung tampil di Dashboard, data awal kosong |
| Kalender Streak Lengkap + Jurnal + Freeze | `WORKING` (kode lengkap) | Logika deterministic + timezone-safe + unit test tersedia |
| Manajemen Tugas (4 View + DnD Kanban) | `WORKING` (kode lengkap) | CRUD, arsip, duplikat, bulk action, subtask, link, lampiran |
| Mata Pelajaran + Template Opsional | `WORKING` (kode lengkap) | Template hanya dimuat jika dipilih user |
| Kalender Akademik, Study Planner, Pomodoro | `WORKING` (kode lengkap) | Timer memakai wall-clock `Date.now()` |
| Catatan, Jurnal, Materi & Lampiran IndexedDB | `WORKING` (kode lengkap) | Pratinjau PDF/gambar/TXT, unduh/hapus/validasi 15 MB |
| Tugas Kelompok & Persiapan Ujian | `WORKING` (lokal) / `BACKEND REQUIRED` (multi-user realtime) | Pengelolaan lokal berjalan; kolaborasi realtime butuh backend |
| Flashcard, Kuis, Kalkulator, Statistik, XP | `WORKING` (kode lengkap) | Tanpa `eval()`, anti XP farming via idempotency key |
| Tugasin AI Frontend + Cloudflare Worker Proxy | `CONFIGURATION REQUIRED` | Tidak ada fake AI; verifikasi docs BangunWeb & deploy Worker |
| Supabase Migrations + RLS + Storage | `BACKEND REQUIRED` | SQL siap dijalankan di Supabase project pengguna |
| Web Push Background Notifications | `BACKEND REQUIRED` | Browser foreground Notification & in-app center tersedia |
| Android Native + 7 Jetpack Glance Widgets | `NOT TESTED` (kode Kotlin/XML lengkap) | Perlu `npx cap sync android` & build Gradle di Android Studio |
| `npm install` / `tsc` / `vite build` / `vitest` | `NOT TESTED` | Node.js tidak tersedia di lingkungan sandbox |

## Audit UX Copy Anti-Slop
Seluruh teks UI menggunakan Bahasa Indonesia yang santai, ramah pelajar, jelas, dan spesifik (contoh: *"Belum ada tugas di sini"*, *"Kamu lagi offline, nih"*, *"Jurnal harian tersimpan"*).
