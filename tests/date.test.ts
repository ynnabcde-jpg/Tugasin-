import { describe, expect, it } from 'vitest';
import { addDaysToKey, diffDaysKeys, getMonthGridKeys, isTaskOverdue } from '../src/utils/date';

describe('date utils', () => {
  it('menambah dan mengurangi hari melewati batas bulan', () => {
    expect(addDaysToKey('2026-01-31', 1)).toBe('2026-02-01');
    expect(diffDaysKeys('2026-02-01', '2026-01-31')).toBe(1);
  });

  it('menghasilkan grid kalender kelipatan 7', () => {
    const grid = getMonthGridKeys(2026, 0);
    expect(grid.length % 7).toBe(0);
    expect(grid.filter((c) => c.inMonth).length).toBe(31);
  });

  it('mendeteksi tugas overdue dengan benar tanpa menandai tugas selesai', () => {
    const now = new Date('2026-05-10T10:00:00+07:00');
    expect(isTaskOverdue('2026-05-09', null, 'in_progress', now, 'Asia/Jakarta')).toBe(true);
    expect(isTaskOverdue('2026-05-09', null, 'done', now, 'Asia/Jakarta')).toBe(false);
    expect(isTaskOverdue('2026-05-11', null, 'in_progress', now, 'Asia/Jakarta')).toBe(false);
  });
});
