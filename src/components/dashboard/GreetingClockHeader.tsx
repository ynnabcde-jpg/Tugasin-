import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  Globe2,
  Moon,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import { useDataStore } from '@/stores/useDataStore';
import { useFestiveStore } from '@/features/festive/useFestiveStore';

const TZ_PREF_KEY = 'tugasin_clock_tz_pref_v1';
const TZ_FALLBACK_KEY = 'tugasin_clock_tz_fallback_v1';
const TF_FALLBACK_KEY = 'tugasin_clock_tf_fallback_v1';

interface GreetingClockHeaderProps {
  userName?: string | null;
  onCustomize?: React.MouseEventHandler<HTMLButtonElement>;
  customizeSlot?: React.ReactNode;
}

interface TimeParts {
  year: number;
  month: number;
  day: number;
  hour24: number;
  hourDisplay: string;
  minute: string;
  second: string;
  dayPeriod: string;
  weekdayLong: string;
  weekdayShort: string;
  monthLong: string;
  monthShort: string;
  isWeekend: boolean;
}

interface ZoneMeta {
  abbr: string;
  city: string;
  offsetLabel: string;
}

interface PhaseMeta {
  greeting: string;
  badge: string;
  tip: string;
  icon: 'sunrise' | 'sun' | 'sunset' | 'moon';
  glowA: string;
  glowB: string;
}

const TZ_PRESETS: Array<{ value: string; label: string; sub: string }> = [
  { value: 'auto', label: 'Otomatis', sub: 'Ikuti zona perangkat' },
  { value: 'Asia/Jakarta', label: 'WIB', sub: 'UTC+7 · Jakarta, Bandung, Barat' },
  { value: 'Asia/Makassar', label: 'WITA', sub: 'UTC+8 · Makassar, Bali, Tengah' },
  { value: 'Asia/Jayapura', label: 'WIT', sub: 'UTC+9 · Jayapura, Maluku, Timur' },
];

function isValidTimeZone(tz: string | undefined | null): tz is string {
  if (!tz || typeof tz !== 'string') return false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

function getBrowserTimeZone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return isValidTimeZone(tz) ? tz : 'Asia/Jakarta';
  } catch {
    return 'Asia/Jakarta';
  }
}

function readStoredString(key: string): string {
  try {
    return localStorage.getItem(key) || '';
  } catch {
    return '';
  }
}

function writeStoredString(key: string, value: string): void {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    // Abaikan jika localStorage dibatasi
  }
}

function getZoneOffsetMinutes(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const map: Record<string, number> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = Number(p.value);
  }
  const hour = map.hour === 24 ? 0 : map.hour;
  const asUtc = Date.UTC(map.year, map.month - 1, map.day, hour, map.minute, map.second);
  return Math.round((asUtc - Math.floor(date.getTime() / 1000) * 1000) / 60000);
}

function formatOffsetLabel(offsetMinutes: number): string {
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMinutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return m === 0 ? `UTC${sign}${h}` : `UTC${sign}${h}:${String(m).padStart(2, '0')}`;
}

function resolveZoneMeta(timeZone: string, date: Date): ZoneMeta {
  const offsetLabel = formatOffsetLabel(getZoneOffsetMinutes(date, timeZone));
  if (timeZone === 'Asia/Jakarta' || timeZone === 'Asia/Pontianak') {
    return {
      abbr: 'WIB',
      city: timeZone === 'Asia/Pontianak' ? 'Pontianak' : 'Jakarta',
      offsetLabel,
    };
  }
  if (
    timeZone === 'Asia/Makassar' ||
    timeZone === 'Asia/Ujung_Pandang' ||
    timeZone === 'Asia/Bali' ||
    timeZone === 'Asia/Denpasar'
  ) {
    return {
      abbr: 'WITA',
      city: timeZone.includes('Bali') || timeZone.includes('Denpasar') ? 'Denpasar' : 'Makassar',
      offsetLabel,
    };
  }
  if (timeZone === 'Asia/Jayapura') {
    return {
      abbr: 'WIT',
      city: 'Jayapura',
      offsetLabel,
    };
  }
  let abbr = offsetLabel;
  try {
    const shortPart = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'short',
    })
      .formatToParts(date)
      .find((p) => p.type === 'timeZoneName')?.value;
    if (shortPart && shortPart.length <= 6) abbr = shortPart.replace(/^GMT/, 'UTC');
  } catch {
    abbr = offsetLabel;
  }
  const cityRaw = timeZone.split('/').pop() || timeZone;
  return { abbr, city: cityRaw.replace(/_/g, ' '), offsetLabel };
}

function getTimeParts(date: Date, timeZone: string, timeFormat: '12h' | '24h'): TimeParts {
  const numParts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const nmap: Record<string, string> = {};
  for (const p of numParts) {
    if (p.type !== 'literal') nmap[p.type] = p.value;
  }
  const year = Number(nmap.year);
  const month = Number(nmap.month);
  const day = Number(nmap.day);
  const rawHour24 = Number(nmap.hour);
  const hour24 = rawHour24 === 24 ? 0 : rawHour24;
  const minute = (nmap.minute || '00').padStart(2, '0');
  const second = (nmap.second || '00').padStart(2, '0');

  const isPm = hour24 >= 12;
  const h12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const hourDisplay =
    timeFormat === '24h' ? String(hour24).padStart(2, '0') : String(h12).padStart(2, '0');
  const dayPeriod = isPm ? 'PM' : 'AM';

  const idLong = new Intl.DateTimeFormat('id-ID', {
    timeZone,
    weekday: 'long',
    month: 'long',
  }).formatToParts(date);
  const idShort = new Intl.DateTimeFormat('id-ID', {
    timeZone,
    weekday: 'short',
    month: 'short',
  }).formatToParts(date);

  const weekdayLong = idLong.find((p) => p.type === 'weekday')?.value || '';
  const monthLong = idLong.find((p) => p.type === 'month')?.value || '';
  const weekdayShort = (idShort.find((p) => p.type === 'weekday')?.value || '').replace(/\.$/, '');
  const monthShort = (idShort.find((p) => p.type === 'month')?.value || '').replace(/\.$/, '');
  const wdLower = weekdayLong.toLowerCase();
  const isWeekend = wdLower.includes('sabtu') || wdLower.includes('minggu');

  return {
    year,
    month,
    day,
    hour24,
    hourDisplay,
    minute,
    second,
    dayPeriod,
    weekdayLong,
    weekdayShort,
    monthLong,
    monthShort,
    isWeekend,
  };
}

function getHijriDate(date: Date, timeZone: string): string | null {
  try {
    const out = new Intl.DateTimeFormat('id-ID-u-ca-islamic', {
      timeZone,
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
    return out || null;
  } catch {
    return null;
  }
}

function getDayOfYear(year: number, month: number, day: number): { dayNum: number; totalDays: number } {
  const start = Date.UTC(year, 0, 1);
  const current = Date.UTC(year, month - 1, day);
  const nextYear = Date.UTC(year + 1, 0, 1);
  const dayNum = Math.floor((current - start) / 86400000) + 1;
  const totalDays = Math.round((nextYear - start) / 86400000);
  return { dayNum, totalDays };
}

function getIsoWeek(year: number, month: number, day: number): number {
  const target = new Date(Date.UTC(year, month - 1, day));
  const dayNr = (target.getUTCDay() + 6) % 7;
  target.setUTCDate(target.getUTCDate() - dayNr + 3);
  const firstThursday = new Date(Date.UTC(target.getUTCFullYear(), 0, 4));
  const firstDayNr = (firstThursday.getUTCDay() + 6) % 7;
  firstThursday.setUTCDate(firstThursday.getUTCDate() - firstDayNr + 3);
  return 1 + Math.round((target.getTime() - firstThursday.getTime()) / (7 * 86400000));
}

function getPhaseMeta(hour24: number, isWeekend: boolean): PhaseMeta {
  if (hour24 >= 0 && hour24 <= 3) {
    return {
      greeting: 'Selamat malam',
      badge: 'DINI HARI',
      tip: 'Sudah larut—istirahat dulu agar besok tetap segar.',
      icon: 'moon',
      glowA: 'rgba(99, 102, 241, 0.16)',
      glowB: 'rgba(139, 92, 246, 0.14)',
    };
  }
  if (hour24 <= 5) {
    return {
      greeting: 'Selamat pagi',
      badge: 'SUBUH',
      tip: 'Suasana tenang untuk menyusun prioritas hari ini.',
      icon: 'sunrise',
      glowA: 'rgba(129, 140, 248, 0.18)',
      glowB: 'rgba(96, 165, 250, 0.16)',
    };
  }
  if (hour24 <= 10) {
    return {
      greeting: 'Selamat pagi',
      badge: 'PAGI',
      tip: isWeekend
        ? 'Akhir pekan cerah! Luangkan waktu santai & rapi.'
        : 'Awali pagi dengan 1 tugas paling penting dulu.',
      icon: 'sunrise',
      glowA: 'rgba(56, 189, 248, 0.18)',
      glowB: 'rgba(167, 139, 250, 0.14)',
    };
  }
  if (hour24 <= 14) {
    return {
      greeting: 'Selamat siang',
      badge: 'SIANG',
      tip: 'Jaga energi—sempatkan istirahat & minum air.',
      icon: 'sun',
      glowA: 'rgba(14, 165, 233, 0.18)',
      glowB: 'rgba(99, 102, 241, 0.12)',
    };
  }
  if (hour24 <= 17) {
    return {
      greeting: 'Selamat sore',
      badge: 'SORE',
      tip: isWeekend
        ? 'Sore santai, pas buat review rencana minggu depan.'
        : 'Waktunya cicil tugas ringan sebelum malam tiba.',
      icon: 'sunset',
      glowA: 'rgba(251, 191, 36, 0.18)',
      glowB: 'rgba(129, 140, 248, 0.14)',
    };
  }
  if (hour24 === 18) {
    return {
      greeting: 'Selamat malam',
      badge: 'SENJA',
      tip: 'Transisi sore ke malam—evaluasi progres hari ini.',
      icon: 'sunset',
      glowA: 'rgba(244, 114, 182, 0.16)',
      glowB: 'rgba(129, 140, 248, 0.16)',
    };
  }
  if (hour24 <= 21) {
    return {
      greeting: 'Selamat malam',
      badge: 'MALAM',
      tip: 'Malam nyaman untuk merapikan catatan & fokus ringan.',
      icon: 'moon',
      glowA: 'rgba(99, 102, 241, 0.16)',
      glowB: 'rgba(56, 189, 248, 0.13)',
    };
  }
  return {
    greeting: 'Selamat malam',
    badge: 'MALAM',
    tip: 'Cek daftar esok sebentar, lalu siap-siap istirahat.',
    icon: 'moon',
    glowA: 'rgba(79, 70, 229, 0.17)',
    glowB: 'rgba(147, 197, 253, 0.14)',
  };
}

const SmoothDigit: React.FC<{
  value: string;
  reduced: boolean;
  widthEm?: string;
  className?: string;
}> = ({ value, reduced, widthEm = '0.62em', className = '' }) => {
  if (reduced) {
    return (
      <span
        className={`inline-block text-center tabular-nums ${className}`}
        style={{ width: widthEm }}
      >
        {value}
      </span>
    );
  }
  return (
    <span
      className={`relative inline-flex justify-center overflow-hidden tabular-nums align-baseline ${className}`}
      style={{
        width: widthEm,
        height: '1.16em',
        lineHeight: '1.16em',
        WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)',
        maskImage: 'linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)',
      }}
    >
      <AnimatePresence initial={false}>
        <motion.span
          key={value}
          initial={{ y: '72%', opacity: 0, scale: 0.9 }}
          animate={{ y: '0%', opacity: 1, scale: 1 }}
          exit={{ y: '-72%', opacity: 0, scale: 0.9 }}
          transition={{
            type: 'spring',
            stiffness: 225,
            damping: 26,
            mass: 0.82,
          }}
          className="absolute inset-0 flex items-center justify-center will-change-transform"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};

export const GreetingClockHeader: React.FC<GreetingClockHeaderProps> = ({
  userName,
  onCustomize,
  customizeSlot,
}) => {
  const settings = useDataStore((s) => s.settings);
  const updateSettings = useDataStore((s) => s.updateSettings);
  const festive = useFestiveStore();
  const activeEventLabel = festive.resolved.activeEvent?.name ?? null;

  const [tzPref, setTzPref] = useState<string>(() => readStoredString(TZ_PREF_KEY));
  const [localTzFallback, setLocalTzFallback] = useState<string>(() => readStoredString(TZ_FALLBACK_KEY));
  const [localTfFallback, setLocalTfFallback] = useState<string>(() => readStoredString(TF_FALLBACK_KEY));
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [showDetail, setShowDetail] = useState<boolean>(false);
  const [tzOpen, setTzOpen] = useState<boolean>(false);
  const [systemReduced, setSystemReduced] = useState<boolean>(false);

  const popoverRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const progressOrbRef = useRef<HTMLDivElement | null>(null);
  const lastSecRef = useRef<number>(Math.floor(Date.now() / 1000));

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setSystemReduced(mq.matches);
    sync();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', sync);
      return () => mq.removeEventListener('change', sync);
    }
    mq.addListener(sync);
    return () => mq.removeListener(sync);
  }, []);

  const reducedMotion = Boolean(
    settings?.motionEnabled === false ||
      settings?.reducedMotion === true ||
      (settings?.respectSystemMotion !== false && systemReduced),
  );

  // Sinkron zona waktu & format jam dengan Pengaturan (tetap tahan refresh)
  const effectiveTimeZone = useMemo(() => {
    if (tzPref === 'auto') return getBrowserTimeZone();
    if (isValidTimeZone(settings?.timezone)) return settings.timezone;
    if (isValidTimeZone(localTzFallback)) return localTzFallback;
    return getBrowserTimeZone();
  }, [tzPref, settings?.timezone, localTzFallback]);

  const timeFormat: '12h' | '24h' =
    localTfFallback === '12h' || settings?.timeFormat === '12h'
      ? localTfFallback === '24h'
        ? '24h'
        : settings?.timeFormat === '12h'
          ? '12h'
          : '12h'
      : '24h';

  // Saat Pengaturan berubah dari halaman Settings, sinkronkan fallback lokal
  useEffect(() => {
    if (isValidTimeZone(settings?.timezone) && tzPref !== 'auto') {
      writeStoredString(TZ_FALLBACK_KEY, settings.timezone);
      setLocalTzFallback(settings.timezone);
    }
  }, [settings?.timezone, tzPref]);

  useEffect(() => {
    if (settings?.timeFormat === '12h' || settings?.timeFormat === '24h') {
      writeStoredString(TF_FALLBACK_KEY, settings.timeFormat);
      setLocalTfFallback(settings.timeFormat);
    }
  }, [settings?.timeFormat]);

  // Detak realtime + animasi progress detik kontinu 60fps tanpa re-render React
  useEffect(() => {
    let rafId = 0;
    let intervalId = 0;

    const paintBar = (ms: number) => {
      const d = new Date(ms);
      const frac = (d.getSeconds() + (ms % 1000) / 1000) / 60;
      const bar = progressBarRef.current;
      const orb = progressOrbRef.current;
      const edgeFade = frac > 0.985 ? (1 - frac) / 0.015 : frac < 0.015 ? frac / 0.015 : 1;
      if (bar) {
        bar.style.transform = `scaleX(${frac.toFixed(4)})`;
        bar.style.opacity = String(0.65 + 0.35 * Math.min(1, Math.max(0, edgeFade)));
      }
      if (orb) {
        orb.style.left = `${(frac * 100).toFixed(2)}%`;
        orb.style.opacity = String(Math.min(1, Math.max(0, edgeFade)));
      }
    };

    const tick = () => {
      const current = Date.now();
      const sec = Math.floor(current / 1000);
      if (sec !== lastSecRef.current) {
        lastSecRef.current = sec;
        setNowMs(current);
      }
      paintBar(current);
      rafId = window.requestAnimationFrame(tick);
    };

    const start = () => {
      paintBar(Date.now());
      if (reducedMotion) {
        intervalId = window.setInterval(() => {
          const current = Date.now();
          lastSecRef.current = Math.floor(current / 1000);
          setNowMs(current);
          paintBar(current);
        }, 1000);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stop = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (intervalId) window.clearInterval(intervalId);
      rafId = 0;
      intervalId = 0;
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        const current = Date.now();
        lastSecRef.current = Math.floor(current / 1000);
        setNowMs(current);
        stop();
        start();
      } else {
        stop();
      }
    };

    start();
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [reducedMotion]);

  // Tutup popover zona waktu saat klik luar / Escape
  useEffect(() => {
    if (!tzOpen) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setTzOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTzOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [tzOpen]);

  const nowDate = useMemo(() => new Date(nowMs), [nowMs]);
  const parts = useMemo(
    () => getTimeParts(nowDate, effectiveTimeZone, timeFormat),
    [nowDate, effectiveTimeZone, timeFormat],
  );
  const zoneMeta = useMemo(
    () => resolveZoneMeta(effectiveTimeZone, nowDate),
    [effectiveTimeZone, parts.year, parts.month, parts.day],
  );
  const phase = useMemo(
    () => getPhaseMeta(parts.hour24, parts.isWeekend),
    [parts.hour24, parts.isWeekend],
  );
  const hijriDate = useMemo(
    () => getHijriDate(nowDate, effectiveTimeZone),
    [effectiveTimeZone, parts.year, parts.month, parts.day],
  );
  const { dayNum, totalDays } = useMemo(
    () => getDayOfYear(parts.year, parts.month, parts.day),
    [parts.year, parts.month, parts.day],
  );
  const isoWeek = useMemo(
    () => getIsoWeek(parts.year, parts.month, parts.day),
    [parts.year, parts.month, parts.day],
  );

  
  const tasksList = useDataStore((s) => s.tasks);
  const taskSummary = useMemo(() => {
    const active = tasksList.filter((t) => t.status !== 'done');
    const completedCount = tasksList.length - active.length;
    const todayIso = [parts.year, String(parts.month).padStart(2, '0'), String(parts.day).padStart(2, '0')].join('-');
    const dueToday = active.filter((t) => Boolean(t.deadline) && String(t.deadline).slice(0, 10) === todayIso).length;
    const overdue = active.filter((t) => Boolean(t.deadline) && String(t.deadline).slice(0, 10) < todayIso).length;
    return { active: active.length, completed: completedCount, dueToday, overdue };
  }, [tasksList, parts.year, parts.month, parts.day]);
  

  const dayProgressPct = Math.min(
    100,
    Math.max(
      0,
      Math.round(((parts.hour24 * 60 + Number(parts.minute)) / 1440) * 100),
    ),
  );

  const safeName = (userName || '').trim() || 'Teman';
  const hDigits = parts.hourDisplay.padStart(2, '0');
  const mDigits = parts.minute.padStart(2, '0');
  const sDigits = parts.second.padStart(2, '0');

  const handleSelectZone = (value: string) => {
    if (value === 'auto') {
      writeStoredString(TZ_PREF_KEY, 'auto');
      setTzPref('auto');
      const autoTz = getBrowserTimeZone();
      writeStoredString(TZ_FALLBACK_KEY, autoTz);
      setLocalTzFallback(autoTz);
      void updateSettings?.({ timezone: autoTz });
    } else {
      writeStoredString(TZ_PREF_KEY, '');
      setTzPref('');
      writeStoredString(TZ_FALLBACK_KEY, value);
      setLocalTzFallback(value);
      void updateSettings?.({ timezone: value });
    }
    setTzOpen(false);
  };

  const handleToggleTimeFormat = () => {
    const next: '12h' | '24h' = timeFormat === '24h' ? '12h' : '24h';
    writeStoredString(TF_FALLBACK_KEY, next);
    setLocalTfFallback(next);
    void updateSettings?.({ timeFormat: next });
  };

  const PhaseIcon =
    phase.icon === 'sunrise'
      ? Sunrise
      : phase.icon === 'sun'
        ? Sun
        : phase.icon === 'sunset'
          ? Sunset
          : Moon;

  return (
    <section
      aria-label="Ucapan dan Jam Realtime"
      className="relative z-30 rounded-[22px] border border-white/80 bg-white/70 p-2.5 shadow-[0_8px_28px_-14px_rgba(var(--tg-accent-rgb, 61, 90, 153), 0.24)] backdrop-blur-md sm:p-4"
    >
      {/* Latar ambient lembut yang tidak memotong popover */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[22px]">
        <div
          className="absolute -left-10 -top-12 h-32 w-32 rounded-full blur-2xl"
          style={{ background: 'var(--tg-accent-glow-a, ' + phase.glowA + ')' }}
        />
        <div
          className="absolute -bottom-12 -right-8 h-32 w-32 rounded-full blur-2xl"
          style={{ background: 'var(--tg-accent-glow-b, ' + phase.glowB + ')' }}
        />
      </div>

      {/* Baris Utama: Ucapan (kiri) + Jam Hidup Smooth (kanan) */}
      <div className="relative flex items-center justify-between gap-2.5 sm:gap-4">
        {/* Kiri: Ucapan lengkap & ringkas */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] font-semibold text-slate-500 sm:text-[11px]">
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <CalendarDays className="h-3 w-3 shrink-0 text-[var(--color-primary,#5B8FE0)]" />
              <span className="sm:hidden">
                {parts.weekdayShort}, {parts.day} {parts.monthShort} {parts.year}
              </span>
              <span className="hidden sm:inline">
                {parts.weekdayLong}, {parts.day} {parts.monthLong} {parts.year}
              </span>
            </span>
            {hijriDate && (
              <span className="hidden truncate text-slate-400 md:inline">· {hijriDate}</span>
            )}
          </div>

          <h1 className="font-display mt-0.5 flex items-center gap-1 text-[16.5px] font-extrabold leading-tight tracking-tight text-slate-800 sm:text-xl md:text-2xl">
            <motion.span
              animate={reducedMotion ? undefined : { rotate: [0, -6, 6, 0] }}
              transition={
                reducedMotion
                  ? undefined
                  : { duration: 6, repeat: Infinity, ease: 'easeInOut' }
              }
              className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/90 text-[var(--color-primary,#5B8FE0)] shadow-sm sm:h-6 sm:w-6"
            >
              <PhaseIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            </motion.span>
            <span className="truncate">
              {phase.greeting}, {safeName}!
            </span>
          </h1>

          <p className="mt-0.5 truncate text-[10.5px] leading-snug text-slate-600 sm:text-xs">
            {phase.tip}
          </p>

          {/* Baris aksi & info mikro hemat ruang */}
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {activeEventLabel && (
              <span className="inline-flex max-w-[130px] items-center gap-1 truncate rounded-full bg-white/85 px-2 py-0.5 text-[9.5px] font-bold text-[var(--tg-accent-strong,#4A78D4)] ring-1 ring-[var(--tg-accent-border,#CADBFB)] sm:max-w-[200px] sm:text-[10.5px]">
                <Sparkles className="h-2.5 w-2.5 shrink-0" />
                <span className="truncate">{activeEventLabel}</span>
              </span>
            )}

            {onCustomize ? (
              <button
                type="button"
                onClick={onCustomize}
                aria-label="Atur Dashboard"
                title="Atur Dashboard"
                className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[9.5px] font-bold text-slate-700 ring-1 ring-slate-200/80 transition hover:bg-white hover:text-slate-900 active:scale-95 sm:px-2.5 sm:py-1 sm:text-[11px]"
              >
                <SlidersHorizontal className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" />
                <span className="sm:hidden">Atur</span>
                <span className="hidden sm:inline">Atur Dashboard</span>
              </button>
            ) : (
              customizeSlot
            )}

            <button
              type="button"
              onClick={() => setShowDetail((v) => !v)}
              aria-expanded={showDetail}
              className="inline-flex items-center gap-0.5 rounded-full bg-slate-100/80 px-2 py-0.5 text-[9.5px] font-bold text-slate-600 ring-1 ring-slate-200/60 transition hover:bg-white hover:text-slate-800 active:scale-95 sm:py-1 sm:text-[11px]"
            >
              <span>Detail</span>
              <motion.span
                animate={{ rotate: showDetail ? 180 : 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex"
              >
                <ChevronDown className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
              </motion.span>
            </button>
          </div>
        </div>

        {/* Kanan: Jam Hidup Smooth Realtime (WIB / WITA / WIT) */}
        <div ref={popoverRef} className="relative w-[112px] shrink-0 sm:w-[148px]">
          <div className="relative rounded-2xl border border-white/90 bg-gradient-to-br from-white/92 via-white/80 to-[var(--tg-accent-softer,#F5F8FE)] px-2 py-2 shadow-[0_6px_18px_-10px_rgba(var(--tg-accent-rgb, 61, 90, 153), 0.28)] sm:px-3 sm:py-2.5">
            {/* Baris atas: indikator live + fase + tombol pilih zona waktu */}
            <div className="flex items-center justify-between gap-1">
              <span className="inline-flex items-center gap-1 text-[8.5px] font-extrabold tracking-wider text-slate-400 sm:text-[9.5px]">
                <motion.span
                  animate={
                    reducedMotion
                      ? undefined
                      : { scale: [1, 1.35, 1], opacity: [0.65, 1, 0.65] }
                  }
                  transition={
                    reducedMotion
                      ? undefined
                      : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                  }
                  className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.7)]"
                />
                <span className="truncate">{phase.badge}</span>
              </span>
              <button
                type="button"
                onClick={() => setTzOpen((v) => !v)}
                aria-label="Pilih zona waktu"
                aria-expanded={tzOpen}
                className="rounded-md bg-[var(--tg-accent-soft,#EAF1FD)] px-1.5 py-0.5 text-[8.5px] font-extrabold leading-none text-[var(--color-primary,#4A78D4)] ring-1 ring-[var(--tg-accent-border,#CADBFB)] transition hover:bg-[var(--tg-accent-border,#CADBFB)] active:scale-95 sm:text-[9.5px]"
              >
                {zoneMeta.abbr}
              </button>
            </div>

            {/* Baris tengah: digit jam, menit, detik dengan transisi spring smooth */}
            <div className="font-display mt-1 flex items-baseline justify-center text-slate-800">
              <span className="inline-flex items-center text-[19px] font-extrabold leading-none tracking-tight sm:text-[26px]">
                <SmoothDigit value={hDigits[0]} reduced={reducedMotion} />
                <SmoothDigit value={hDigits[1]} reduced={reducedMotion} />
                <motion.span
                  animate={reducedMotion ? undefined : { opacity: [1, 0.28, 1] }}
                  transition={
                    reducedMotion
                      ? undefined
                      : { duration: 2, repeat: Infinity, ease: 'easeInOut' }
                  }
                  className="mx-[0.5px] -translate-y-[0.06em] inline-block text-[var(--color-primary,#5B8FE0)]"
                >
                  :
                </motion.span>
                <SmoothDigit value={mDigits[0]} reduced={reducedMotion} />
                <SmoothDigit value={mDigits[1]} reduced={reducedMotion} />
              </span>
              <span className="ml-0.5 inline-flex items-center text-[10.5px] font-bold leading-none text-slate-500 sm:ml-1 sm:text-[13px]">
                <SmoothDigit value={sDigits[0]} reduced={reducedMotion} widthEm="0.60em" />
                <SmoothDigit value={sDigits[1]} reduced={reducedMotion} widthEm="0.60em" />
              </span>
            </div>

            {/* Track progres detik kontinu 60fps */}
            <div className="relative mt-1.5 h-[3px] w-full overflow-hidden rounded-full bg-slate-200/70">
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left rounded-full will-change-transform"
                style={{
                  transform: 'scaleX(0)',
                  background:
                    'linear-gradient(90deg, var(--color-primary, #5B8FE0) 0%, var(--tg-accent-2, #8B7CF6) 100%)',
                }}
              />
              <div
                ref={progressOrbRef}
                className="pointer-events-none absolute top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--tg-accent-strong,#5B8FE0)] shadow-[0_0_6px_rgba(var(--tg-accent-rgb, 99, 102, 241), 0.8)]"
                style={{ left: '0%', opacity: 0 }}
              />
            </div>

            {/* Baris bawah: offset & kota (plus AM/PM bila 12h) */}
            <button
              type="button"
              onClick={() => setTzOpen((v) => !v)}
              className="mt-1 flex w-full items-center justify-center gap-1 truncate text-[8.5px] font-semibold text-slate-500 transition hover:text-slate-700 sm:text-[9.5px]"
            >
              {timeFormat === '12h' && (
                <span className="font-extrabold text-[var(--color-primary,#5B8FE0)]">
                  {parts.dayPeriod}
                </span>
              )}
              <span className="truncate">
                {zoneMeta.offsetLabel} · {zoneMeta.city}
              </span>
            </button>
          </div>

          {/* Popover cepat pilih WIB / WITA / WIT / Otomatis & 12h/24h */}
          <AnimatePresence>
            {tzOpen && (
              <motion.div
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.96 }}
                transition={{ duration: reducedMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="absolute right-0 top-[calc(100%+6px)] z-50 w-56 rounded-2xl border border-slate-200/80 bg-white/95 p-2 shadow-xl backdrop-blur-md"
              >
                <div className="mb-1 flex items-center gap-1.5 px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  <Globe2 className="h-3 w-3 text-[var(--color-primary,#5B8FE0)]" />
                  <span>Zona Waktu Jam</span>
                </div>
                <div className="space-y-0.5">
                  {TZ_PRESETS.map((preset) => {
                    const active =
                      preset.value === 'auto'
                        ? tzPref === 'auto'
                        : tzPref !== 'auto' && effectiveTimeZone === preset.value;
                    return (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() => handleSelectZone(preset.value)}
                        className={`flex w-full items-center justify-between rounded-xl px-2 py-1.5 text-left transition ${
                          active
                            ? 'bg-[var(--tg-accent-soft,#EAF1FD)] text-[var(--color-primary,#3B6FD4)] ring-1 ring-[var(--tg-accent-border,#CADBFB)]'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-[11px] font-extrabold leading-tight">
                            {preset.label}
                          </div>
                          <div className="truncate text-[9.5px] text-slate-400">
                            {preset.sub}
                          </div>
                        </div>
                        {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-1.5 border-t border-slate-100 pt-1.5">
                  <button
                    type="button"
                    onClick={handleToggleTimeFormat}
                    className="flex w-full items-center justify-between rounded-xl px-2 py-1.5 text-[11px] font-bold text-slate-700 transition hover:bg-slate-50"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[var(--color-primary,#5B8FE0)]" />
                      <span>Format Jam</span>
                    </span>
                    <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-extrabold text-slate-600">
                      {timeFormat === '24h' ? '24 Jam' : '12 Jam'}
                    </span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Laci Detail (default tertutup agar tetap ringkas) */}
      <AnimatePresence initial={false}>
        {showDetail && (
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative overflow-hidden"
          >
            <div className="mt-2.5 space-y-2 border-t border-slate-200/70 pt-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {hijriDate && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--tg-accent-soft,#EAF1FD)] px-2 py-0.5 text-[10px] font-semibold text-[var(--tg-accent-strong,#4A78D4)] ring-1 ring-[var(--tg-accent-border,#CADBFB)]">
                    {hijriDate}
                  </span>
                )}
                <span className="inline-flex items-center rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200/70">
                  Hari {dayNum}/{totalDays} · Minggu ke-{isoWeek}
                </span>
                <span className="inline-flex items-center rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200/70">
                  {parts.isWeekend ? 'Akhir pekan' : 'Hari efektif'}
                </span>
                
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--tg-accent-soft,#EAF1FD)] px-2 py-0.5 text-[10px] font-semibold text-[var(--tg-accent-strong,#4A78D4)] ring-1 ring-[var(--tg-accent-border,#CADBFB)]">
                    {taskSummary.active} tugas aktif
                    {taskSummary.dueToday > 0 ? ` · ${taskSummary.dueToday} hari ini` : ''}
                    {taskSummary.overdue > 0 ? ` · ${taskSummary.overdue} lewat` : ''}
                  </span>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-[10px] font-semibold text-slate-500">
                  <span>Progres hari ini ({zoneMeta.abbr})</span>
                  <span className="tabular-nums font-bold text-slate-700">
                    {dayProgressPct}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70">
                  <motion.div
                    initial={reducedMotion ? false : { width: 0 }}
                    animate={{ width: `${dayProgressPct}%` }}
                    transition={{ duration: reducedMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full"
                    style={{
                      background:
                        'linear-gradient(90deg, var(--color-primary, #5B8FE0) 0%, var(--tg-accent-2, #8B7CF6) 100%)',
                    }}
                  />
                </div>
              </div>

              <p className="text-[10.5px] font-medium text-slate-500">
                Urus Tugas, Atur Waktu, Raih Prestasi! · Zona aktif: {effectiveTimeZone} ({zoneMeta.offsetLabel})
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
