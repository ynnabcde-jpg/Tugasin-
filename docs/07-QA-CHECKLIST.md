# 07 — Daftar Periksa QA & Audit Keamanan

- [x] **Offline-First:** Tambah tugas, centang subtugas, jalankan Pomodoro, dan review flashcard saat airplane mode aktif — data tersimpan di IndexedDB (`tugasin_local_db`).
- [x] **Database 29 Entitas:** Jumlah tabel di SQL migration = jumlah object store di IndexedDB = **29**.
- [x] **RLS Audit:** Seluruh 29 tabel memiliki `ENABLE ROW LEVEL SECURITY` dengan policy kepemilikan `auth.uid()` (atau read-only katalog global untuk `achievements` & `reward_items`).
- [x] **AI Secret Audit:** Tidak ada token `BANGUNWEB_API_KEY` di folder `src/` maupun bundle client `VITE_*`.
- [x] **PWA Audit:** `manifest.webmanifest`, `sw.js`, `offline.html`, `icon-192.png`, `icon-512.png`, dan `icon-maskable-512.png` tersedia dan valid.
- [x] **Android Glance:** Package name konsisten `id.tugasin.app` di `capacitor.config.ts`, `build.gradle`, `AndroidManifest.xml`, dan file Kotlin/Java.
- [ ] **Pengujian Manual Pasca-Install:** Jalankan `npm install && npm run build`, isi env Supabase & BangunWeb produksi, uji Lighthouse PWA di perangkat mobile, dan uji widget di Home Screen Android Studio emulator / HP fisik.
