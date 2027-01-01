import type { Achievement, RewardItem } from '@/types';

export const XP_RULES = {
  TASK_LOW: 20,
  TASK_MEDIUM: 35,
  TASK_HIGH: 55,
  TASK_URGENT: 80,
  SUBTASK_DONE: 8,
  POMODORO_PER_5_MIN: 10,
  FLASHCARD_REVIEW: 6,
  QUIZ_CORRECT_BONUS: 12,
  DAILY_STREAK_BONUS: 25,
} as const;

export const LEVEL_TITLES = [
  'Pemula Ceria',
  'Pencatat Rapi',
  'Penjelajah Rajin',
  'Pejuang Deadline',
  'Master Fokus',
  'Bintang Kelas',
  'Ahli Strategi',
  'Cendekia Pastel',
  'Juara Konsisten',
  'Legenda TUGASIN!',
];

export function xpRequiredForLevel(level: number): number {
  return Math.round(120 + (level - 1) * 85);
}

export function computeLevelFromTotalXp(totalXp: number): {
  level: number;
  xpInLevel: number;
  xpForNextLevel: number;
  progressPct: number;
  title: string;
} {
  let lvl = 1;
  let remaining = Math.max(0, totalXp);
  while (remaining >= xpRequiredForLevel(lvl)) {
    remaining -= xpRequiredForLevel(lvl);
    lvl += 1;
  }
  const need = xpRequiredForLevel(lvl);
  return {
    level: lvl,
    xpInLevel: remaining,
    xpForNextLevel: need,
    progressPct: Math.min(100, Math.round((remaining / need) * 100)),
    title: LEVEL_TITLES[Math.min(lvl - 1, LEVEL_TITLES.length - 1)],
  };
}

const nowIso = '2027-01-01T00:00:00.000Z';

export const ACHIEVEMENT_CATALOG: Achievement[] = [
  { id: 'ach-first-task', code: 'first_task', title: 'Langkah Pertama', description: 'Selesaikan tugas pertamamu di TUGASIN!', icon: 'check-circle', category: 'tasks', target_value: 1, xp_reward: 50, coin_reward: 20, created_at: nowIso, updated_at: nowIso },
  { id: 'ach-task-10', code: 'task_warrior_10', title: 'Penakluk Tugas', description: 'Selesaikan total 10 tugas akademik.', icon: 'sparkles', category: 'tasks', target_value: 10, xp_reward: 150, coin_reward: 60, created_at: nowIso, updated_at: nowIso },
  { id: 'ach-focus-1', code: 'focus_starter', title: 'Fokus Perdana', description: 'Selesaikan 1 sesi Pomodoro tanpa jeda.', icon: 'timer', category: 'focus', target_value: 1, xp_reward: 40, coin_reward: 15, created_at: nowIso, updated_at: nowIso },
  { id: 'ach-focus-300', code: 'deep_thinker_300', title: 'Penyelam Dalam', description: 'Kumpulkan 300 menit fokus Pomodoro.', icon: 'brain', category: 'focus', target_value: 300, xp_reward: 220, coin_reward: 80, created_at: nowIso, updated_at: nowIso },
  { id: 'ach-streak-3', code: 'streak_3', title: 'Api Menyala', description: 'Pertahankan streak 3 hari berturut-turut.', icon: 'flame', category: 'streak', target_value: 3, xp_reward: 80, coin_reward: 30, created_at: nowIso, updated_at: nowIso },
  { id: 'ach-streak-7', code: 'streak_7', title: 'Minggu Gemilang', description: 'Pertahankan streak 7 hari berturut-turut.', icon: 'flame', category: 'streak', target_value: 7, xp_reward: 180, coin_reward: 75, created_at: nowIso, updated_at: nowIso },
  { id: 'ach-streak-30', code: 'streak_30', title: 'Legenda Konsisten', description: 'Capai streak 30 hari tanpa bolong!', icon: 'crown', category: 'streak', target_value: 30, xp_reward: 500, coin_reward: 200, created_at: nowIso, updated_at: nowIso },
  { id: 'ach-flash-10', code: 'flash_10', title: 'Ingatan Tajam', description: 'Ulas 10 kartu flashcard SM-2.', icon: 'layers', category: 'study', target_value: 10, xp_reward: 90, coin_reward: 35, created_at: nowIso, updated_at: nowIso },
  { id: 'ach-notes-3', code: 'note_keeper', title: 'Pencatat Rapi', description: 'Simpan 3 catatan materi belajar.', icon: 'notebook', category: 'study', target_value: 3, xp_reward: 70, coin_reward: 25, created_at: nowIso, updated_at: nowIso },
  { id: 'ach-ai-1', code: 'ai_buddy', title: 'Sahabat Tugi AI', description: 'Tanya atau ringkas materi bareng Tugi AI.', icon: 'bot', category: 'ai', target_value: 1, xp_reward: 50, coin_reward: 20, created_at: nowIso, updated_at: nowIso },
];

export const REWARD_CATALOG: RewardItem[] = [
  { id: 'rw-freeze', code: 'streak_freeze', name: 'Es Pelindung Streak', description: 'Melindungi streak kalau 1 hari terlewat.', item_type: 'streak_freeze', coin_cost: 60, icon: 'snowflake', created_at: nowIso, updated_at: nowIso },
  { id: 'rw-lavender', code: 'theme_lavender', name: 'Aura Lavender', description: 'Sentuhan pastel Lavender ekstra lembut.', item_type: 'theme', coin_cost: 80, icon: 'palette', created_at: nowIso, updated_at: nowIso },
  { id: 'rw-peach', code: 'theme_peach', name: 'Senja Peach', description: 'Nuansa Peach hangat untuk kartu fokus.', item_type: 'theme', coin_cost: 80, icon: 'sun', created_at: nowIso, updated_at: nowIso },
  { id: 'rw-crown', code: 'mascot_crown', name: 'Mahkota Bintang Tugi', description: 'Aksesoris mahkota mungil untuk maskot Tugi.', item_type: 'mascot_accessory', coin_cost: 120, icon: 'crown', created_at: nowIso, updated_at: nowIso },
  { id: 'rw-glasses', code: 'mascot_glasses', name: 'Kacamata Cendekia', description: 'Tugi makin fokus menemani Pomodoro.', item_type: 'mascot_accessory', coin_cost: 90, icon: 'glasses', created_at: nowIso, updated_at: nowIso },
  { id: 'rw-halo', code: 'badge_pastel_halo', name: 'Bingkai Pastel Halo', description: 'Bingkai profil berkilau pastel.', item_type: 'badge_frame', coin_cost: 150, icon: 'sparkles', created_at: nowIso, updated_at: nowIso },
];
