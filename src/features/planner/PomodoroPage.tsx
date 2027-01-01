import React, { useEffect, useState, useMemo } from 'react';
import { Pause, Play, RotateCcw, Settings2, Timer } from 'lucide-react';
import { usePomodoroStore, type PomodoroPhase } from '@/stores/usePomodoroStore';
import { useDataStore } from '@/stores/useDataStore';
import { AnimatedProgressRing } from '@/components/animation/MotionPrimitives';
import { Button } from '@/components/ui/Button';
import { Select, Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { formatIndonesianDate } from '@/utils/date';

function fmtMMSS(ms: number): string {
  const totalSec = Math.ceil(Math.max(0, ms) / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const PomodoroPage: React.FC = () => {
  const phase = usePomodoroStore((s) => s.phase);
  const running = usePomodoroStore((s) => s.running);
  const remainingMs = usePomodoroStore((s) => s.remainingMs);
  const focusMinutes = usePomodoroStore((s) => s.focusMinutes);
  const shortBreakMinutes = usePomodoroStore((s) => s.shortBreakMinutes);
  const longBreakMinutes = usePomodoroStore((s) => s.longBreakMinutes);
  const completedFocusCount = usePomodoroStore((s) => s.completedFocusCount);
  const linkedSubjectId = usePomodoroStore((s) => s.linkedSubjectId);
  const linkedTaskId = usePomodoroStore((s) => s.linkedTaskId);
  const switchPhase = usePomodoroStore((s) => s.switchPhase);
  const setDurations = usePomodoroStore((s) => s.setDurations);
  const setLinks = usePomodoroStore((s) => s.setLinks);
  const start = usePomodoroStore((s) => s.start);
  const pause = usePomodoroStore((s) => s.pause);
  const reset = usePomodoroStore((s) => s.reset);
  const tick = usePomodoroStore((s) => s.tick);

  const subjects = useDataStore((s) => s.subjects);
  const tasks = useDataStore((s) => s.tasks);
  const rawStudySessions = useDataStore((s) => s.studySessions);
  const sessions = useMemo(() => rawStudySessions.filter((x) => x.source === 'pomodoro'), [rawStudySessions]);

  const [showCustom, setShowCustom] = useState(false);
  const [fInput, setFInput] = useState(focusMinutes);
  const [sInput, setSInput] = useState(shortBreakMinutes);
  const [lInput, setLInput] = useState(longBreakMinutes);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => void tick(), 500);
    return () => window.clearInterval(id);
  }, [running, tick]);

  const totalPhaseMs = (phase === 'focus' ? focusMinutes : phase === 'short_break' ? shortBreakMinutes : longBreakMinutes) * 60 * 1000;
  const progress = Math.max(0, Math.min(1, 1 - remainingMs / Math.max(1, totalPhaseMs)));

  const phases: { id: PomodoroPhase; label: string }[] = [
    { id: 'focus', label: 'Fokus' },
    { id: 'short_break', label: 'Istirahat Singkat' },
    { id: 'long_break', label: 'Istirahat Panjang' },
  ];

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold flex items-center gap-2">
            <Timer className="h-6 w-6 text-[#E39A3B]" /> Timer Fokus Pomodoro
          </h1>
          <p className="text-xs sm:text-sm text-[#5A648E] dark:text-[#AAB4DA]">
            Berbasis waktu nyata (wall-clock), tetap akurat meski kamu berpindah tab atau meminimalkan aplikasi.
          </p>
        </div>
        <Button variant="secondary" size="sm" icon={<Settings2 className="h-4 w-4" />} onClick={() => setShowCustom((v) => !v)}>
          Atur Durasi
        </Button>
      </div>

      <div className="card-glass rounded-4xl p-6 sm:p-8 flex flex-col items-center gap-6">
        <div className="flex flex-wrap justify-center gap-1.5 rounded-2xl bg-[#EEF2FF] dark:bg-[#273054] p-1">
          {phases.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => switchPhase(p.id)}
              className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                phase === p.id ? 'bg-white dark:bg-[#1A203A] shadow-sm text-[#182058] dark:text-white' : 'text-[#5A648E] dark:text-[#AAB4DA]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <AnimatedProgressRing
          progress={progress}
          size={240}
          strokeWidth={14}
          color={phase === 'focus' ? '#76B5FC' : phase === 'short_break' ? '#54C295' : '#9DB3F2'}
        >
          <span className="font-display text-5xl font-extrabold tabular-nums tracking-tight">
            {fmtMMSS(remainingMs)}
          </span>
          <span className="mt-1 text-xs font-bold text-[#6B759E] dark:text-[#9CA8CF]">
            {phase === 'focus' ? 'Waktunya fokus belajar' : 'Rehat sebentar, ya'}
          </span>
        </AnimatedProgressRing>

        <div className="flex items-center gap-3">
          {!running ? (
            <Button size="lg" icon={<Play className="h-5 w-5" />} onClick={start}>
              {remainingMs < totalPhaseMs ? 'Lanjutkan' : 'Mulai Fokus'}
            </Button>
          ) : (
            <Button size="lg" variant="warm" icon={<Pause className="h-5 w-5" />} onClick={pause}>
              Jeda
            </Button>
          )}
          <Button size="lg" variant="secondary" icon={<RotateCcw className="h-5 w-5" />} onClick={reset}>
            Reset
          </Button>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 w-full max-w-lg">
          <Select label="Terkait Mapel" value={linkedSubjectId || ''} onChange={(e) => setLinks(e.target.value || null, linkedTaskId)}>
            <option value="">Umum</option>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
          <Select label="Terkait Tugas" value={linkedTaskId || ''} onChange={(e) => setLinks(linkedSubjectId, e.target.value || null)}>
            <option value="">Tidak ada</option>
            {tasks.filter((t) => t.status !== 'done' && !t.archived).map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
          </Select>
        </div>

        {showCustom && (
          <div className="w-full max-w-lg rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] p-4 space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <Input label="Fokus (mnt)" type="number" min={1} max={120} value={fInput} onChange={(e) => setFInput(Number(e.target.value))} />
              <Input label="Singkat (mnt)" type="number" min={1} max={60} value={sInput} onChange={(e) => setSInput(Number(e.target.value))} />
              <Input label="Panjang (mnt)" type="number" min={1} max={60} value={lInput} onChange={(e) => setLInput(Number(e.target.value))} />
            </div>
            <Button size="sm" onClick={() => { setDurations(fInput, sInput, lInput); setShowCustom(false); }}>Terapkan Durasi</Button>
          </div>
        )}

        <Badge tone="lavender">Total sesi selesai di perangkat: {completedFocusCount}</Badge>
      </div>

      <div className="card-glass rounded-3xl p-5">
        <h3 className="font-display text-base font-extrabold mb-3">Riwayat Sesi Pomodoro</h3>
        {sessions.length === 0 ? (
          <p className="text-xs text-[#6B759E] dark:text-[#9CA8CF]">Belum ada sesi Pomodoro yang selesai. Selesaikan satu sesi penuh untuk menambah streak dan XP!</p>
        ) : (
          <div className="space-y-2">
            {sessions.slice(0, 10).map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] px-3.5 py-2 text-xs">
                <div>
                  <p className="font-bold">{s.notes}</p>
                  <p className="text-[11px] text-[#6B759E] dark:text-[#9CA8CF]">{formatIndonesianDate(s.date)}</p>
                </div>
                <Badge tone="green">{s.durationMinutes} mnt</Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
