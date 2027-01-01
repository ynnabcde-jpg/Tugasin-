import type {
  AchievementDef,
  Flashcard,
  QuizAttempt,
  StreakMilestoneDef,
  StudySession,
  Task,
  XPTransaction,
} from '@/types/models';

export const XP_RULES = {
  TASK_COMPLETED: 25,
  STUDY_PER_5_MIN: 5,
  POMODORO_BONUS: 15,
  FLASHCARD_REVIEW: 3,
  QUIZ_COMPLETED: 20,
  DAILY_GOAL_REACHED: 20,
} as const;

export const STREAK_MILESTONES: StreakMilestoneDef[] = [
  { days: 3, id: 'streak_3', title: 'Langkah Pertama', description: 'Konsisten belajar 3 hari berturut-turut.', xpReward: 30, icon: 'Sparkles' },
  { days: 7, id: 'streak_7', title: 'Seminggu Mantap', description: 'Menjaga ritme belajar 7 hari penuh.', xpReward: 75, icon: 'Flame' },
  { days: 14, id: 'streak_14', title: 'Dua Minggu Hebat', description: 'Kebiasaan baik mulai terbentuk kuat!', xpReward: 150, icon: 'Star' },
  { days: 30, id: 'streak_30', title: 'Pejuang Sebulan', description: 'Satu bulan penuh konsisten belajar.', xpReward: 350, icon: 'Award' },
  { days: 50, id: 'streak_50', title: 'Setengah Ratus', description: '50 hari tanpa menyerah.', xpReward: 500, icon: 'Medal' },
  { days: 100, id: 'streak_100', title: 'Legenda 100 Hari', description: 'Konsistensi luar biasa selama 100 hari!', xpReward: 1000, icon: 'Trophy' },
  { days: 180, id: 'streak_180', title: 'Setengah Tahun', description: '180 hari produktif bersama TUGASIN!.', xpReward: 1800, icon: 'Crown' },
  { days: 365, id: 'streak_365', title: 'Satu Tahun Penuh', description: '365 hari belajar konsisten. Luar biasa!', xpReward: 3650, icon: 'Gem' },
];

export const ACHIEVEMENT_DEFS: AchievementDef[] = [
  { id: 'first_task', category: 'tasks', title: 'Tugas Pertama Beres', description: 'Selesaikan 1 tugas pertamamu.', xpReward: 20, target: 1, icon: 'CheckCircle2' },
  { id: 'tasks_10', category: 'tasks', title: 'Si Paling Tuntas', description: 'Selesaikan 10 tugas sekolah.', xpReward: 80, target: 10, icon: 'ListChecks' },
  { id: 'tasks_25', category: 'tasks', title: 'Penakluk Deadline', description: 'Selesaikan 25 tugas sekolah.', xpReward: 180, target: 25, icon: 'ShieldCheck' },
  { id: 'pomo_1', category: 'pomodoro', title: 'Fokus Pertama', description: 'Selesaikan 1 sesi Pomodoro sampai habis.', xpReward: 20, target: 1, icon: 'Timer' },
  { id: 'pomo_10', category: 'pomodoro', title: 'Master Fokus', description: 'Selesaikan 10 sesi Pomodoro.', xpReward: 100, target: 10, icon: 'Brain' },
  { id: 'study_60', category: 'duration', title: '1 Jam Pertama', description: 'Kumpulkan 60 menit waktu belajar tercatat.', xpReward: 35, target: 60, icon: 'Clock' },
  { id: 'study_300', category: 'duration', title: '5 Jam Produktif', description: 'Kumpulkan 300 menit waktu belajar tercatat.', xpReward: 120, target: 300, icon: 'BookOpen' },
  { id: 'study_1200', category: 'duration', title: '20 Jam Belajar', description: 'Kumpulkan 1.200 menit waktu belajar tercatat.', xpReward: 350, target: 1200, icon: 'GraduationCap' },
  { id: 'quiz_1', category: 'quiz', title: 'Latihan Pertama', description: 'Selesaikan 1 kuis latihan.', xpReward: 25, target: 1, icon: 'HelpCircle' },
  { id: 'quiz_5', category: 'quiz', title: 'Siap Ujian', description: 'Selesaikan 5 kuis latihan.', xpReward: 90, target: 5, icon: 'Target' },
  { id: 'flash_10', category: 'flashcards', title: 'Penghafal Handal', description: 'Lakukan 10 ulasan flashcard.', xpReward: 40, target: 10, icon: 'Layers' },
  { id: 'streak_7_ach', category: 'consistency', title: 'Api Tak Padam', description: 'Capai streak belajar 7 hari.', xpReward: 75, target: 7, icon: 'Flame' },
  { id: 'streak_30_ach', category: 'milestones', title: 'Konsisten Sebulan', description: 'Capai streak belajar 30 hari.', xpReward: 250, target: 30, icon: 'Award' },
];

export function computeLevelFromXP(totalXp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
  title: string;
} {
  const safeXp = Math.max(0, totalXp);
  // Kurva progresif halus: level n butuh 100 + (n-1)*50 XP untuk naik
  let level = 1;
  let remaining = safeXp;
  let required = 100;
  while (remaining >= required) {
    remaining -= required;
    level += 1;
    required = 100 + (level - 1) * 50;
  }
  const titles = [
    'Pelajar Pemula',
    'Pejuang Tugas',
    'Pengatur Waktu',
    'Penjelajah Ilmu',
    'Bintang Kelas',
    'Ahli Fokus',
    'Sang Konsisten',
    'Legenda Akademik',
  ];
  return {
    level,
    currentLevelXp: remaining,
    nextLevelXp: required,
    progressPercent: Math.min(100, Math.round((remaining / required) * 100)),
    title: titles[Math.min(titles.length - 1, level - 1)],
  };
}

export function getTotalXP(transactions: XPTransaction[]): number {
  return transactions.reduce((sum, tx) => sum + tx.amount, 0);
}

export function evaluateAchievementProgress(
  def: AchievementDef,
  ctx: {
    tasks: Task[];
    sessions: StudySession[];
    quizAttempts: QuizAttempt[];
    flashcards: Flashcard[];
    longestStreak: number;
  }
): number {
  switch (def.id) {
    case 'first_task':
    case 'tasks_10':
    case 'tasks_25':
      return ctx.tasks.filter((t) => t.status === 'done').length;
    case 'pomo_1':
    case 'pomo_10':
      return ctx.sessions.filter((s) => s.validated && s.source === 'pomodoro').reduce((n, s) => n + Math.max(1, s.pomodoroCount), 0);
    case 'study_60':
    case 'study_300':
    case 'study_1200':
      return ctx.sessions.filter((s) => s.validated).reduce((n, s) => n + s.durationMinutes, 0);
    case 'quiz_1':
    case 'quiz_5':
      return ctx.quizAttempts.length;
    case 'flash_10':
      return ctx.flashcards.reduce((n, c) => n + c.reviewCount, 0);
    case 'streak_7_ach':
    case 'streak_30_ach':
      return ctx.longestStreak;
    default:
      return 0;
  }
}
