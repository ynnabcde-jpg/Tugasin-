import React, { useRef, useState } from 'react';
import { Cloud, Download, RotateCcw, Smartphone, Upload } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { exportDatabaseSnapshot, importDatabaseSnapshot } from '@/lib/db';
import { isSupabaseConfigured } from '@/lib/supabase';
import { downloadJsonFile } from '@/lib/utils';

export const SettingsPage: React.FC = () => {
  const { profile, preferences, syncMessage, triggerSync, updateProfile, updatePreferences, resetDemoData, hydrate, pushToast } = useAppStore();
  const [name, setName] = useState(profile?.display_name || '');
  const [school, setSchool] = useState(profile?.school_name || '');
  const [grade, setGrade] = useState(profile?.grade_level || '');
  const [focusMin, setFocusMin] = useState(preferences?.pomodoro_focus_min || 25);
  const fileRef = useRef<HTMLInputElement>(null);

  const exportBackup = async () => {
    const snap = await exportDatabaseSnapshot();
    downloadJsonFile(`tugasin-backup-${new Date().toISOString().slice(0, 10)}.json`, snap);
    pushToast('Cadangan JSON berhasil diunduh!', 'mint');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await importDatabaseSnapshot(JSON.parse(text));
      await hydrate();
      pushToast('Data cadangan berhasil dipulihkan!', 'sky');
    } catch {
      pushToast('File JSON tidak valid.', 'peach');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-pastel-ink">Pengaturan & Sinkronisasi</h2>
        <p className="text-sm font-semibold text-pastel-ink-soft">Kelola profil, Supabase cloud sync, cadangan IndexedDB, & widget Android.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <h3 className="font-display font-bold text-lg">Profil Pelajar</h3>
          <div className="space-y-3">
            <input className="kawaii-input" placeholder="Nama tampilan" value={name} onChange={(e) => setName(e.target.value)} />
            <input className="kawaii-input" placeholder="Nama sekolah" value={school} onChange={(e) => setSchool(e.target.value)} />
            <input className="kawaii-input" placeholder="Kelas / Jurusan" value={grade} onChange={(e) => setGrade(e.target.value)} />
            <Button variant="sky" onClick={() => updateProfile({ display_name: name, school_name: school, grade_level: grade })}>
              Simpan Profil
            </Button>
          </div>
        </Card>

        <Card tone="lavender" className="space-y-4">
          <h3 className="font-display font-bold text-lg text-[#4A3264]">Preferensi Fokus & Suara</h3>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-extrabold text-[#52396E] block mb-1">Durasi Pomodoro Fokus (menit)</label>
              <input type="number" min={5} max={90} className="kawaii-input" value={focusMin} onChange={(e) => setFocusMin(Number(e.target.value))} />
            </div>
            <label className="flex items-center gap-2 text-sm font-bold text-[#4A3264]">
              <input
                type="checkbox"
                checked={preferences?.sound_enabled ?? true}
                onChange={(e) => updatePreferences({ sound_enabled: e.target.checked })}
              />
              Aktifkan efek suara kawaii (Web Audio)
            </label>
            <Button variant="lavender" onClick={() => updatePreferences({ pomodoro_focus_min: focusMin })}>
              Simpan Preferensi
            </Button>
          </div>
        </Card>

        <Card tone="sky" className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cloud className="w-5 h-5 text-[#1F536B]" />
              <h3 className="font-display font-bold text-lg text-[#1F536B]">Sinkronisasi Cloud Supabase</h3>
            </div>
            <Badge tone={isSupabaseConfigured ? 'mint' : 'butter'}>
              {isSupabaseConfigured ? 'Terkonfigurasi' : 'Mode Lokal'}
            </Badge>
          </div>
          <p className="text-xs font-semibold text-[#245A73]">{syncMessage}</p>
          <Button variant="sky" onClick={() => triggerSync()}>Sinkronkan Antrean Sekarang</Button>
        </Card>

        <Card tone="mint" className="space-y-4">
          <h3 className="font-display font-bold text-lg text-[#164A36]">Cadangan Data Lokal (29 Tabel)</h3>
          <div className="flex flex-wrap gap-2">
            <Button variant="mint" size="sm" onClick={exportBackup}><Download className="w-4 h-4" /> Ekspor JSON</Button>
            <Button variant="ghost" size="sm" onClick={() => fileRef.current?.click()}><Upload className="w-4 h-4" /> Impor JSON</Button>
            <Button variant="danger" size="sm" onClick={() => resetDemoData()}><RotateCcw className="w-4 h-4" /> Reset Demo</Button>
            <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleImport} />
          </div>
        </Card>
      </div>

      <Card className="space-y-3">
        <div className="flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-[#52396E]" />
          <h3 className="font-display font-bold text-lg">Pratinjau Widget Android Jetpack Glance (`id.tugasin.app`)</h3>
        </div>
        <img src="/preview/widget-preview.svg" alt="Preview Widget Jetpack Glance TUGASIN!" className="w-full rounded-2xl border border-pastel-ink/10" />
      </Card>
    </div>
  );
};
