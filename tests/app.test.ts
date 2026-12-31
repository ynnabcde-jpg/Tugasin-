import { describe, expect, it } from 'vitest';
import { calculateLevelFromXP, getComputedStatus, safeCalculate } from '../src/utils/taskHelpers';
import type { Task } from '../src/types';

describe('Tugasin! Core Helpers', () => {
  it('calculates overdue status dynamically', () => {
    const pastTask: Task = {
      id: '1',
      title: 'Test',
      description: '',
      subjectId: 's1',
      teacher: '',
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
      deadlineDate: '2020-01-01',
      deadlineTime: '12:00',
      priority: 'high',
      status: 'not_started',
      type: 'PR',
      submissionStatus: 'not_started',
      estimatedMinutes: 30,
      progress: 0,
      subtasks: [],
      notes: '',
      tags: [],
    };
    expect(getComputedStatus(pastTask, new Date('2027-01-01T00:00:00Z'))).toBe('overdue');
    expect(getComputedStatus({ ...pastTask, status: 'done' }, new Date('2027-01-01T00:00:00Z'))).toBe('done');
  });

  it('evaluates calculator expressions safely', () => {
    expect(safeCalculate('10 + 5 * 2')).toBe('20');
    expect(safeCalculate('50%')).toBe('0.5');
    expect(safeCalculate('invalid')).toBe('Error');
  });

  it('computes level from XP', () => {
    expect(calculateLevelFromXP(0)).toEqual({ level: 1, currentXP: 0, nextLevelXP: 200 });
    expect(calculateLevelFromXP(250)).toEqual({ level: 2, currentXP: 50, nextLevelXP: 200 });
  });
});
