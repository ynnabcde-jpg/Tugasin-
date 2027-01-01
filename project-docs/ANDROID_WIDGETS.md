# Android Home Screen Widgets (Jetpack Glance)

Semua 7 widget dibangun di `android/app/src/main/java/com/tugasin/app/widgets/`:
1. **Today's Tasks** (`TodayTasksWidget.kt`) — daftar tugas aktif & jatuh tempo hari ini, deep link ke `/tasks` atau `/tasks/:id`.
2. **Upcoming Deadline** (`UpcomingDeadlineWidget.kt`) — tugas terdekat beserta mapel & tanggal deadline.
3. **Class Schedule** (`ClassScheduleWidget.kt`) — jadwal kelas hari ini.
4. **Study Progress** (`StudyProgressWidget.kt`) — menit belajar hari ini terhadap target & XP hari ini.
5. **Pomodoro Timer** (`PomodoroWidget.kt`) — timer berbasis timestamp wall-clock dengan tombol Mulai/Jeda/Reset.
6. **Quick Action** (`QuickActionWidget.kt`) — pintasan ke Tugas, Streak, Pomodoro, dan AI.
7. **Academic Streak** (`AcademicStreakWidget.kt`) — streak saat ini, terpanjang, total hari aktif, 7 titik lingkaran mini, XP hari ini, deep link ke `/streak`.

## Arsitektur Data & Keamanan
- Web/Capacitor mendorong snapshot via `TugasinWidgetBridge.syncSnapshot`.
- Data disimpan lokal di `SharedPreferences` (`tugasin_widget_cache`).
- Saat pengguna logout, `TugasinWidgetBridge.clearData` menghapus seluruh cache widget.
- `WidgetUpdateWorker` (WorkManager) memperbarui widget secara berkala setiap 30 menit + refresh saat boot (`BootReceiver`).
- **Catatan Build:** Kode Kotlin/Gradle belum dikompilasi/diuji di perangkat fisik karena sandbox tidak memiliki Android SDK atau emulator.
