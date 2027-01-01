export function uid(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function todayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isoDaysFromNow(days: number, hour = 12): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

export function formatDueLabel(iso?: string | null): string {
  if (!iso) return 'Tanpa tenggat';
  const target = new Date(iso);
  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const startOfTarget = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
  const diffDays = Math.round((startOfTarget - startOfToday) / 86400000);
  if (diffDays === 0) return 'Hari ini';
  if (diffDays === 1) return 'Besok';
  if (diffDays === -1) return 'Kemarin';
  if (diffDays < -1) return `${Math.abs(diffDays)} hari lalu`;
  if (diffDays <= 7) return `${diffDays} hari lagi`;
  return target.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}

export function formatTimeShort(iso?: string | null): string {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

export function sm2Review(
  card: { ease_factor: number; interval_days: number; repetitions: number },
  rating: 1 | 2 | 3 | 4
) {
  let { ease_factor, interval_days, repetitions } = card;
  if (rating === 1) {
    repetitions = 0;
    interval_days = 1;
  } else {
    if (repetitions === 0) interval_days = rating === 4 ? 4 : 1;
    else if (repetitions === 1) interval_days = rating === 4 ? 10 : 6;
    else interval_days = Math.round(interval_days * ease_factor);
    repetitions += 1;
  }
  const q = rating === 1 ? 1 : rating === 2 ? 3 : rating === 3 ? 4 : 5;
  ease_factor = Math.max(1.3, Number((ease_factor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2)));
  const next = new Date();
  next.setDate(next.getDate() + interval_days);
  return {
    ease_factor,
    interval_days,
    repetitions,
    next_review_at: next.toISOString(),
  };
}

export function downloadJsonFile(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
