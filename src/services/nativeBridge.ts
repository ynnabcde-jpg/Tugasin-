import { Capacitor, registerPlugin } from '@capacitor/core';

export interface WidgetSnapshotPayload {
  updatedAt: string;
  dateKey: string;
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  todayStudyMinutes: number;
  dailyTargetMinutes: number;
  todayXp: number;
  totalTasks: number;
  tasksDueToday: number;
  topTasks: { id: string; title: string; subject: string; priority: string; deadline: string; done: boolean }[];
  upcomingDeadline: { id: string; title: string; deadline: string; priority: string; subject: string } | null;
  todayClasses: { subject: string; startTime: string; endTime: string; room: string; teacher: string }[];
  recentWeekDots: { date: string; status: string }[];
  pomodoroState: 'idle' | 'running' | 'paused' | 'break';
  pomodoroEndTimeMs: number | null;
  pomodoroRemainingSeconds: number;
  theme: 'light' | 'dark' | 'system';
  accentColor: string;
  festiveThemeId?: string;
  festiveThemeName?: string;
  festiveEventName?: string;
  completedTasksCount?: number;
  overdueTasksCount?: number;
  nextDeadlines?: { id: string; title: string; deadline: string; priority: string; subject: string }[];
}

export interface FestiveThemeSyncPayload {
  themeId: string;
  themeName?: string;
  eventName?: string;
  accentColor?: string;
}

interface TugasinWidgetBridgePlugin {
  syncSnapshot(options: { json: string }): Promise<{ ok: boolean }>;
  syncFestiveTheme(options: { themeId: string; themeName: string; eventName: string; accentColor: string }): Promise<{ ok: boolean }>;
  clearData(): Promise<{ ok: boolean }>;
}

const FESTIVE_CACHE_KEY = 'tugasin_last_festive_theme_v1';

const FESTIVE_SHORT_NAMES: Record<string, string> = {
  default: 'Default',
  'new-year': 'Tahun Baru',
  'chinese-new-year': 'Imlek',
  ramadan: 'Ramadan',
  'eid-al-fitr': 'Idulfitri',
  nyepi: 'Nyepi',
  vesak: 'Waisak',
  'independence-day': '17 Agustus',
  halloween: 'Halloween',
  christmas: 'Natal',
  valentine: 'Valentine',
  'teacher-day': 'Hari Guru',
  'kartini-day': 'Hari Kartini',
  'earth-nature': 'Hari Bumi',
  'education-spirit': 'Edukasi',
  'holiday-sparkle': 'Festival',
};

let memoryFestiveTheme: { themeId: string; themeName: string; eventName: string; accentColor: string } = {
  themeId: 'default',
  themeName: 'Default',
  eventName: '',
  accentColor: '',
};

const WidgetBridge = registerPlugin<TugasinWidgetBridgePlugin>('TugasinWidget');

export function isAndroidNative(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export function getCachedFestiveTheme(): { themeId: string; themeName: string; eventName: string; accentColor: string } {
  if (typeof window !== 'undefined' && memoryFestiveTheme.themeId === 'default') {
    try {
      const raw = window.localStorage.getItem(FESTIVE_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<FestiveThemeSyncPayload>;
        if (parsed.themeId) {
          memoryFestiveTheme = {
            themeId: parsed.themeId,
            themeName: parsed.themeName || FESTIVE_SHORT_NAMES[parsed.themeId] || 'Default',
            eventName: parsed.eventName || '',
            accentColor: parsed.accentColor || '',
          };
        }
      }
    } catch {
      // Abaikan kegagalan localStorage
    }
  }
  return memoryFestiveTheme;
}

export async function pushFestiveThemeSnapshot(payload: FestiveThemeSyncPayload): Promise<void> {
  const themeId = payload.themeId || 'default';
  const themeName = payload.themeName || FESTIVE_SHORT_NAMES[themeId] || 'Default';
  const eventName = payload.eventName || '';
  const accentColor = payload.accentColor || '';
  memoryFestiveTheme = { themeId, themeName, eventName, accentColor };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(FESTIVE_CACHE_KEY, JSON.stringify(memoryFestiveTheme));
    } catch {
      // ignore
    }
  }
  if (!isAndroidNative()) return;
  try {
    await WidgetBridge.syncFestiveTheme(memoryFestiveTheme);
  } catch {
    // Jika plugin versi lama belum punya method ini, tetap aman lewat syncSnapshot
  }
}

export async function pushWidgetSnapshot(snapshot: WidgetSnapshotPayload): Promise<void> {
  if (!isAndroidNative()) return;
  const cached = getCachedFestiveTheme();
  const merged: WidgetSnapshotPayload = {
    ...snapshot,
    festiveThemeId: snapshot.festiveThemeId || cached.themeId,
    festiveThemeName: snapshot.festiveThemeName || cached.themeName,
    festiveEventName: snapshot.festiveEventName || cached.eventName,
  };
  try {
    await WidgetBridge.syncSnapshot({ json: JSON.stringify(merged) });
  } catch {
    // Jika plugin belum terpasang di build debug tertentu, abaikan tanpa mengganggu UI web
  }
}

export async function clearNativeWidgetData(): Promise<void> {
  if (!isAndroidNative()) return;
  try {
    await WidgetBridge.clearData();
  } catch {
    // ignore
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('tugasin:festive-theme-changed', (ev: Event) => {
    const detail = (ev as CustomEvent<{
      themeId?: string;
      accent?: string;
      activeEvent?: { name?: string } | null;
    }>).detail;
    if (!detail?.themeId) return;
    void pushFestiveThemeSnapshot({
      themeId: detail.themeId,
      eventName: detail.activeEvent?.name || '',
      accentColor: detail.accent || '',
    });
  });
}
