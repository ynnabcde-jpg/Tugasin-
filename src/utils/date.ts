export function getUserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Jakarta';
  } catch {
    return 'Asia/Jakarta';
  }
}

/**
 * Mengubah Date menjadi YYYY-MM-DD berdasarkan timezone pengguna.
 * Aman terhadap pergantian hari di tengah malam & perbedaan UTC offset.
 */
export function toDateKey(input: Date | string = new Date(), timezone?: string): string {
  const date = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) {
    return toDateKey(new Date(), timezone);
  }
  const tz = timezone || getUserTimezone();
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);
    const y = parts.find((p) => p.type === 'year')?.value ?? '1970';
    const m = parts.find((p) => p.type === 'month')?.value ?? '01';
    const d = parts.find((p) => p.type === 'day')?.value ?? '01';
    return `${y}-${m}-${d}`;
  } catch {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}

export function addDaysToKey(dateKey: string, delta: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function diffDaysKeys(a: string, b: string): number {
  const [ay, am, ad] = a.split('-').map(Number);
  const [by, bm, bd] = b.split('-').map(Number);
  const utcA = Date.UTC(ay, am - 1, ad);
  const utcB = Date.UTC(by, bm - 1, bd);
  return Math.round((utcA - utcB) / 86400000);
}

/** 1=Senin ... 7=Minggu */
export function getIsoWeekdayFromKey(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  const day = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return day === 0 ? 7 : day;
}

export function getMonthGridKeys(year: number, monthIndex0: number): { dateKey: string; inMonth: boolean }[] {
  const firstOfMonth = `${year}-${String(monthIndex0 + 1).padStart(2, '0')}-01`;
  const firstWeekday = getIsoWeekdayFromKey(firstOfMonth); // 1=Sen..7=Min
  const leading = firstWeekday - 1;
  const daysInMonth = new Date(Date.UTC(year, monthIndex0 + 1, 0)).getUTCDate();
  const cells: { dateKey: string; inMonth: boolean }[] = [];

  for (let i = leading; i > 0; i--) {
    cells.push({ dateKey: addDaysToKey(firstOfMonth, -i), inMonth: false });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({
      dateKey: `${year}-${String(monthIndex0 + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      inMonth: true,
    });
  }
  while (cells.length % 7 !== 0) {
    const last = cells[cells.length - 1].dateKey;
    cells.push({ dateKey: addDaysToKey(last, 1), inMonth: false });
  }
  return cells;
}

export function formatIndonesianDate(
  dateKeyOrIso: string,
  opts: { withWeekday?: boolean; format?: 'dd/mm/yyyy' | 'dd MMM yyyy' | 'yyyy-mm-dd' } = {}
): string {
  const key = /^\d{4}-\d{2}-\d{2}$/.test(dateKeyOrIso) ? dateKeyOrIso : toDateKey(dateKeyOrIso);
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));

  if (opts.format === 'yyyy-mm-dd') return key;
  if (opts.format === 'dd/mm/yyyy') {
    return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
  }

  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'UTC',
    weekday: opts.withWeekday ? 'long' : undefined,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(dt);
}

export function formatMonthYear(year: number, monthIndex0: number): string {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'UTC',
    month: 'long',
    year: 'numeric',
  }).format(new Date(Date.UTC(year, monthIndex0, 1)));
}

export function formatTimeDisplay(hhmm: string | null, format: '24h' | '12h' = '24h'): string {
  if (!hhmm) return '';
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr ?? '0');
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  if (format === '24h') return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatDurationMinutes(minutes: number): string {
  if (minutes <= 0) return '0 mnt';
  if (minutes < 60) return `${minutes} mnt`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} jam` : `${h} jam ${m} mnt`;
}

export function getGreetingByHour(hour = new Date().getHours()): string {
  if (hour < 11) return 'Selamat pagi';
  if (hour < 15) return 'Selamat siang';
  if (hour < 18) return 'Selamat sore';
  return 'Selamat malam';
}

export function isTaskOverdue(deadline: string | null, dueTime: string | null, status: string, now = new Date(), tz?: string): boolean {
  if (!deadline || status === 'done') return false;
  const todayKey = toDateKey(now, tz);
  if (deadline < todayKey) return true;
  if (deadline === todayKey && dueTime) {
    try {
      const nowTime = new Intl.DateTimeFormat('en-GB', {
        timeZone: tz || getUserTimezone(),
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(now);
      return dueTime < nowTime;
    } catch {
      return false;
    }
  }
  return false;
}

export function getDaysRemainingLabel(dateKey: string, todayKey = toDateKey()): string {
  const diff = diffDaysKeys(dateKey, todayKey);
  if (diff < 0) return `Lewat ${Math.abs(diff)} hari`;
  if (diff === 0) return 'Hari ini';
  if (diff === 1) return 'Besok';
  return `${diff} hari lagi`;
}

/**
 * Memecah sesi belajar yang melewati tengah malam agar masuk ke tanggal lokal masing-masing.
 */
export function splitSessionByDay(startedAtIso: string, endedAtIso: string, timezone?: string): { date: string; minutes: number }[] {
  const start = new Date(startedAtIso).getTime();
  const end = new Date(endedAtIso).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return [];

  const totalMinutes = Math.max(1, Math.round((end - start) / 60000));
  const startKey = toDateKey(new Date(start), timezone);
  const endKey = toDateKey(new Date(end), timezone);
  if (startKey === endKey) return [{ date: startKey, minutes: totalMinutes }];

  // Estimasi pembagian per menit secara proporsional di batas hari
  const bucket = new Map<string, number>();
  const stepMs = 60000;
  for (let t = start; t < end; t += stepMs) {
    const key = toDateKey(new Date(t), timezone);
    bucket.set(key, (bucket.get(key) ?? 0) + 1);
  }
  return Array.from(bucket.entries()).map(([date, minutes]) => ({ date, minutes }));
}
