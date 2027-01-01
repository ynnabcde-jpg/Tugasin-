# TUGASIN! — Panduan Android Capacitor & Jetpack Glance Widgets (`id.tugasin.app`)

Folder ini menyediakan fondasi native Android untuk **TUGASIN!** dengan:
- **Package Name:** `id.tugasin.app`
- **Bridge Capacitor ↔ SharedPreferences:** `TugasinWidgetPlugin.kt`
- **3 Widget Native Jetpack Glance:**
  1. `TodayTasksGlanceWidget` — Menampilkan tugas terdekat & centang langsung dari Home Screen
  2. `StreakXpGlanceWidget` — Flame streak, level, dan progress bar XP harian
  3. `QuickPomodoroGlanceWidget` — Ringkasan menit fokus hari ini + tombol cepat buka Pomodoro

## Langkah Build APK di Android Studio
1. Di root proyek web, jalankan:
   ```bash
   npm install
   npm run build
   npx cap sync android
   ```
   *(Jika folder `android/` native platform Gradle belum lengkap dengan wrapper, jalankan `npx cap add android` di branch terpisah lalu salin isi `src/main/java/id/tugasin/app/` dan `src/main/res/xml/` dari folder ini.)*
2. Buka folder `android/` di **Android Studio Ladybug / terbaru**.
3. Pastikan JDK 17 dan Android SDK 34/35 terpasang.
4. Jalankan **Sync Project with Gradle Files** → **Run** ke HP Android atau Emulator.
5. Tekan lama layar utama HP → **Widgets** → pilih **TUGASIN!** (Tugas Hari Ini / Streak & XP / Fokus Cepat).
