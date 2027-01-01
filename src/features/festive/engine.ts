import { DEFAULT_CALENDAR_EVENTS } from './calendarData';
import { getFestiveThemeDef, isFestiveThemeId } from './themeRegistry';
import type {
  CalendarOverridePack,
  FestiveBadgeProgress,
  FestiveEventDefinition,
  FestiveModeSelection,
  FestiveResolvedState,
  FestiveSettings,
  FestiveThemeId,
  FestiveThemePalette,
  MotionIntensity,
  RamadanAmbience,
  ResolvedFestiveEvent,
} from './types';

export const FESTIVE_SETTINGS_KEY = 'tugasin_festive_settings_v1';
export const FESTIVE_CALENDAR_OVERRIDE_KEY = 'tugasin_festive_calendar_override_v1';
export const FESTIVE_BADGES_KEY = 'tugasin_festive_badges_v1';
export const FESTIVE_LAST_THEME_KEY = 'tugasin_festive_last_theme_v1';

export const DEFAULT_FESTIVE_SETTINGS: FestiveSettings = {
  mode: 'auto',
  autoEnabled: true,
  enableAnimations: true,
  showDecorations: true,
  reducedMotion: false,
  followDeviceAccessibility: true,
  motionIntensity: 'normal',
  showBanner: true,
  showDashboardOrnaments: true,
  showHeaderOrnament: true,
  showEmptyStateOrnaments: true,
  showNotifications: true,
  ramadanAmbience: 'auto',
  globalLeadDaysOffset: 0,
  globalTrailDaysOffset: 0,
  accentOverride: null,
  dismissedBannerKey: null,
  lastNotifiedEventKey: null,
  eventOverrides: {},
};

export const DEFAULT_BADGE_PROGRESS: FestiveBadgeProgress = {
  unlockedIds: [],
  unlockedAt: {},
  celebratedEvents: [],
};

export function migrateLegacyThemeMode(raw: unknown): FestiveModeSelection {
  if (typeof raw !== 'string') return 'auto';
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'default' || normalized === 'system' || normalized === 'light' || normalized === 'dark') {
    return 'default';
  }
  if (normalized === 'auto') return 'auto';
  if (isFestiveThemeId(normalized)) return normalized;
  return 'default';
}

export function loadFestiveSettings(): FestiveSettings {
  try {
    const raw = localStorage.getItem(FESTIVE_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_FESTIVE_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<FestiveSettings>;
    return {
      ...DEFAULT_FESTIVE_SETTINGS,
      ...parsed,
      mode: parsed.mode === 'auto' ? 'auto' : migrateLegacyThemeMode(parsed.mode),
      eventOverrides: parsed.eventOverrides && typeof parsed.eventOverrides === 'object'
        ? parsed.eventOverrides
        : {},
    };
  } catch {
    return { ...DEFAULT_FESTIVE_SETTINGS };
  }
}

export function saveFestiveSettings(settings: FestiveSettings): void {
  try {
    localStorage.setItem(FESTIVE_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Abaikan jika kuota storage penuh
  }
}

export function loadCalendarOverridePack(): CalendarOverridePack | null {
  try {
    const raw = localStorage.getItem(FESTIVE_CALENDAR_OVERRIDE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CalendarOverridePack;
    if (!parsed || typeof parsed !== 'object' || typeof parsed.events !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveCalendarOverridePack(pack: CalendarOverridePack | null): void {
  try {
    if (!pack) {
      localStorage.removeItem(FESTIVE_CALENDAR_OVERRIDE_KEY);
    } else {
      localStorage.setItem(FESTIVE_CALENDAR_OVERRIDE_KEY, JSON.stringify(pack));
    }
  } catch {
    // Abaikan
  }
}

export function loadBadgeProgress(): FestiveBadgeProgress {
  try {
    const raw = localStorage.getItem(FESTIVE_BADGES_KEY);
    if (!raw) return { ...DEFAULT_BADGE_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<FestiveBadgeProgress>;
    return {
      unlockedIds: Array.isArray(parsed.unlockedIds) ? parsed.unlockedIds : [],
      unlockedAt: parsed.unlockedAt && typeof parsed.unlockedAt === 'object' ? parsed.unlockedAt : {},
      celebratedEvents: Array.isArray(parsed.celebratedEvents) ? parsed.celebratedEvents : [],
    };
  } catch {
    return { ...DEFAULT_BADGE_PROGRESS };
  }
}

export function saveBadgeProgress(progress: FestiveBadgeProgress): void {
  try {
    localStorage.setItem(FESTIVE_BADGES_KEY, JSON.stringify(progress));
  } catch {
    // Abaikan
  }
}

export function getJakartaNowParts(date: Date = new Date()): {
  isoDate: string;
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
} {
  try {
    const fmt = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const parts = fmt.formatToParts(date);
    const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? '0');
    const year = get('year');
    const month = get('month');
    const day = get('day');
    const rawHour = get('hour');
    const hour = rawHour === 24 ? 0 : rawHour;
    const minute = get('minute');
    const pad = (n: number) => String(n).padStart(2, '0');
    return { isoDate: `${year}-${pad(month)}-${pad(day)}`, year, month, day, hour, minute };
  } catch {
    // Fallback UTC+7 (WIB)
    const wib = new Date(date.getTime() + 7 * 60 * 60 * 1000);
    const year = wib.getUTCFullYear();
    const month = wib.getUTCMonth() + 1;
    const day = wib.getUTCDate();
    const pad = (n: number) => String(n).padStart(2, '0');
    return {
      isoDate: `${year}-${pad(month)}-${pad(day)}`,
      year,
      month,
      day,
      hour: wib.getUTCHours(),
      minute: wib.getUTCMinutes(),
    };
  }
}

function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1));
}

function formatUtcIso(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

export function addDaysIso(iso: string, days: number): string {
  const d = parseIsoDate(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return formatUtcIso(d);
}

export function diffDaysIso(fromIso: string, toIso: string): number {
  const ms = parseIsoDate(toIso).getTime() - parseIsoDate(fromIso).getTime();
  return Math.round(ms / 86400000);
}

function nthWeekdayIso(year: number, month: number, weekday: number, nth: number): string {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const offset = (weekday - first.getUTCDay() + 7) % 7;
  const day = 1 + offset + 7 * (nth - 1);
  return formatUtcIso(new Date(Date.UTC(year, month - 1, day)));
}

function blackFridayIso(year: number): string {
  const thanksgiving = nthWeekdayIso(year, 11, 4, 4); // Kamis ke-4 November
  return addDaysIso(thanksgiving, 1);
}

// Konversi tabular Hijriah (fallback untuk tahun di luar tabel 2026-2030)
function islamicToJd(hy: number, hm: number, hd: number): number {
  return hd + Math.floor(29.5 * (hm - 1) + 0.5) + (hy - 1) * 354 + Math.floor((3 + 11 * hy) / 30) + 1948440 - 1;
}

function jdToIso(jd: number): string {
  const z = jd;
  const a = Math.floor((z - 1867216.25) / 36524.25);
  const alpha = z + 1 + a - Math.floor(a / 4);
  const b = alpha + 1524;
  const c = Math.floor((b - 122.1) / 365.25);
  const d = Math.floor(365.25 * c);
  const e = Math.floor((b - d) / 30.6001);
  const day = b - d - Math.floor(30.6001 * e);
  const month = e < 14 ? e - 1 : e - 13;
  const year = month > 2 ? c - 4716 : c - 4715;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${year}-${pad(month)}-${pad(day)}`;
}

function findHijriDateInYear(gregorianYear: number, hm: number, hd: number): string | null {
  const approxHy = Math.floor(((gregorianYear - 622) * 33) / 32);
  for (let hy = approxHy - 1; hy <= approxHy + 2; hy++) {
    const iso = jdToIso(islamicToJd(hy, hm, hd));
    if (iso.startsWith(`${gregorianYear}-`)) return iso;
  }
  return null;
}

export function getAllEventDefinitions(overridePack: CalendarOverridePack | null): FestiveEventDefinition[] {
  const base = [...DEFAULT_CALENDAR_EVENTS];
  if (overridePack?.customEvents && Array.isArray(overridePack.customEvents)) {
    for (const custom of overridePack.customEvents) {
      if (custom && typeof custom.id === 'string' && typeof custom.name === 'string' && isFestiveThemeId(custom.themeId)) {
        if (!base.some((e) => e.id === custom.id)) base.push(custom);
      }
    }
  }
  return base;
}

export function resolveEventsForYear(
  year: number,
  settings: FestiveSettings,
  overridePack: CalendarOverridePack | null
): ResolvedFestiveEvent[] {
  const defs = getAllEventDefinitions(overridePack);
  const results: ResolvedFestiveEvent[] = [];

  for (const def of defs) {
    const packOv = overridePack?.events?.[def.id];
    const userOv = settings.eventOverrides?.[def.id];

    let startDate: string | null = null;
    let endDate: string | null = null;

    if (userOv?.startDate) {
      startDate = userOv.startDate;
      endDate = userOv.endDate || userOv.startDate;
    } else if (packOv?.datesByYear?.[year]?.start) {
      startDate = packOv.datesByYear[year].start;
      endDate = packOv.datesByYear[year].end || startDate;
    } else if (def.rule.type === 'fixed') {
      const pad = (n: number) => String(n).padStart(2, '0');
      startDate = `${year}-${pad(def.rule.month)}-${pad(def.rule.day)}`;
      endDate = def.rule.endMonth && def.rule.endDay
        ? `${year}-${pad(def.rule.endMonth)}-${pad(def.rule.endDay)}`
        : startDate;
    } else if (def.rule.type === 'nth-weekday') {
      startDate = nthWeekdayIso(year, def.rule.month, def.rule.weekday, def.rule.nth);
      endDate = addDaysIso(startDate, (def.rule.durationDays || 1) - 1);
    } else if (def.rule.type === 'black-friday') {
      startDate = blackFridayIso(year);
      endDate = startDate;
    } else if (def.rule.type === 'yearly-map') {
      const mapped = def.rule.dates[year];
      if (mapped) {
        startDate = mapped.start;
        endDate = mapped.end || mapped.start;
      } else if (def.rule.hijriFallback) {
        const found = findHijriDateInYear(year, def.rule.hijriFallback.month, def.rule.hijriFallback.day);
        if (found) {
          startDate = found;
          endDate = addDaysIso(found, (def.rule.hijriFallback.durationDays || 1) - 1);
        }
      }
    }

    if (!startDate || !endDate) continue;

    const baseLead = userOv?.leadDays ?? packOv?.leadDays ?? def.leadDays;
    const baseTrail = userOv?.trailDays ?? packOv?.trailDays ?? def.trailDays;
    const leadDays = Math.max(0, Math.min(14, baseLead + (settings.globalLeadDaysOffset || 0)));
    const trailDays = Math.max(0, Math.min(14, baseTrail + (settings.globalTrailDaysOffset || 0)));
    const enabled = userOv?.enabled ?? packOv?.enabled ?? def.enabledByDefault;
    const priority = userOv?.priority ?? packOv?.priority ?? def.priority;

    const theme = getFestiveThemeDef(def.themeId);
    const dynamicName = def.id === 'hari-kemerdekaan-ri' && year >= 1945
      ? `Hari Kemerdekaan RI ke-${year - 1945}`
      : def.name;

    results.push({
      id: def.id,
      name: dynamicName,
      shortName: def.shortName,
      category: def.category,
      statusHari: def.statusHari,
      themeId: def.themeId,
      priority,
      leadDays,
      trailDays,
      enabled,
      verificationStatus: def.verificationStatus,
      calendarSystem: def.calendarSystem,
      description: def.description,
      greeting: def.greetingOverride || theme.greeting,
      note: packOv?.note || def.note,
      startDate,
      endDate,
      windowStart: addDaysIso(startDate, -leadDays),
      windowEnd: addDaysIso(endDate, trailDays),
      year,
    });
  }

  return results.sort((a, b) => a.startDate.localeCompare(b.startDate) || b.priority - a.priority);
}

export function resolveAmbience(
  themeId: 'default' | FestiveThemeId,
  pref: RamadanAmbience,
  jakartaHour: number
): 'day' | 'dusk' | 'night' {
  if (themeId !== 'ramadan') return 'day';
  if (pref !== 'auto') return pref;
  if (jakartaHour >= 18 || jakartaHour < 5) return 'night';
  if (jakartaHour >= 16 || jakartaHour === 5) return 'dusk';
  return 'day';
}

export function resolveFestiveState(
  settings: FestiveSettings,
  overridePack: CalendarOverridePack | null,
  previewThemeId: 'default' | FestiveThemeId | null,
  now: Date = new Date()
): FestiveResolvedState {
  const { isoDate, year, hour } = getJakartaNowParts(now);

  // Gabungkan tahun sebelumnya, saat ini, dan tahun berikutnya agar event lintas Desember-Januari tetap terdeteksi
  const allEvents = [
    ...resolveEventsForYear(year - 1, settings, overridePack),
    ...resolveEventsForYear(year, settings, overridePack),
    ...resolveEventsForYear(year + 1, settings, overridePack),
  ];

  // Cari event aktif saat ini (prioritas tertinggi menang, bila seri event paling spesifik/pendek menang)
  const matchingActive = allEvents
    .filter((ev) => ev.enabled && isoDate >= ev.windowStart && isoDate <= ev.windowEnd)
    .sort((a, b) => {
      const aExact = isoDate >= a.startDate && isoDate <= a.endDate ? 1 : 0;
      const bExact = isoDate >= b.startDate && isoDate <= b.endDate ? 1 : 0;
      if (aExact !== bExact) return bExact - aExact;
      if (a.priority !== b.priority) return b.priority - a.priority;
      return diffDaysIso(a.startDate, a.endDate) - diffDaysIso(b.startDate, b.endDate);
    });

  const activeEvent = matchingActive[0] ?? null;

  // Hitung event mendatang terdekat
  const upcomingEvents = allEvents
    .filter((ev) => ev.enabled && ev.startDate > isoDate)
    .map((ev) => ({ ...ev, daysUntil: diffDaysIso(isoDate, ev.startDate) }))
    .sort((a, b) => a.daysUntil - b.daysUntil || b.priority - a.priority)
    .slice(0, 12);

  // Hitung info khusus Ramadan (countdown Idulfitri + indikator progres hari puasa)
  let ramadanInfo: FestiveResolvedState['ramadanInfo'] = null;
  const ramadanEvent = allEvents.find((ev) => ev.id === 'ramadan' && isoDate >= ev.startDate && isoDate <= ev.endDate)
    ?? allEvents.find((ev) => ev.id === 'ramadan' && ev.startDate >= isoDate);
  if (ramadanEvent) {
    const eidEvent = allEvents.find((ev) => ev.id === 'idulfitri' && ev.startDate >= ramadanEvent.startDate);
    const totalDays = Math.max(1, diffDaysIso(ramadanEvent.startDate, ramadanEvent.endDate) + 1);
    const isRamadan = isoDate >= ramadanEvent.startDate && isoDate <= ramadanEvent.endDate;
    const dayNumber = isRamadan ? diffDaysIso(ramadanEvent.startDate, isoDate) + 1 : 0;
    const progressPercent = isRamadan ? Math.min(100, Math.max(0, Math.round((dayNumber / totalDays) * 100))) : 0;
    const daysToEid = eidEvent ? Math.max(0, diffDaysIso(isoDate, eidEvent.startDate)) : Math.max(0, diffDaysIso(isoDate, ramadanEvent.endDate));
    ramadanInfo = {
      isRamadan,
      dayNumber,
      totalDays,
      progressPercent,
      daysToEid,
      eidDate: eidEvent?.startDate ?? null,
    };
  }

  let effectiveThemeId: 'default' | FestiveThemeId = 'default';
  let source: FestiveResolvedState['source'] = 'default';

  if (previewThemeId) {
    effectiveThemeId = previewThemeId;
    source = 'preview';
  } else if (settings.mode === 'auto' && settings.autoEnabled) {
    if (activeEvent) {
      effectiveThemeId = activeEvent.themeId;
      source = 'auto';
    } else {
      effectiveThemeId = 'default';
      source = 'default';
    }
  } else if (settings.mode !== 'auto' && settings.mode !== 'default') {
    effectiveThemeId = settings.mode;
    source = 'manual';
  } else {
    effectiveThemeId = 'default';
    source = 'default';
  }

  const def = getFestiveThemeDef(effectiveThemeId);
  const effectiveAmbience = resolveAmbience(effectiveThemeId, settings.ramadanAmbience, hour);
  let basePalette: FestiveThemePalette = def.palette;
  if (effectiveThemeId === 'ramadan') {
    if (effectiveAmbience === 'night' && def.nightPalette) basePalette = def.nightPalette;
    else if (effectiveAmbience === 'dusk' && def.duskPalette) basePalette = def.duskPalette;
  }

  const effectivePalette: FestiveThemePalette = settings.accentOverride && !previewThemeId
    ? {
        ...basePalette,
        accent: settings.accentOverride,
        accentStrong: settings.accentOverride,
        accentSoft: hexToRgba(settings.accentOverride, 0.16),
        glow: hexToRgba(settings.accentOverride, 0.28),
      }
    : basePalette;

  return {
    jakartaToday: isoDate,
    jakartaHour: hour,
    jakartaYear: year,
    effectiveThemeId,
    effectivePalette,
    effectiveAmbience,
    source,
    activeEvent,
    upcomingEvents,
    ramadanInfo,
  };
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(96, 165, 250, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getDevicePrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function computeEffectiveMotion(settings: FestiveSettings): 'full' | 'reduced' | 'off' {
  if (!settings.enableAnimations) return 'off';
  if (settings.reducedMotion) return 'reduced';
  if (settings.followDeviceAccessibility && getDevicePrefersReducedMotion()) return 'reduced';
  return 'full';
}

export function getParticleCount(
  themeId: 'default' | FestiveThemeId,
  intensity: MotionIntensity,
  isMobile: boolean
): number {
  const def = getFestiveThemeDef(themeId);
  const base = isMobile ? def.defaultParticleCount.mobile : def.defaultParticleCount.desktop;
  const mult = intensity === 'low' ? 0.5 : intensity === 'high' ? 1.35 : 1;
  return Math.max(def.calmMode ? 2 : 3, Math.round(base * mult));
}

export function applyFestiveThemeToDom(
  resolved: FestiveResolvedState,
  settings: FestiveSettings
): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const p = resolved.effectivePalette;
  const def = getFestiveThemeDef(resolved.effectiveThemeId);
  const motion = computeEffectiveMotion(settings);

  // Hapus mode gelap legacy agar selalu mengikuti identitas pastel Tugasin!
  root.classList.remove('dark');
  root.setAttribute('data-theme', p.isDarkSurface ? 'dark' : 'light');
  root.setAttribute('data-festive-theme', resolved.effectiveThemeId);
  root.setAttribute('data-festive-ambience', resolved.effectiveAmbience);
  root.setAttribute('data-festive-mode', settings.mode);
  root.setAttribute('data-festive-motion', motion);
  root.setAttribute('data-festive-intensity', settings.motionIntensity);
  root.setAttribute('data-festive-decor', settings.showDecorations ? 'on' : 'off');
  root.setAttribute('data-festive-calm', def.calmMode ? 'true' : 'false');
  root.setAttribute('data-festive-dark-surface', p.isDarkSurface ? 'true' : 'false');

  // Set CSS variables terpusat + bridge ke variabel aksen umum Tugasin!
  const vars: Record<string, string> = {
    '--festive-bg-1': p.bg1,
    '--festive-bg-2': p.bg2,
    '--festive-bg-3': p.bg3,
    '--festive-surface': p.surface,
    '--festive-surface-soft': p.surfaceSoft,
    '--festive-border': p.border,
    '--festive-accent': p.accent,
    '--festive-accent-strong': p.accentStrong,
    '--festive-accent-soft': p.accentSoft,
    '--festive-accent-contrast': p.accentContrast,
    '--festive-secondary': p.secondary,
    '--festive-tertiary': p.tertiary,
    '--festive-text': p.text,
    '--festive-text-muted': p.textMuted,
    '--festive-glow': p.glow,
    // Jembatan kompatibilitas variabel warna aksen aplikasi existing
    '--accent': p.accentStrong,
    '--accent-color': p.accent,
    '--accent-primary': p.accent,
    '--accent-soft': p.accentSoft,
    '--accent-strong': p.accentStrong,
    '--accent-contrast': p.accentContrast,
    '--color-accent': p.accent,
    '--primary': p.accentStrong,
    '--primary-soft': p.accentSoft,
    '--bg-page': p.bg1,
    '--bg-surface': p.surface,
    '--bg-card': p.surface,
    '--text-main': p.text,
    '--text-muted': p.textMuted,
    '--border-soft': p.border,
  };
  for (const [key, val] of Object.entries(vars)) {
    root.style.setProperty(key, val);
  }

  // Update meta theme-color untuk status bar Android & mobile browser
  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.appendChild(meta);
  }
  meta.content = p.themeColorMeta;

  // Cache tema terakhir agar splash pre-boot langsung sinkron tanpa kedip
  try {
    localStorage.setItem(FESTIVE_LAST_THEME_KEY, resolved.effectiveThemeId);
  } catch {
    // Abaikan
  }
}

export function formatDateId(iso: string): string {
  try {
    const d = parseIsoDate(iso);
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(d);
  } catch {
    return iso;
  }
}

export function validateCalendarOverrideJson(rawText: string): {
  ok: boolean;
  pack?: CalendarOverridePack;
  error?: string;
} {
  try {
    const parsed = JSON.parse(rawText) as CalendarOverridePack;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Format JSON harus berupa objek.' };
    }
    if (!parsed.events || typeof parsed.events !== 'object' || Array.isArray(parsed.events)) {
      return { ok: false, error: 'Properti "events" (objek) wajib ada.' };
    }
    const isoRe = /^\d{4}-\d{2}-\d{2}$/;
    for (const [id, entry] of Object.entries(parsed.events)) {
      if (!entry || typeof entry !== 'object') {
        return { ok: false, error: `Entri event "${id}" tidak valid.` };
      }
      if (entry.datesByYear) {
        for (const [yr, range] of Object.entries(entry.datesByYear)) {
          if (!/^\d{4}$/.test(yr) || !range || !isoRe.test(range.start) || (range.end && !isoRe.test(range.end))) {
            return { ok: false, error: `Tanggal tidak valid pada "${id}" tahun ${yr}. Gunakan format YYYY-MM-DD.` };
          }
        }
      }
    }
    return {
      ok: true,
      pack: {
        version: typeof parsed.version === 'string' ? parsed.version : '1.0.0',
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
        source: typeof parsed.source === 'string' ? parsed.source : 'Kustom JSON Pengguna',
        events: parsed.events,
        customEvents: Array.isArray(parsed.customEvents) ? parsed.customEvents : [],
      },
    };
  } catch (err) {
    return {
      ok: false,
      error: `JSON gagal dibaca: ${err instanceof Error ? err.message : 'Sintaks tidak valid'}`,
    };
  }
}

export function formatCalendarPackExport(
  overridePack: CalendarOverridePack | null,
  year: number
): string {
  if (overridePack) return JSON.stringify(overridePack, null, 2);
  const events: CalendarOverridePack['events'] = {};
  for (const def of DEFAULT_CALENDAR_EVENTS) {
    if (def.rule.type === 'yearly-map' && def.rule.dates[year]) {
      events[def.id] = {
        datesByYear: { [year]: def.rule.dates[year] },
        leadDays: def.leadDays,
        trailDays: def.trailDays,
        priority: def.priority,
        enabled: def.enabledByDefault,
        note: def.note,
      };
    }
  }
  const pack: CalendarOverridePack = {
    version: '1.0.0',
    updatedAt: new Date().toISOString(),
    source: 'Ekspor bawaan TUGASIN! — sesuaikan dengan SKB 3 Menteri / Sidang Isbat Kemenag RI',
    events,
    customEvents: [],
  };
  return JSON.stringify(pack, null, 2);
}

export async function fetchCalendarPackFromUrl(url: string): Promise<{
  ok: boolean;
  pack?: CalendarOverridePack;
  error?: string;
}> {
  try {
    const parsedUrl = new URL(url);
    if (!['https:', 'http:'].includes(parsedUrl.protocol)) {
      return { ok: false, error: 'URL harus diawali https:// atau http://' };
    }
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return { ok: false, error: `Gagal mengunduh JSON (HTTP ${res.status})` };
    const text = await res.text();
    return validateCalendarOverrideJson(text);
  } catch (err) {
    return {
      ok: false,
      error: `Gagal mengambil data kalender: ${err instanceof Error ? err.message : 'Koneksi gagal'}`,
    };
  }
}
