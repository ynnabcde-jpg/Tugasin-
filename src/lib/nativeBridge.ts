import { Capacitor, registerPlugin } from '@capacitor/core';
import type { WidgetSnapshotPayload } from '@/types';

interface TugasinWidgetPluginContract {
  updateSnapshot(options: { payloadJson: string }): Promise<{ updated: boolean }>;
  getPendingToggles(): Promise<{ taskIds: string[] }>;
  clearPendingToggles(): Promise<{ cleared: boolean }>;
}

const TugasinWidget = registerPlugin<TugasinWidgetPluginContract>('TugasinWidget');

const WEB_SNAPSHOT_KEY = 'tugasin_widget_snapshot_v1';

/**
 * Push live snapshot of Today's Tasks, Streak, Level & Focus stats
 * to native Android Jetpack Glance widgets (via SharedPreferences) or localStorage on Web.
 */
export async function syncWidgetSnapshot(payload: WidgetSnapshotPayload): Promise<boolean> {
  const payloadJson = JSON.stringify(payload);
  try {
    localStorage.setItem(WEB_SNAPSHOT_KEY, payloadJson);
  } catch {
    // ignore storage quota errors
  }

  if (Capacitor.isNativePlatform()) {
    try {
      const res = await TugasinWidget.updateSnapshot({ payloadJson });
      return Boolean(res?.updated);
    } catch (err) {
      console.warn('[TUGASIN!] Gagal sinkron widget Android:', err);
      return false;
    }
  }
  return true;
}

/**
 * Pull any tasks checked off directly from the Android Home Screen Glance widget.
 */
export async function consumePendingWidgetToggles(): Promise<string[]> {
  if (!Capacitor.isNativePlatform()) return [];
  try {
    const res = await TugasinWidget.getPendingToggles();
    if (res?.taskIds?.length) {
      await TugasinWidget.clearPendingToggles();
      return res.taskIds;
    }
  } catch {
    // native plugin unavailable
  }
  return [];
}

export function getCachedWidgetSnapshot(): WidgetSnapshotPayload | null {
  try {
    const raw = localStorage.getItem(WEB_SNAPSHOT_KEY);
    return raw ? (JSON.parse(raw) as WidgetSnapshotPayload) : null;
  } catch {
    return null;
  }
}
