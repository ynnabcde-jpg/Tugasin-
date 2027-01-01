import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

export type NotificationPermissionState = 'granted' | 'denied' | 'default' | 'unsupported';

const ANDROID_CHANNEL_ID = 'tugasin-reminders';
export const TUGASIN_LOGO_URL = 'https://cdn.phototourl.com/anon/2027-01-01-b8d50ccd-4b83-4a4f-809b-a20361865ebd.png';
const ANDROID_SMALL_ICON = 'ic_stat_tugasin';
const ANDROID_LARGE_ICON = 'ic_tugasin_large';
const ANDROID_ICON_COLOR = '#5B8FE0';
let nativeChannelReady = false;

export function isNativeNotificationAvailable(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('LocalNotifications');
}

export function getNotificationRuntimeInfo(): {
  isNative: boolean;
  nativePluginAvailable: boolean;
  webSupported: boolean;
} {
  const isNative = Capacitor.isNativePlatform();
  const nativePluginAvailable = isNativeNotificationAvailable();
  const webSupported = typeof window !== 'undefined' && 'Notification' in window;
  return { isNative, nativePluginAvailable, webSupported };
}

function mapNativePermission(display: string | undefined): NotificationPermissionState {
  if (display === 'granted') return 'granted';
  if (display === 'denied') return 'denied';
  return 'default';
}

function isPluginMissingError(err: unknown): boolean {
  const msg = String((err as { message?: string } | null)?.message || err || "");
  return /not implemented|UNIMPLEMENTED/i.test(msg);
}

async function ensureNativeChannel(): Promise<void> {
  if (nativeChannelReady || !isNativeNotificationAvailable()) return;
  try {
    await LocalNotifications.createChannel({
      id: ANDROID_CHANNEL_ID,
      name: 'Pengingat Tugasin!',
      description: 'Pengingat deadline tugas, jadwal belajar, dan streak harian',
      importance: 4,
      vibration: true,
    });
    nativeChannelReady = true;
  } catch {
    // Abaikan jika platform tidak memerlukan channel (mis. versi Android lama)
  }
}

export async function checkNotificationPermissionStatus(): Promise<NotificationPermissionState> {
  if (Capacitor.isNativePlatform()) {
    if (!Capacitor.isPluginAvailable('LocalNotifications')) return 'unsupported';
    try {
      const perm = await LocalNotifications.checkPermissions();
      return mapNativePermission(perm.display);
    } catch (err) {
      return isPluginMissingError(err) ? 'unsupported' : 'default';
    }
  }
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<NotificationPermissionState> {
  if (Capacitor.isNativePlatform()) {
    if (!Capacitor.isPluginAvailable('LocalNotifications')) return 'unsupported';
    try {
      let perm = await LocalNotifications.checkPermissions();
      if (perm.display !== 'granted') {
        perm = await LocalNotifications.requestPermissions();
      }
      if (perm.display === 'granted') {
        await ensureNativeChannel();
        return 'granted';
      }
      return mapNativePermission(perm.display);
    } catch (err) {
      return isPluginMissingError(err) ? 'unsupported' : 'denied';
    }
  }
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  try {
    return await Notification.requestPermission();
  } catch {
    return 'denied';
  }
}

export function showBrowserNotification(title: string, body: string): boolean {
  if (Capacitor.isNativePlatform()) {
    if (!Capacitor.isPluginAvailable('LocalNotifications')) return false;
    void (async () => {
      try {
        const perm = await LocalNotifications.checkPermissions();
        if (perm.display !== 'granted') return;
        await ensureNativeChannel();
        await LocalNotifications.schedule({
          notifications: [
            {
              id: Math.max(1, Math.floor(Date.now() % 2147483000)),
              title,
              body,
              channelId: ANDROID_CHANNEL_ID,
              smallIcon: ANDROID_SMALL_ICON,
              largeIcon: ANDROID_LARGE_ICON,
              iconColor: ANDROID_ICON_COLOR,
              schedule: { at: new Date(Date.now() + 250) },
            },
          ],
        });
      } catch {
        // Abaikan kegagalan jadwal notifikasi lokal
      }
    })();
    return true;
  }
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;
  try {
    new Notification(title, {
      body,
      icon: TUGASIN_LOGO_URL,
      badge: TUGASIN_LOGO_URL,
    });
    return true;
  } catch {
    return false;
  }
}

export const isWebPushConfigured = Boolean(import.meta.env.VITE_WEB_PUSH_PUBLIC_KEY);
