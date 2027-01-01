# 02 — Kamus Skema Database (29 Entitas + RLS)

Seluruh 29 tabel terdapat di `supabase/migrations/001_initial_schema.sql` dan dicerminkan 1:1 di `src/lib/db.ts` (`tugasin_local_db`). **Row-Level Security (RLS) aktif pada seluruh 29 tabel.**

| # | Nama Tabel | Fungsi Utama | Kebijakan RLS |
|---|---|---|---|
| 1 | `profiles` | Profil pelajar, level, total XP, koin | `auth.uid() = id` |
| 2 | `user_preferences` | Preferensi warna pastel, durasi Pomodoro, suara | `auth.uid() = user_id` |
| 3 | `academic_terms` | Semester / tahun ajaran | `auth.uid() = user_id` |
| 4 | `subjects` | Mata pelajaran, warna, guru, ruang | `auth.uid() = user_id` |
| 5 | `schedules` | Jadwal mingguan kelas | `auth.uid() = user_id` |
| 6 | `tasks` | Tugas/PR, prioritas, tenggat, XP reward | `auth.uid() = user_id` |
| 7 | `subtasks` | Checklist langkah kecil per tugas | `auth.uid() = user_id` |
| 8 | `task_tags` | Label/tag kustom tugas | `auth.uid() = user_id` |
| 9 | `task_tag_links` | Relasi many-to-many tugas ↔ tag | `auth.uid() = user_id` |
| 10 | `exams` | Jadwal ujian/kuis & skor kesiapan | `auth.uid() = user_id` |
| 11 | `note_folders` | Folder pengelompokan catatan | `auth.uid() = user_id` |
| 12 | `study_notes` | Catatan belajar markdown & ringkasan AI | `auth.uid() = user_id` |
| 13 | `flashcard_decks` | Dek kartu flashcard per mapel | `auth.uid() = user_id` |
| 14 | `flashcards` | Kartu flashcard + parameter SM-2 | `auth.uid() = user_id` |
| 15 | `flashcard_reviews` | Log histori penilaian ulang kartu | `auth.uid() = user_id` |
| 16 | `quizzes` | Kuis latihan mandiri | `auth.uid() = user_id` |
| 17 | `quiz_questions` | Butir soal & kunci jawaban | `auth.uid() = user_id` |
| 18 | `quiz_attempts` | Riwayat skor percobaan kuis | `auth.uid() = user_id` |
| 19 | `pomodoro_sessions` | Catatan sesi fokus/istirahat Pomodoro | `auth.uid() = user_id` |
| 20 | `streaks` | Streak aktif, terpanjang, jumlah freeze | `auth.uid() = user_id` |
| 21 | `streak_logs` | Log harian heatmap kalender streak | `auth.uid() = user_id` |
| 22 | `xp_transactions` | Buku besar mutasi XP & koin | `auth.uid() = user_id` |
| 23 | `achievements` | Katalog badge pencapaian global | Read-only publik |
| 24 | `user_achievements` | Progress & badge terbuka milik user | `auth.uid() = user_id` |
| 25 | `daily_quests` | Misi harian & status klaim reward | `auth.uid() = user_id` |
| 26 | `reward_items` | Katalog toko virtual pastel global | Read-only publik |
| 27 | `user_inventory` | Inventaris item yang dibeli user | `auth.uid() = user_id` |
| 28 | `ai_conversations` | Riwayat obrolan asisten Tugi AI | `auth.uid() = user_id` |
| 29 | `sync_queue` | Antrean outbox idempoten local ↔ cloud | `auth.uid() = user_id` |
