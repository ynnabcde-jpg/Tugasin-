import React, { useState, useEffect } from 'react';
import { Download, RefreshCw, Settings, Trash2, Upload, Smartphone } from 'lucide-react';
import { useDataStore } from '@/stores/useDataStore';
import { useUIStore } from '@/stores/useUIStore';
import { useFestiveStore, festiveActions } from '@/features/festive/useFestiveStore';
import { FestiveSettingsPanel } from '@/features/festive/FestiveSettingsPanel';
import type { FestiveModeSelection } from '@/features/festive/types';
import type { AccentTheme, FontSizeOption, MotionIntensity } from '@/types/models';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { downloadTextFile, exportCalendarToIcs, exportTasksToCsv, validateBackupPayload } from '@/database/syncEngine';
import { testAIConnection } from '@/services/aiService';
import { Capacitor } from '@capacitor/core';

const APK_DOWNLOAD_URL =
  ((import.meta.env.VITE_APK_DOWNLOAD_URL as string | undefined) || '').trim() ||
  'https://github.com/ynnabcde-jpg/Tugasin-/releases/latest/download/Tugasin.apk';

function checkInstalledAppContext(): boolean {
  if (typeof window === 'undefined') return false;
  if (Capacitor.isNativePlatform()) return true;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  if (nav.standalone === true) return true;
  if (typeof window.matchMedia === 'function') {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.matchMedia('(display-mode: fullscreen)').matches
    );
  }
  return false;
}

const THEME_MODE_OPTIONS: Array<{ id: FestiveModeSelection; label: string }> = [
  { id: 'default', label: 'Tema Default' },
  { id: 'auto', label: 'Otomatis (Sesuai Kalender Event)' },
  { id: 'new-year', label: 'Tahun Baru' },
  { id: 'chinese-new-year', label: 'Tahun Baru Imlek' },
  { id: 'ramadan', label: 'Ramadan Kareem' },
  { id: 'eid-al-fitr', label: 'Idulfitri / Lebaran' },
  { id: 'nyepi', label: 'Hari Raya Nyepi' },
  { id: 'vesak', label: 'Hari Raya Waisak' },
  { id: 'independence-day', label: 'Kemerdekaan RI' },
  { id: 'halloween', label: 'Halloween Kawaii' },
  { id: 'christmas', label: 'Hari Natal' },
  { id: 'valentine', label: 'Valentine' },
  { id: 'teacher-day', label: 'Hari Guru Nasional' },
  { id: 'kartini-day', label: 'Hari Kartini' },
  { id: 'earth-nature', label: 'Alam & Hari Bumi' },
  { id: 'education-spirit', label: 'Semangat Sekolah' },
  { id: 'holiday-sparkle', label: 'Festival & Liburan' },
];

export const SettingsPage: React.FC = () => {
  const settings = useDataStore((s) => s.settings);
  const updateSettings = useDataStore((s) => s.updateSettings);
  const festive = useFestiveStore();
  const tasks = useDataStore((s) => s.tasks);
  const subjects = useDataStore((s) => s.subjects);
  const calendarEvents = useDataStore((s) => s.calendarEvents);
  const buildBackupPayload = useDataStore((s) => s.buildBackupPayload);
  const restoreFromBackup = useDataStore((s) => s.restoreFromBackup);
  const clearAllAIHistory = useDataStore((s) => s.clearAllAIHistory);
  const clearAllCurrentUserData = useDataStore((s) => s.clearAllCurrentUserData);
  const openConfirm = useUIStore((s) => s.openConfirm);
  const pushToast = useUIStore((s) => s.pushToast);

  const [testingAI, setTestingAI] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [isInstalledApp, setIsInstalledApp] = useState<boolean>(() => checkInstalledAppContext());

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const sync = () => setIsInstalledApp(checkInstalledAppContext());
    const mqStandalone = window.matchMedia('(display-mode: standalone)');
    const mqFullscreen = window.matchMedia('(display-mode: fullscreen)');
    mqStandalone.addEventListener?.('change', sync);
    mqFullscreen.addEventListener?.('change', sync);
    sync();
    return () => {
      mqStandalone.removeEventListener?.('change', sync);
      mqFullscreen.removeEventListener?.('change', sync);
    };
  }, []);

  const handleExportJson = () => {
    const payload = buildBackupPayload();
    downloadTextFile(`tugasin-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(payload, null, 2), 'application/json');
    pushToast({ title: 'Backup JSON berhasil diunduh', variant: 'success' });
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      const check = validateBackupPayload(parsed);
      if (!check.valid || !check.payload) {
        pushToast({ title: 'File backup tidak valid', description: check.error, variant: 'error' });
        return;
      }
      openConfirm({
        title: 'Pulihkan dari Backup?',
        message: 'Data lokal saat ini akan diganti dengan isi file backup JSON tersebut.',
        confirmLabel: 'Pulihkan Sekarang',
        danger: true,
        onConfirm: async () => {
          await restoreFromBackup(check.payload!);
          pushToast({ title: 'Backup berhasil dipulihkan!', variant: 'success' });
        },
      });
    } catch {
      pushToast({ title: 'Gagal membaca file JSON', variant: 'error' });
    }
    e.target.value = '';
  };

  const handleExportCsv = () => {
    const subMap = new Map(subjects.map((s) => [s.id, s.name]));
    downloadTextFile('tugasin-tugas.csv', exportTasksToCsv(tasks, subMap), 'text/csv;charset=utf-8');
    pushToast({ title: 'Laporan CSV tugas diunduh', variant: 'success' });
  };

  const handleExportIcs = () => {
    downloadTextFile('tugasin-kalender.ics', exportCalendarToIcs(calendarEvents, tasks), 'text/calendar;charset=utf-8');
    pushToast({ title: 'File kalender ICS diunduh', variant: 'success' });
  };

  const handleTestAI = async () => {
    setTestingAI(true);
    setTestResult(null);
    const res = await testAIConnection(settings.aiProxyUrl);
    setTestResult(res.message);
    setTestingAI(false);
  };

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <h1 className="font-display text-2xl font-extrabold flex items-center gap-2">
        <Settings className="h-6 w-6 text-[#5B8FE0]" /> Pengaturan
      </h1>

      {/* Tampilan & Tema */}
      <div className="card-glass rounded-3xl p-5 space-y-3">
        <h2 className="font-display text-base font-extrabold">Tampilan</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <Select
            label="Mode Tema"
            value={festive.settings.mode}
            onChange={(e) => {
              const nextMode = e.target.value as FestiveModeSelection;
              festiveActions.setMode(nextMode);
              try {
                const raw = localStorage.getItem('tugasin_festive_settings_v1');
                const prev = raw ? JSON.parse(raw) : {};
                localStorage.setItem(
                  'tugasin_festive_settings_v1',
                  JSON.stringify({
                    ...prev,
                    mode: nextMode,
                    autoEnabled: nextMode === 'auto',
                  }),
                );
                if (nextMode !== 'auto') {
                  localStorage.setItem('tugasin_festive_last_theme_v1', nextMode);
                  document.documentElement.classList.remove('dark');
                  document.documentElement.setAttribute('data-theme', 'light');
                  document.documentElement.setAttribute('data-festive-theme', nextMode);
                }
              } catch {
                // Abaikan jika localStorage dibatasi browser
              }
              void updateSettings({ theme: nextMode });
            }}
          >
            {THEME_MODE_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </Select>
          <Select label="Warna Aksen" value={settings.accentColor} onChange={(e) => void updateSettings({ accentColor: e.target.value as AccentTheme })}>
            <option value="blue">Sky Blue</option>
            <option value="lavender">Lavender</option>
            <option value="peach">Warm Peach</option>
            <option value="mint">Soft Mint</option>
          </Select>
          <Select label="Ukuran Teks" value={settings.fontSize} onChange={(e) => void updateSettings({ fontSize: e.target.value as FontSizeOption })}>
            <option value="small">Kecil</option>
            <option value="medium">Sedang</option>
            <option value="large">Besar</option>
          </Select>
        </div>
      </div>

      {/* Panel Tema Musiman & Kalender Event */}
      <FestiveSettingsPanel />

      {/* Motion & Animasi */}
      <div className="card-glass rounded-3xl p-5 space-y-3">
        <h2 className="font-display text-base font-extrabold">Animasi & Motion</h2>
        <div className="grid sm:grid-cols-2 gap-3 text-xs font-bold">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={settings.motionEnabled} onChange={(e) => void updateSettings({ motionEnabled: e.target.checked })} className="accent-[var(--color-primary)]" />
            Aktifkan animasi halus
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={settings.reducedMotion} onChange={(e) => void updateSettings({ reducedMotion: e.target.checked })} className="accent-[var(--color-primary)]" />
            Mode kurangi animasi (Reduced Motion)
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={settings.respectSystemMotion} onChange={(e) => void updateSettings({ respectSystemMotion: e.target.checked })} className="accent-[var(--color-primary)]" />
            Ikuti preferensi aksesibilitas perangkat
          </label>
          <Select label="Intensitas Gerak" value={settings.motionIntensity} onChange={(e) => void updateSettings({ motionIntensity: e.target.value as MotionIntensity })}>
            <option value="soft">Lembut</option>
            <option value="normal">Normal</option>
            <option value="playful">Ceria</option>
          </Select>
        </div>
      </div>

      {/* Umum & Streak */}
      <div className="card-glass rounded-3xl p-5 space-y-3">
        <h2 className="font-display text-base font-extrabold">Umum, Waktu & Streak</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <Select label="Format Jam" value={settings.timeFormat} onChange={(e) => void updateSettings({ timeFormat: e.target.value as '24h' | '12h' })}>
            <option value="24h">24 Jam (14:30)</option>
            <option value="12h">12 Jam (2:30 PM)</option>
          </Select>
          <Input label="Timezone" value={settings.timezone} onChange={(e) => void updateSettings({ timezone: e.target.value })} />
          <Input label="Target Streak (mnt/hari)" type="number" min={5} max={240} value={settings.streakDailyTargetMinutes} onChange={(e) => void updateSettings({ streakDailyTargetMinutes: Number(e.target.value) })} />
        </div>
      </div>

      {/* Konfigurasi Tugasin AI */}
      <div className="card-glass rounded-3xl p-5 space-y-3">
        <h2 className="font-display text-base font-extrabold">Tugasin AI (Proxy BangunWeb)</h2>
        <p className="text-[11px] text-[#6B759E] dark:text-[#9CA8CF]">
          Demi keamanan, API key AI disimpan di server/Cloudflare Worker — bukan di browser.
        </p>
        <Input label="URL Proxy AI (Cloudflare Worker)" placeholder="https://tugasin-ai-proxy.<akun>.workers.dev" value={settings.aiProxyUrl} onChange={(e) => void updateSettings({ aiProxyUrl: e.target.value })} />
        <div className="grid sm:grid-cols-3 gap-3">
          <Input label="Model (opsional)" placeholder="Otomatis dari server" value={settings.aiModel} onChange={(e) => void updateSettings({ aiModel: e.target.value })} />
          <Input label="Temperature" type="number" step="0.1" min="0" max="2" value={settings.aiTemperature} onChange={(e) => void updateSettings({ aiTemperature: Number(e.target.value) })} />
          <Input label="Max Tokens" type="number" min="100" max="8000" value={settings.aiMaxTokens} onChange={(e) => void updateSettings({ aiMaxTokens: Number(e.target.value) })} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" loading={testingAI} icon={<RefreshCw className="h-4 w-4" />} onClick={() => void handleTestAI()}>
            Uji Koneksi Proxy
          </Button>
          <Button size="sm" variant="ghost" onClick={() => openConfirm({ title: 'Hapus Riwayat AI?', message: 'Semua percakapan Tugasin AI akan dihapus.', confirmLabel: 'Hapus', danger: true, onConfirm: clearAllAIHistory })}>
            Bersihkan Riwayat AI
          </Button>
        </div>
        {testResult && <p className="rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] px-3 py-2 text-xs font-bold">{testResult}</p>}
      </div>

      {/* Data & Backup */}
      <div className="card-glass rounded-3xl p-5 space-y-3">
        <h2 className="font-display text-base font-extrabold">Data, Backup & Ekspor</h2>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" icon={<Download className="h-4 w-4" />} onClick={handleExportJson}>Backup JSON</Button>
          <label className="tugasin-press cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-[#CFD9F8] dark:border-[#3E4C7D] bg-white dark:bg-[#273054] px-3 py-1.5 text-xs font-bold">
            <Upload className="h-4 w-4" /> Restore JSON
            <input type="file" accept="application/json" className="hidden" onChange={(e) => void handleImportJson(e)} />
          </label>
          <Button size="sm" variant="secondary" onClick={handleExportCsv}>Ekspor Tugas CSV</Button>
          <Button size="sm" variant="secondary" onClick={handleExportIcs}>Ekspor Kalender ICS</Button>
        </div>
        <div className="pt-2 border-t border-[#E6ECFC] dark:border-[#303B66]">
          <Button
            size="sm"
            variant="danger"
            icon={<Trash2 className="h-4 w-4" />}
            onClick={() => openConfirm({
              title: 'Reset Semua Data?',
              message: 'Semua tugas, mapel, catatan, jadwal, streak, dan XP akan dikosongkan kembali seperti awal.',
              confirmLabel: 'Ya, Reset',
              danger: true,
              onConfirm: async () => { await clearAllCurrentUserData(); pushToast({ title: 'Data berhasil direset', variant: 'info' }); },
            })}
          >
            Reset Semua Data Lokal
          </Button>
        </div>
      </div>

      {/* Download Aplikasi Android (khusus akses web) */}
      {!isInstalledApp && (
        <div className="card-glass rounded-3xl p-5 space-y-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#E8F4FF] dark:bg-[#23335E] text-[#2B6CB0] dark:text-[#9CC8FF]">
              <Smartphone className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-base font-extrabold">Download Aplikasi Tugasin!</h2>
              <p className="mt-0.5 text-xs text-[#6B759E] dark:text-[#9CA8CF]">
                Pasang file APK di HP Android untuk akses cepat dan menambahkan 7 widget Tugasin! (Tugas Hari Ini, Deadline, Jadwal, Progres, Pomodoro, Aksi Cepat &amp; Streak) ke layar utama.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <a
              href={APK_DOWNLOAD_URL}
              download="Tugasin.apk"
              rel="noopener noreferrer"
              className="tugasin-press inline-flex items-center justify-center gap-2 rounded-2xl bg-[#76B5FC] px-4 py-2.5 text-xs font-extrabold text-[#182058] shadow-sm transition hover:brightness-95"
            >
              <Download className="h-4 w-4" />
              Download Aplikasi Tugasin! (.apk)
            </a>
            <span className="text-[11px] font-semibold text-[#6B759E] dark:text-[#9CA8CF]">
              Android 8.0+ • Mendukung Widget Layar Utama
            </span>
          </div>
          <p className="text-[11px] leading-relaxed text-[#6B759E] dark:text-[#9CA8CF]">
            Setelah file <span className="font-bold">Tugasin.apk</span> terunduh, buka untuk memasang dan izinkan instalasi dari browser bila diminta. Untuk menambahkan widget, tekan lama area kosong di layar utama HP → pilih <span className="font-bold">Widget</span> → cari <span className="font-bold">TUGASIN!</span>.
          </p>
        </div>
      )}
    </div>
  );
};
