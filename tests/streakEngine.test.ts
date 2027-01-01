import { describe, expect, it } from 'vitest';
import { computeMonthlyProgress, computeStreakStats } from '../src/lib/streakEngine';
import type { StudySession } from '../src/types/models';

function makeSession(date: string, minutes: number, id = date): StudySession {
  return {
    id,
    userId: 'u1',
    date,
    timezone: 'Asia/Jakarta',
    subjectId: null,
    taskId: null,
    source: 'pomodoro',
    durationMinutes: minutes,
    pomodoroCount: 1,
    startedAt: `${date}T10:00:00+07:00`,
    endedAt: `${date}T10:${String(Math.min(59, minutes)).padStart(2, '0')}:00+07:00`,
    validated: true,
    notes: '',
    idempotencyKey: `k-${id}`,
    createdAt: `${date}T10:00:00+07:00`,
  };
}

describe('computeStreakStats', () => {
  it('dimulai dari kondisi kosong tanpa streak palsu', () => {
    const res = computeStreakStats({
      sessions: [],
      tasks: [],
      xpTransactions: [],
      notes: [],
      freezes: [],
      dailyTargetMinutes: 15,
      restDays: [],
      timezone: 'Asia/Jakarta',
      streakStartDate: '2026-01-10',
      todayKey: '2026-01-10',
    });
    expect(res.currentStreak).toBe(0);
    expect(res.longestStreak).toBe(0);
    expect(res.totalActiveDays).toBe(0);
    expect(res.todaySummary.status).toBe('today');
  });

  it('menghitung currentStreak, partial, missed, dan menyimpan history saat putus', () => {
    const res = computeStreakStats({
      sessions: [
        makeSession('2026-01-01', 20, 's1'),
        makeSession('2026-01-02', 30, 's2'),
        makeSession('2026-01-03', 10, 's3'), // partial (<15)
        makeSession('2026-01-05', 25, 's4'),
        makeSession('2026-01-06', 25, 's5'),
      ],
      tasks: [],
      xpTransactions: [],
      notes: [],
      freezes: [],
      dailyTargetMinutes: 15,
      restDays: [],
      timezone: 'Asia/Jakarta',
      streakStartDate: '2026-01-01',
      todayKey: '2026-01-06',
    });
    expect(res.currentStreak).toBe(2);
    expect(res.longestStreak).toBe(2);
    expect(res.dayMap.get('2026-01-03')?.status).toBe('partial');
    expect(res.dayMap.get('2026-01-04')?.status).toBe('missed');
    expect(res.historyPeriods.length).toBe(2);
  });

  it('mempertahankan rantai streak dengan Streak Freeze', () => {
    const res = computeStreakStats({
      sessions: [
        makeSession('2026-01-01', 20, 's1'),
        makeSession('2026-01-03', 20, 's2'),
      ],
      tasks: [],
      xpTransactions: [],
      notes: [],
      freezes: [{ id: 'f1', userId: 'u1', dateUsed: '2026-01-02', reason: 'Sakit', createdAt: '2026-01-02T00:00:00Z' }],
      dailyTargetMinutes: 15,
      restDays: [],
      timezone: 'Asia/Jakarta',
      streakStartDate: '2026-01-01',
      todayKey: '2026-01-03',
    });
    expect(res.currentStreak).toBe(2);
    expect(res.dayMap.get('2026-01-02')?.status).toBe('rest');
    const mp = computeMonthlyProgress(2026, 0, res.dayMap, '2026-01-03');
    expect(mp.activeDays).toBe(2);
  });
});
