import React, { useState } from 'react';
import { ClipboardList, Plus, Timer, Trash2 } from 'lucide-react';
import { useDataStore } from '@/stores/useDataStore';
import { useUIStore } from '@/stores/useUIStore';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { createId } from '@/utils/id';
import { formatDurationMinutes, formatIndonesianDate, toDateKey } from '@/utils/date';

export const StudyPlannerPage: React.FC = () => {
  const studyGoals = useDataStore((s) => s.studyGoals);
  const studySessions = useDataStore((s) => s.studySessions);
  const subjects = useDataStore((s) => s.subjects);
  const settings = useDataStore((s) => s.settings);
  const saveStudyGoal = useDataStore((s) => s.saveStudyGoal);
  const deleteStudyGoal = useDataStore((s) => s.deleteStudyGoal);
  const logStudySession = useDataStore((s) => s.logStudySession);
  const setRoute = useUIStore((s) => s.setRoute);
  const pushToast = useUIStore((s) => s.pushToast);

  const todayKey = toDateKey(new Date(), settings.timezone);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalMinutes, setGoalMinutes] = useState(45);
  const [goalPeriod, setGoalPeriod] = useState<'daily' | 'weekly'>('daily');

  const [sessMinutes, setSessMinutes] = useState(25);
  const [sessSubject, setSessSubject] = useState('');
  const [sessNotes, setSessNotes] = useState('');

  const addGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    const now = new Date().toISOString();
    await saveStudyGoal({
      id: createId('goal'),
      userId: '',
      title: goalTitle.trim(),
      period: goalPeriod,
      targetMinutes: Math.max(5, Number(goalMinutes) || 30),
      subjectId: null,
      active: true,
      createdAt: now,
      updatedAt: now,
    });
    setGoalTitle('');
    pushToast({ title: 'Target belajar ditambahkan', variant: 'success' });
  };

  const addManualSession = async (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Math.max(1, Math.min(360, Number(sessMinutes) || 25));
    const end = new Date();
    const start = new Date(end.getTime() - mins * 60000);
    await logStudySession({
      date: todayKey,
      timezone: settings.timezone,
      subjectId: sessSubject || null,
      taskId: null,
      source: 'manual',
      durationMinutes: mins,
      pomodoroCount: 0,
      startedAt: start.toISOString(),
      endedAt: end.toISOString(),
      validated: true,
      notes: sessNotes.trim() || `Belajar mandiri (${mins} mnt)`,
      idempotencyKey: `manual:${Date.now()}`,
    });
    setSessNotes('');
    pushToast({ title: 'Sesi belajar tercatat!', description: `${mins} menit masuk ke statistik & streak.`, variant: 'success' });
  };

  const todayMins = studySessions.filter((s) => s.date === todayKey && s.validated).reduce((sum, s) => sum + s.durationMinutes, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold flex items-center gap-2">
            <ClipboardList className="h-6 w-6 text-[#5B8FE0]" /> Study Planner
          </h1>
          <p className="text-xs sm:text-sm text-[#5A648E] dark:text-[#AAB4DA]">
            Hari ini sudah tercatat {formatDurationMinutes(todayMins)} belajar.
          </p>
        </div>
        <Button icon={<Timer className="h-4 w-4" />} onClick={() => setRoute('pomodoro')}>Buka Timer Pomodoro</Button>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <div className="card-glass rounded-3xl p-5 space-y-4">
          <h2 className="font-display text-base font-extrabold">Target Belajar Harian / Mingguan</h2>
          <form onSubmit={addGoal} className="space-y-3">
            <Input label="Nama Target" placeholder="Misal: Latihan soal Matematika" value={goalTitle} onChange={(e) => setGoalTitle(e.target.value)} required />
            <div className="grid grid-cols-2 gap-3">
              <Select label="Periode" value={goalPeriod} onChange={(e) => setGoalPeriod(e.target.value as 'daily' | 'weekly')}>
                <option value="daily">Harian</option>
                <option value="weekly">Mingguan</option>
              </Select>
              <Input label="Target (menit)" type="number" min={5} value={goalMinutes} onChange={(e) => setGoalMinutes(Number(e.target.value))} />
            </div>
            <Button type="submit" size="sm" icon={<Plus className="h-4 w-4" />}>Tambah Target</Button>
          </form>

          <div className="space-y-2 pt-2">
            {studyGoals.length === 0 ? (
              <p className="text-xs text-[#6B759E] dark:text-[#9CA8CF]">Belum ada target belajar khusus. Tambahkan target pertamamu di atas!</p>
            ) : (
              studyGoals.map((g) => (
                <div key={g.id} className="flex items-center justify-between rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] px-3.5 py-2.5 text-xs">
                  <div>
                    <p className="font-extrabold">{g.title}</p>
                    <p className="text-[11px] text-[#6B759E] dark:text-[#9CA8CF]">{g.period === 'daily' ? 'Harian' : 'Mingguan'} • {g.targetMinutes} menit</p>
                  </div>
                  <button type="button" onClick={() => void deleteStudyGoal(g.id)} className="text-[#B93844]"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card-glass rounded-3xl p-5 space-y-4">
          <h2 className="font-display text-base font-extrabold">Catat Sesi Belajar Manual</h2>
          <form onSubmit={addManualSession} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Input label="Durasi (menit)" type="number" min={1} max={360} value={sessMinutes} onChange={(e) => setSessMinutes(Number(e.target.value))} />
              <Select label="Mata Pelajaran" value={sessSubject} onChange={(e) => setSessSubject(e.target.value)}>
                <option value="">Umum</option>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </Select>
            </div>
            <Input label="Apa yang dipelajari?" placeholder="Contoh: Membaca bab 3 Biologi & merangkum" value={sessNotes} onChange={(e) => setSessNotes(e.target.value)} />
            <Button type="submit" variant="warm" size="sm">Catat Sesi Ini</Button>
          </form>

          <div className="space-y-2 pt-2">
            <h3 className="text-xs font-extrabold text-[#5A648E] dark:text-[#AAB4DA]">Riwayat Terbaru</h3>
            {studySessions.length === 0 ? (
              <p className="text-xs text-[#6B759E] dark:text-[#9CA8CF]">Belum ada sesi belajar tercatat.</p>
            ) : (
              studySessions.slice(0, 6).map((s) => (
                <div key={s.id} className="flex items-center justify-between rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] px-3 py-2 text-xs">
                  <div className="min-w-0 flex-1 pr-2">
                    <p className="truncate font-bold">{s.notes}</p>
                    <p className="text-[11px] text-[#6B759E] dark:text-[#9CA8CF]">{formatIndonesianDate(s.date)} • {s.source}</p>
                  </div>
                  <Badge tone="green">{s.durationMinutes} mnt</Badge>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
