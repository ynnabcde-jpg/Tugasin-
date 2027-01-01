# 04 — Android Capacitor & Jetpack Glance Widgets

## Identitas Aplikasi
- **Application ID:** `id.tugasin.app`
- **Min SDK:** 26 (Android 8.0) | **Target / Compile SDK:** 35
- **Jetpack Glance:** `androidx.glance:glance-appwidget:1.1.1`

## Alur Sinkronisasi JS ↔ Kotlin
1. Setiap perubahan tugas, Pomodoro, XP, atau streak memicu `useAppStore.syncNativeWidgets()`.
2. `nativeBridge.ts` memanggil `TugasinWidget.updateSnapshot({ payloadJson })`.
3. `TugasinWidgetPlugin.kt` menyimpan JSON ke `SharedPreferences` (`tugasin_widget_prefs`) lalu memanggil `updateAll()` pada ketiga widget Glance.
4. Ketika pengguna mencentang tugas langsung di widget **Tugas Hari Ini**, `ToggleTaskAction` membalik status tampilan secara optimistik dan menyimpan `taskId` ke set `pending_toggles`.
5. Saat aplikasi dibuka kembali, `consumePendingWidgetToggles()` membaca dan menerapkan perubahan tersebut ke IndexedDB serta `sync_queue`.

## Daftar Widget
1. **`TodayTasksGlanceWidget`** (`4x2`, Sky Blue pastel) — 3 tugas teratas + centang interaktif.
2. **`StreakXpGlanceWidget`** (`2x2`, Butter Yellow pastel) — Streak aktif, level, progress XP, sisa freeze.
3. **`QuickPomodoroGlanceWidget`** (`2x2`, Peach pastel) — Total menit fokus hari ini + tombol cepat buka aplikasi.
