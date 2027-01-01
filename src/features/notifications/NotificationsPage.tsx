import React, { useEffect, useState } from 'react';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { useDataStore } from '@/stores/useDataStore';
import { useUIStore } from '@/stores/useUIStore';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  checkNotificationPermissionStatus,
  getNotificationRuntimeInfo,
  isWebPushConfigured,
  requestBrowserNotificationPermission,
  showBrowserNotification,
} from '@/services/notifications';

export const NotificationsPage: React.FC = () => {
  const notifications = useDataStore((s) => s.notifications);
  const markRead = useDataStore((s) => s.markNotificationRead);
  const markAllRead = useDataStore((s) => s.markAllNotificationsRead);
  const deleteNotif = useDataStore((s) => s.deleteNotification);
  const settings = useDataStore((s) => s.settings);
  const updateSettings = useDataStore((s) => s.updateSettings);
  const setRoute = useUIStore((s) => s.setRoute);
  const pushToast = useUIStore((s) => s.pushToast);
  const runtime = getNotificationRuntimeInfo();
  const [permStatus, setPermStatus] = useState<'granted' | 'denied' | 'default' | 'unsupported' | 'checking'>('checking');

  useEffect(() => {
    let active = true;
    void checkNotificationPermissionStatus().then((st) => {
      if (!active) return;
      setPermStatus(st);
      if (st === 'granted' && !settings.browserNotificationsEnabled) {
        void updateSettings({ browserNotificationsEnabled: true });
      }
    });
    return () => {
      active = false;
    };
  }, [settings.browserNotificationsEnabled, updateSettings]);

  const handleEnableBrowserNotif = async () => {
    const res = await requestBrowserNotificationPermission();
    setPermStatus(res);
    if (res === 'granted') {
      await updateSettings({ browserNotificationsEnabled: true });
      pushToast({
        title: runtime.isNative ? 'Notifikasi Android aktif!' : 'Notifikasi browser aktif!',
        variant: 'success',
      });
      showBrowserNotification(
        'TUGASIN! Siap Mengingatkan',
        runtime.isNative
          ? 'Notifikasi lokal Android berhasil diaktifkan.'
          : 'Notifikasi browser berhasil diaktifkan.',
      );
    } else if (res === 'unsupported' && runtime.isNative) {
      pushToast({
        title: 'Perlu APK versi terbaru',
        description: 'Plugin notifikasi Android belum tersedia di APK ini. Build & install APK terbaru dari GitHub Releases.',
        variant: 'warning',
      });
    } else if (res === 'denied') {
      pushToast({
        title: 'Izin notifikasi ditolak',
        description: runtime.isNative
          ? 'Aktifkan izin Notifikasi di Pengaturan Aplikasi Android.'
          : 'Aktifkan izin notifikasi di pengaturan browser.',
        variant: 'warning',
      });
    } else {
      pushToast({
        title: 'Izin notifikasi belum diberikan',
        description: 'Status: ' + res,
        variant: 'warning',
      });
    }
  };

  const handleTestNotif = () => {
    const ok = showBrowserNotification(
      'Tes Notifikasi TUGASIN!',
      'Notifikasi aktif dan siap mengingatkan tugas, streak, serta jadwal belajarmu.',
    );
    if (ok) {
      pushToast({
        title: runtime.isNative ? 'Notifikasi tes dikirim!' : 'Notifikasi browser dikirim!',
        ...(runtime.isNative ? { description: 'Cek bilah notifikasi Android kamu.' } : {}),
        variant: 'success',
      });
    } else {
      pushToast({
        title: 'Gagal mengirim tes notifikasi',
        description:
          runtime.isNative && !runtime.nativePluginAvailable
            ? 'Plugin notifikasi Android belum tersedia di APK ini.'
            : 'Pastikan izin notifikasi sudah aktif.',
        variant: 'warning',
      });
    }
  };

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold flex items-center gap-2">
            <Bell className="h-6 w-6 text-[#F2A98E]" /> Pusat Notifikasi
          </h1>
          <p className="text-xs sm:text-sm text-[#5A648E] dark:text-[#AAB4DA]">
            {runtime.isNative
            ? runtime.nativePluginAvailable
              ? 'Notifikasi lokal Android aktif untuk pengingat tugas, streak, dan jadwal belajar (tanpa server VAPID).'
              : 'APK ini belum menyertakan plugin notifikasi native Android. Build & install APK terbaru dari GitHub Releases.'
            : isWebPushConfigured
              ? 'Web Push terkonfigurasi.'
              : 'Pengingat dalam aplikasi aktif. Push background membutuhkan konfigurasi server VAPID.'}
          </p>
        </div>
        <div className="flex gap-2">
          {permStatus !== 'granted' ? (
                          <Button variant="secondary" size="sm" onClick={() => void handleEnableBrowserNotif()}>
                            Izinkan Notifikasi
                          </Button>
                        ) : (
                          <Button variant="secondary" size="sm" onClick={handleTestNotif}>
                            Tes Notifikasi
                          </Button>
                        )}
          {notifications.length > 0 && (
            <Button variant="ghost" size="sm" icon={<CheckCheck className="h-4 w-4" />} onClick={() => void markAllRead()}>Tandai Dibaca</Button>
          )}
        </div>
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-7 w-7" />}
          title="Belum ada notifikasi"
          description="Pengingat deadline, milestone streak, dan badge baru akan muncul rapi di sini."
        />
      ) : (
        <div className="space-y-2.5">
          {notifications.map((n) => (
            <div key={n.id} className={`card-glass rounded-3xl p-4 flex items-start justify-between gap-3 ${!n.read ? 'border-[var(--color-primary)]' : 'opacity-80'}`}>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-extrabold">{n.title}</p>
                  {!n.read && <Badge tone="blue">Baru</Badge>}
                </div>
                <p className="mt-0.5 text-xs text-[#5A648E] dark:text-[#AAB4DA]">{n.body}</p>
                <div className="mt-2 flex gap-2">
                  {n.targetRoute && (
                    <Button size="sm" variant="secondary" onClick={() => { void markRead(n.id); setRoute(n.targetRoute!); }}>
                      Buka
                    </Button>
                  )}
                  {!n.read && <Button size="sm" variant="ghost" onClick={() => void markRead(n.id)}>Sudah Dibaca</Button>}
                </div>
              </div>
              <button type="button" onClick={() => void deleteNotif(n.id)} className="text-[#B93844]"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
