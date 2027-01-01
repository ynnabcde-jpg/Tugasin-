-- =============================================================================
-- TUGASIN! Seed Data (Catalog Tables: achievements & reward_items)
-- =============================================================================

INSERT INTO public.achievements (code, title, description, icon, category, target_value, xp_reward, coin_reward)
VALUES
  ('first_task', 'Langkah Pertama', 'Selesaikan tugas pertamamu di TUGASIN!', 'check-circle', 'tasks', 1, 50, 20),
  ('task_warrior_10', 'Penakluk Tugas', 'Selesaikan total 10 tugas akademik.', 'sparkles', 'tasks', 10, 150, 60),
  ('focus_starter', 'Fokus Perdana', 'Selesaikan 1 sesi Pomodoro tanpa jeda.', 'timer', 'focus', 1, 40, 15),
  ('deep_thinker_300', 'Penyelam Dalam', 'Kumpulkan 300 menit fokus Pomodoro.', 'brain', 'focus', 300, 220, 80),
  ('streak_3', 'Api Menyala', 'Pertahankan streak belajar 3 hari berturut-turut.', 'flame', 'streak', 3, 80, 30),
  ('streak_7', 'Minggu Gemilang', 'Pertahankan streak belajar 7 hari berturut-turut.', 'flame', 'streak', 7, 180, 75),
  ('streak_30', 'Legenda Konsisten', 'Capai streak 30 hari tanpa bolong!', 'crown', 'streak', 30, 500, 200),
  ('flash_10', 'Ingatan Tajam', 'Ulas 10 kartu flashcard dengan SM-2.', 'layers', 'study', 10, 90, 35),
  ('note_keeper', 'Pencatat Rapi', 'Buat 3 catatan materi belajar.', 'notebook', 'study', 3, 70, 25),
  ('ai_buddy', 'Sahabat Tugi AI', 'Mulai diskusi belajar dengan BangunWeb AI.', 'bot', 'ai', 1, 50, 20)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.reward_items (code, name, description, item_type, coin_cost, icon)
VALUES
  ('streak_freeze', 'Es Pelindung Streak', 'Menjaga streak tetap aman jika 1 hari terlewat.', 'streak_freeze', 60, 'snowflake'),
  ('theme_lavender', 'Aura Lavender', 'Sentuhan aksen Lavender lembut di dashboard.', 'theme', 80, 'palette'),
  ('theme_peach', 'Senja Peach', 'Nuansa Peach hangat untuk kartu fokus.', 'theme', 80, 'sun'),
  ('mascot_crown', 'Mahkota Bintang Tugi', 'Aksesoris mahkota mungil untuk maskot Tugi.', 'mascot_accessory', 120, 'crown'),
  ('mascot_glasses', 'Kacamata Cendekia', 'Tugi tampil makin fokus saat sesi Pomodoro.', 'mascot_accessory', 90, 'glasses'),
  ('badge_pastel_halo', 'Bingkai Pastel Halo', 'Bingkai profil berkilau lembut.', 'badge_frame', 150, 'sparkles')
ON CONFLICT (code) DO NOTHING;
