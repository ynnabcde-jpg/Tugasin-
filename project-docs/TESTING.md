# Panduan Pengujian TUGASIN!

## Unit Tests (Vitest)
Jalankan:
```bash
npm test
```
Cakupan tes tersedia di folder `tests/`:
- `streakEngine.test.ts` — kondisi awal kosong, perhitungan active/partial/missed, riwayat putus streak, Streak Freeze, dan progres bulanan.
- `gamification.test.ts` — level curve dan penjumlahan transaksi XP.
- `date.test.ts` — penambahan/selisih hari lintas bulan, grid kalender 7 kolom, deteksi overdue.
- `validation.test.ts` — validasi email/password, sanitasi URL anti `javascript:`, validasi payload backup JSON, escaping CSV.

## Checklist Uji Manual E2E
1. Buka aplikasi pertama kali → layar Login/Register muncul (tidak langsung masuk dashboard).
2. Pilih Mode Tamu → dashboard tampil kosong tanpa data dummy, dan **Tugasin Streak Card** langsung terlihat.
3. Buat mapel & tugas → refresh browser → data tetap ada di IndexedDB.
4. Jalankan Pomodoro singkat / catat sesi belajar 15 mnt → cek Kalender Streak berubah hijau & XP bertambah tanpa duplikasi.
5. Ubah tema ke Gelap, ubah pengaturan animasi (Reduced Motion) → perubahan langsung berlaku global.
6. Uji Backup JSON → Reset Data → Restore JSON → data kembali utuh.
7. Uji offline mode (DevTools > Network > Offline) → banner offline muncul, baca data tetap lancar.
8. Uji Android widget setelah build di Android Studio pada emulator/perangkat fisik.
