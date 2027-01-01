import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Mascot } from '@/components/ui/Mascot';
import { PomodoroRing } from '@/components/focus/PomodoroRing';
import type { PomodoroMode } from '@/types';

export const FocusPage: React.FC = () => {
  const { preferences, tasks, pomodoroSessions, completePomodoro } = useAppStore();
  const durations: Record<PomodoroMode, number> = {
    focus: preferences?.pomodoro_focus_min || 25,
    short_break: preferences?.pomodoro_short_break_min || 5,
    long_break: preferences?.pomodoro_long_break_min || 15,
  };

  const [mode, setMode] = useState<PomodoroMode>('focus');
  const [secondsLeft, setSecondsLeft] = useState(durations.focus * 60);
  const [running, setRunning] = useState(false);
  const [linkedTaskId, setLinkedTaskId] = useState('');

  useEffect(() => {
    setRunning(false);
    setSecondsLeft(durations[mode] * 60);
  }, [mode, preferences?.pomodoro_focus_min]);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          const task = tasks.find((t) => t.id === linkedTaskId);
          completePomodoro(mode, durations[mode], task?.id || null, task?.subject_id || null);
          return durations[mode] * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, mode, linkedTaskId, tasks, completePomodoro]);

  const activeTasks = tasks.filter((t) => t.status !== 'done' && t.status !== 'archived');

  return (
    <div className="space-y-6">
      <div className="text-center md:text-left">
        <h2 className="text-2xl font-bold text-pastel-ink">Ruang Fokus Pomodoro</h2>
        <p className="text-sm font-semibold text-pastel-ink-soft">Selesaikan 1 sesi fokus untuk otomatis dapat XP & koin.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 flex flex-col items-center gap-5 py-8">
          <div className="flex flex-wrap gap-2 justify-center">
            {([
              ['focus', 'Fokus 25 mnt', 'peach'],
              ['short_break', 'Rehat 5 mnt', 'mint'],
              ['long_break', 'Rehat 15 mnt', 'sky'],
            ] as const).map(([m, label, tone]) => (
              <Button key={m} size="sm" variant={mode === m ? tone : 'ghost'} onClick={() => setMode(m)}>
                {label}
              </Button>
            ))}
          </div>

          <PomodoroRing secondsLeft={secondsLeft} totalSeconds={durations[mode] * 60} mode={mode} />

          <div className="w-full max-w-sm">
            <select className="kawaii-input text-center" value={linkedTaskId} onChange={(e) => setLinkedTaskId(e.target.value)}>
              <option value="">Fokus umum (tanpa tugas spesifik)</option>
              {activeTasks.map((t) => (
                <option key={t.id} value={t.id}>{t.title}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3">
            <Button size="lg" variant={running ? 'butter' : 'lavender'} onClick={() => setRunning((r) => !r)}>
              {running ? <><Pause className="w-5 h-5" /> Jeda</> : <><Play className="w-5 h-5" /> Mulai</>}
            </Button>
            <Button
              size="lg"
              variant="ghost"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(durations[mode] * 60);
              }}
            >
              <RotateCcw className="w-5 h-5" />
            </Button>
            <Button
              size="sm"
              variant="mint"
              onClick={() => completePomodoro(mode, durations[mode], linkedTaskId || null)}
              title="Catat sesi selesai lebih cepat"
            >
              <Sparkles className="w-4 h-4" /> Selesai Cepat
            </Button>
          </div>
        </Card>

        <div className="space-y-4">
          <Card tone="lavender" className="text-center space-y-2">
            <Mascot mood={running ? 'focus' : 'happy'} size={90} className="mx-auto" />
            <p className="font-display font-bold text-base text-[#4A3264]">
              {running ? 'Tugi ikut fokus bareng kamu!' : 'Siap mulai sesi deep work?'}
            </p>
            <p className="text-xs font-semibold text-[#52396E]/80">
              Setiap 5 menit fokus bernilai +10 XP. Jaga ponsel tetap hening ya!
            </p>
          </Card>

          <Card className="space-y-2.5">
            <h3 className="font-display font-bold text-base text-pastel-ink">Riwayat Sesi Terakhir</h3>
            {pomodoroSessions.slice(0, 5).map((p) => (
              <div key={p.id} className="flex justify-between items-center text-xs font-bold py-2 border-b border-pastel-ink/5 last:border-0">
                <span className="text-pastel-ink">{p.mode === 'focus' ? 'Fokus' : 'Istirahat'} • {p.duration_minutes} mnt</span>
                <span className="text-[#8B6408]">+{p.xp_earned} XP</span>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
};
