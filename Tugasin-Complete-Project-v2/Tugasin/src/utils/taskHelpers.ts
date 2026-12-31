import type { ComputedTaskStatus, Task } from '../types';
export function isTaskOverdue(task: Task, now: Date = new Date()): boolean {
  if (task.status === 'done' || task.archived) return false;
  const dt = new Date(`${task.deadlineDate}T${task.deadlineTime || '23:59'}:00`);
  return !Number.isNaN(dt.getTime()) && dt.getTime() < now.getTime();
}
export function getComputedStatus(task: Task, now: Date = new Date()): ComputedTaskStatus {
  return isTaskOverdue(task, now) ? 'overdue' : task.status;
}
export function formatIndonesianDate(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}
export function getGreeting(hour: number = new Date().getHours()): string {
  if (hour < 11) return 'Selamat pagi';
  if (hour < 15) return 'Selamat siang';
  if (hour < 18) return 'Selamat sore';
  return 'Selamat malam';
}
export function safeCalculate(expression: string): string {
  const cleaned = expression.replace(/[^0-9+\-*/().%\s]/g, '');
  if (!cleaned.trim()) return '0';
  try {
    const withPercent = cleaned.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');
    // eslint-disable-next-line no-new-func
    const result = Function(`"use strict"; return (${withPercent})`)();
    if (typeof result === 'number' && Number.isFinite(result)) return Number(result.toFixed(6)).toString();
    return 'Error';
  } catch {
    return 'Error';
  }
}
export function calculateLevelFromXP(xp: number): { level: number; currentXP: number; nextLevelXP: number } {
  return { level: Math.floor(xp / 200) + 1, currentXP: xp % 200, nextLevelXP: 200 };
}
