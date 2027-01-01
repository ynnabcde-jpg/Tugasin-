import { describe, expect, it } from 'vitest';
import { computeLevelFromXP, getTotalXP } from '../src/lib/gamification';

describe('gamification', () => {
  it('mulai dari Level 1 dengan 0 XP', () => {
    const lv = computeLevelFromXP(0);
    expect(lv.level).toBe(1);
    expect(lv.currentLevelXp).toBe(0);
    expect(lv.progressPercent).toBe(0);
  });

  it('naik level saat melewati batas XP level 1 (100 XP)', () => {
    const lv = computeLevelFromXP(120);
    expect(lv.level).toBe(2);
    expect(lv.currentLevelXp).toBe(20);
    expect(lv.nextLevelXp).toBe(150);
  });

  it('menjumlahkan transaksi XP dengan benar', () => {
    const total = getTotalXP([
      { id: '1', userId: 'u', source: 'task_completed', amount: 25, description: '', dateKey: '2026-01-01', idempotencyKey: 'a', createdAt: '' },
      { id: '2', userId: 'u', source: 'pomodoro', amount: 40, description: '', dateKey: '2026-01-01', idempotencyKey: 'b', createdAt: '' },
    ]);
    expect(total).toBe(65);
  });
});
