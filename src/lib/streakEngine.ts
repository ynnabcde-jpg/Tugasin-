import type {
  DailyActivitySummary,
  Note,
  StreakDayStatus,
  StreakFreeze,
  StreakHistoryPeriod,
  StudySession,
  Task,
  XPTransaction,
} from '@/types/models';
import { addDaysToKey, diffDaysKeys, getIsoWeekdayFromKey, toDateKey } from '@/utils/date';

export interface StreakComputationInput {
  sessions: StudySession[];
  tasks: Task[];
  xpTransactions: XPTransaction[];
  notes: Note[];
  freezes: StreakFreeze[];
  dailyTargetMinutes: number;
  restDays: number[]; // 1..7
  timezone: string;
  streakStartDate: string | null;
  todayKey?: string;
}

export interface StreakStats {
  todayKey: string;
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  totalStudyMinutes: number;
  averageStudyMinutes: number;
  bestStudyDay: { date: string; minutes: number } | null;
  bestStudyMonth: { monthKey: string; minutes: number } | null;
  weeklyConsistencyPercent: number;
  todaySummary: DailyActivitySummary;
  dayMap: Map<string, DailyActivitySummary>;
  historyPeriods: StreakHistoryPeriod[];
}

export function computeMonthlyProgress(
  year: number,
  monthIndex0: number,
  dayMap: Map<string, DailyActivitySummary>,
  todayKey: string
): { activeDays: number; evaluatedDays: number; consistencyPercent: number; totalMinutes: number } {
  const daysInMonth = new Date(Date.UTC(year, monthIndex0 + 1, 0)).getUTCDate();
  let activeDays = 0;
  let evaluatedDays = 0;
  let totalMinutes = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${year}-${String(monthIndex0 + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const info = dayMap.get(key);
    if (!info) continue;
    totalMinutes += info.studyMinutes;
    if (key <= todayKey && (info.status === 'active' || info.status === 'partial' || info.status === 'missed')) {
      evaluatedDays += 1;
      if (info.status === 'active') activeDays += 1;
    }
  }
  const consistencyPercent = evaluatedDays > 0 ? Math.round((activeDays / evaluatedDays) * 100) : 0;
  return { activeDays, evaluatedDays, consistencyPercent, totalMinutes };
}

/**
 * Menghitung seluruh statistik Tugasin Streak secara deterministik & timezone-safe.
 * Prinsip:
 * - Membuka aplikasi saja tidak dihitung.
 * - Minimal target menit (default 15 menit) aktivitas belajar tervalidasi untuk memenuhi streak.
 * - Tanggal mendatang tidak pernah ditandai gagal ("missed").
 * - Riwayat streak lama tidak dihapus saat streak terputus.
 */
export function computeStreakStats(input: StreakComputationInput): StreakStats {
  const target = Math.max(5, input.dailyTargetMinutes || 15);
  const todayKey = input.todayKey || toDateKey(new Date(), input.timezone);
  const freezeSet = new Set(input.freezes.map((f) => f.dateUsed));

  const bucket = new Map<string, {
    minutes: number;
    pomodoros: number;
    tasksDone: number;
    flashcards: number;
    quizzes: number;
    xp: number;
    journals: number;
  }>();

  const ensure = (dateKey: string) => {
    let b = bucket.get(dateKey);
    if (!b) {
      b = { minutes: 0, pomodoros: 0, tasksDone: 0, flashcards: 0, quizzes: 0, xp: 0, journals: 0 };
      bucket.set(dateKey, b);
    }
    return b;
  };

  for (const s of input.sessions) {
    if (!s.validated) continue;
    const b = ensure(s.date);
    b.minutes += Math.max(0, s.durationMinutes);
    if (s.source === 'pomodoro') b.pomodoros += Math.max(1, s.pomodoroCount);
    if (s.source === 'flashcard') b.flashcards += 1;
    if (s.source === 'quiz') b.quizzes += 1;
  }

  for (const t of input.tasks) {
    if (t.status === 'done' && t.submittedAt) {
      const k = toDateKey(t.submittedAt, input.timezone);
      ensure(k).tasksDone += 1;
    } else if (t.status === 'done') {
      const k = toDateKey(t.updatedAt, input.timezone);
      ensure(k).tasksDone += 1;
    }
  }

  for (const tx of input.xpTransactions) {
    ensure(tx.dateKey).xp += tx.amount;
  }

  for (const n of input.notes) {
    if (n.isJournal && n.dateKey) {
      ensure(n.dateKey).journals += 1;
    }
  }

  // Tentukan earliest date yang bisa dievaluasi (jangan menandai hari sebelum pengguna mulai sebagai missed!)
  const allDataDates = Array.from(bucket.keys()).concat(Array.from(freezeSet));
  allDataDates.sort();
  const earliestEvaluated = input.streakStartDate && (!allDataDates[0] || input.streakStartDate < allDataDates[0])
    ? input.streakStartDate
    : allDataDates[0] || todayKey;

  const dayMap = new Map<string, DailyActivitySummary>();
  const spanDays = Math.min(400, Math.max(0, diffDaysKeys(todayKey, earliestEvaluated)));
  const startScan = addDaysToKey(todayKey, -spanDays);

  let totalActiveDays = 0;
  let totalStudyMinutes = 0;
  let bestStudyDay: { date: string; minutes: number } | null = null;
  const monthMinutes = new Map<string, number>();

  for (let i = 0; i <= spanDays; i++) {
    const key = addDaysToKey(startScan, i);
    const b = bucket.get(key) ?? { minutes: 0, pomodoros: 0, tasksDone: 0, flashcards: 0, quizzes: 0, xp: 0, journals: 0 };
    const hasFreeze = freezeSet.has(key);
    const isRest = input.restDays.includes(getIsoWeekdayFromKey(key));
    const hasAnyActivity = b.minutes > 0 || b.pomodoros > 0 || b.tasksDone > 0 || b.flashcards > 0 || b.quizzes > 0;
    const meetsTarget = b.minutes >= target;

    let status: StreakDayStatus;
    if (meetsTarget) {
      status = 'active';
      totalActiveDays += 1;
    } else if (hasFreeze || (isRest && !hasAnyActivity && key <= todayKey)) {
      status = 'rest';
    } else if (key === todayKey) {
      status = hasAnyActivity ? 'partial' : 'today';
    } else if (hasAnyActivity) {
      status = 'partial';
    } else if (input.streakStartDate && key < input.streakStartDate) {
      status = 'future'; // belum mulai dievaluasi
    } else {
      status = 'missed';
    }

    totalStudyMinutes += b.minutes;
    if (b.minutes > 0 && (!bestStudyDay || b.minutes > bestStudyDay.minutes)) {
      bestStudyDay = { date: key, minutes: b.minutes };
    }
    if (b.minutes > 0) {
      const mKey = key.slice(0, 7);
      monthMinutes.set(mKey, (monthMinutes.get(mKey) ?? 0) + b.minutes);
    }

    dayMap.set(key, {
      date: key,
      status,
      studyMinutes: b.minutes,
      pomodoroSessions: b.pomodoros,
      tasksCompleted: b.tasksDone,
      flashcardsReviewed: b.flashcards,
      quizzesCompleted: b.quizzes,
      xpEarned: b.xp,
      progressRatio: Math.min(1, b.minutes / target),
      journalCount: b.journals,
      hasFreeze,
    });
  }

  // Hitung streak history & longest streak (tidak menghapus riwayat saat putus)
  const historyPeriods: StreakHistoryPeriod[] = [];
  let longestStreak = 0;
  let runningStart: string | null = null;
  let runningLen = 0;
  let lastKey: string | null = null;

  for (let i = 0; i <= spanDays; i++) {
    const key = addDaysToKey(startScan, i);
    const info = dayMap.get(key)!;
    const keepsChain = info.status === 'active' || info.status === 'rest';
    if (keepsChain) {
      if (info.status === 'active') {
        if (!runningStart) runningStart = key;
        runningLen += 1;
        lastKey = key;
        if (runningLen > longestStreak) longestStreak = runningLen;
      }
      // rest/freeze mempertahankan rantai tanpa memutus
    } else if (key !== todayKey && runningStart && runningLen > 0) {
      historyPeriods.push({ startDate: runningStart, endDate: lastKey || runningStart, length: runningLen, active: false });
      runningStart = null;
      runningLen = 0;
      lastKey = null;
    }
  }
  if (runningStart && runningLen > 0) {
    historyPeriods.push({ startDate: runningStart, endDate: lastKey || runningStart, length: runningLen, active: true });
  }

  // Hitung currentStreak mundur dari hari ini (jika hari ini belum memenuhi target, cek mulai kemarin agar streak tidak langsung hilang sebelum tengah malam)
  let currentStreak = 0;
  let cursor = todayKey;
  const todayStatus = dayMap.get(todayKey)?.status;
  if (todayStatus !== 'active' && todayStatus !== 'rest') {
    cursor = addDaysToKey(todayKey, -1);
  }
  while (cursor >= startScan) {
    const info = dayMap.get(cursor);
    if (!info) break;
    if (info.status === 'active') {
      currentStreak += 1;
      cursor = addDaysToKey(cursor, -1);
    } else if (info.status === 'rest') {
      cursor = addDaysToKey(cursor, -1);
    } else {
      break;
    }
  }

  // Weekly consistency (7 hari terakhir hingga hari ini)
  let weekActive = 0;
  let weekEval = 0;
  for (let i = 0; i < 7; i++) {
    const k = addDaysToKey(todayKey, -i);
    const info = dayMap.get(k);
    if (info && info.status !== 'rest' && (!input.streakStartDate || k >= input.streakStartDate)) {
      weekEval += 1;
      if (info.status === 'active') weekActive += 1;
    }
  }
  const weeklyConsistencyPercent = weekEval > 0 ? Math.round((weekActive / weekEval) * 100) : 0;

  let bestStudyMonth: { monthKey: string; minutes: number } | null = null;
  for (const [monthKey, mins] of monthMinutes.entries()) {
    if (!bestStudyMonth || mins > bestStudyMonth.minutes) bestStudyMonth = { monthKey, minutes: mins };
  }

  const todaySummary = dayMap.get(todayKey) ?? {
    date: todayKey,
    status: 'today',
    studyMinutes: 0,
    pomodoroSessions: 0,
    tasksCompleted: 0,
    flashcardsReviewed: 0,
    quizzesCompleted: 0,
    xpEarned: 0,
    progressRatio: 0,
    journalCount: 0,
    hasFreeze: false,
  };

  return {
    todayKey,
    currentStreak,
    longestStreak,
    totalActiveDays,
    totalStudyMinutes,
    averageStudyMinutes: totalActiveDays > 0 ? Math.round(totalStudyMinutes / totalActiveDays) : 0,
    bestStudyDay,
    bestStudyMonth,
    weeklyConsistencyPercent,
    todaySummary,
    dayMap,
    historyPeriods: historyPeriods.reverse(),
  };
}

export function getDayStatusHelper(
  dateKey: string,
  dayMap: Map<string, DailyActivitySummary>,
  todayKey: string
): DailyActivitySummary {
  const existing = dayMap.get(dateKey);
  if (existing) return existing;
  return {
    date: dateKey,
    status: dateKey > todayKey ? 'future' : dateKey === todayKey ? 'today' : 'future',
    studyMinutes: 0,
    pomodoroSessions: 0,
    tasksCompleted: 0,
    flashcardsReviewed: 0,
    quizzesCompleted: 0,
    xpEarned: 0,
    progressRatio: 0,
    journalCount: 0,
    hasFreeze: false,
  };
}
