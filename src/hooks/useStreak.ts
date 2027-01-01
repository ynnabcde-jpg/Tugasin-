import { useMemo } from 'react';
import { computeStreakStats } from '@/lib/streakEngine';
import { useDataStore } from '@/stores/useDataStore';

export function useStreak() {
  const sessions = useDataStore((s) => s.studySessions);
  const tasks = useDataStore((s) => s.tasks);
  const xpTransactions = useDataStore((s) => s.xpTransactions);
  const notes = useDataStore((s) => s.notes);
  const freezes = useDataStore((s) => s.streakFreezes);
  const settings = useDataStore((s) => s.settings);

  return useMemo(
    () =>
      computeStreakStats({
        sessions,
        tasks,
        xpTransactions,
        notes,
        freezes,
        dailyTargetMinutes: settings.streakDailyTargetMinutes,
        restDays: settings.restDays,
        timezone: settings.timezone,
        streakStartDate: settings.streakStartDate,
      }),
    [sessions, tasks, xpTransactions, notes, freezes, settings.streakDailyTargetMinutes, settings.restDays, settings.timezone, settings.streakStartDate]
  );
}
