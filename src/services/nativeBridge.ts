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
}

interface TugasinWidgetBridgePlugin {
  syncSnapshot(options: { json: string }): Promise<{ ok: boolean }>;
  clearData(): Promise<{ ok: boolean }>;
}

const WidgetBridge = registerPlugin<TugasinWidgetBridgePlugin>('TugasinWidgetBridge');

export function isAndroidNative(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export async function pushWidgetSnapshot(snapshot: WidgetSnapshotPayload): Promise<void> {
  if (!isAndroidNative()) return;
  try {
    await WidgetBridge.syncSnapshot({ json: JSON.stringify(snapshot) });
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
