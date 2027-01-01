import React, { useMemo, useState } from 'react';
import {
  Award, CalendarDays, ChevronLeft, ChevronRight, Flame, Maximize2, Minimize2,
  NotebookPen, Shield, Sparkles, Trophy,
} from 'lucide-react';
import { useStreak } from '@/hooks/useStreak';
import { useDataStore } from '@/stores/useDataStore';
import { useUIStore } from '@/stores/useUIStore';
import { computeMonthlyProgress, getDayStatusHelper } from '@/lib/streakEngine';
import { STREAK_MILESTONES } from '@/lib/gamification';
import {
  formatDurationMinutes, formatIndonesianDate, formatMonthYear, getMonthGridKeys,
} from '@/utils/date';
import { createId } from '@/utils/id';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Textarea } from '@/components/ui/Input';

const WEEKDAYS = ['SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB', 'MIN'];

function circleStyle(status: string, isSelected: boolean, isToday: boolean): string {
  const base = 'relative flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border-2 text-xs sm:text-sm font-extrabold transition';
  const sel = isSelected ? ' ring-2 ring-offset-2 ring-[#182058] dark:ring-[#A2D6FD] dark:ring-offset-[#1F2644] scale-105' : '';
  const tod = isToday ? ' shadow-[0_0_0_3px_rgba(118,181,252,0.45)]' : '';
  switch (status) {
    case 'active':
      return `${base} bg-[#54C295] border-[#3BA67B] text-white${sel}${tod}`;
    case 'partial':
      return `${base} bg-[#FCCE8E] border-[#E4A74F] text-[#182058]${sel}${tod}`;
    case 'missed':
      return `${base} bg-[#F59B9F] border-[#DD7378] text-white${sel}${tod}`;
    case 'rest':
      return `${base} bg-[#A2D6FD] border-[#66ABF8] text-[#182058]${sel}${tod}`;
    case 'today':
      return `${base} bg-white dark:bg-[#232D52] border-[#76B5FC] text-[#182058] dark:text-white${sel}${tod}`;
    default:
      return `${base} bg-[#F0F3FA] dark:bg-[#262F52] border-transparent text-[#8B95BA]${sel}`;
  }
}

export const StreakCalendarPage: React.FC = () => {
  const streak = useStreak();
  const settings = useDataStore((s) => s.settings);
  const updateSettings = useDataStore((s) => s.updateSettings);
  const freezes = useDataStore((s) => s.streakFreezes);
  const useStreakFreeze = useDataStore((s) => s.useStreakFreeze);
  const notes = useDataStore((s) => s.notes);
  const saveNote = useDataStore((s) => s.saveNote);
  const pushToast = useUIStore((s) => s.pushToast);

  const todayParts = streak.todayKey.split('-').map(Number);
  const [viewYear, setViewYear] = useState(todayParts[0]);
  const [viewMonth0, setViewMonth0] = useState(todayParts[1] - 1);
  const [selectedKey, setSelectedKey] = useState(streak.todayKey);
  const [expanded, setExpanded] = useState(false);

  const grid = useMemo(() => getMonthGridKeys(viewYear, viewMonth0), [viewYear, viewMonth0]);
  const monthProg = useMemo(
    () => computeMonthlyProgress(viewYear, viewMonth0, streak.dayMap, streak.todayKey),
    [viewYear, viewMonth0, streak.dayMap, streak.todayKey]
  );

  const selectedInfo = useMemo(
    () => getDayStatusHelper(selectedKey, streak.dayMap, streak.todayKey),
    [selectedKey, streak.dayMap, streak.todayKey]
  );

  const linkedJournal = notes.find((n) => n.isJournal && n.dateKey === selectedKey);
  const [learned, setLearned] = useState(linkedJournal?.journalLearned || '');
  const [difficulties, setDifficulties] = useState(linkedJournal?.journalDifficulties || '');
  const [nextGoals, setNextGoals] = useState(linkedJournal?.journalNextGoals || '');

  const selectDay = (key: string) => {
    setSelectedKey(key);
    const j = notes.find((n) => n.isJournal && n.dateKey === key);
    setLearned(j?.journalLearned || '');
    setDifficulties(j?.journalDifficulties || '');
    setNextGoals(j?.journalNextGoals || '');
  };

  const shiftMonth = (delta: number) => {
    const dt = new Date(Date.UTC(viewYear, viewMonth0 + delta, 1));
    setViewYear(dt.getUTCFullYear());
    setViewMonth0(dt.getUTCMonth());
  };

  const handleSaveJournal = async () => {
    const now = new Date().toISOString();
    await saveNote({
      id: linkedJournal?.id || createId('note'),
      userId: '',
      title: `Jurnal ${formatIndonesianDate(selectedKey)}`,
      content: `**Yang dipelajari:**\n${learned || '-'}\n\n**Kesulitan:**\n${difficulties || '-'}\n\n**Target berikutnya:**\n${nextGoals || '-'}`,
      folderId: linkedJournal?.folderId ?? null,
      subjectId: linkedJournal?.subjectId ?? null,
      taskId: null,
      dateKey: selectedKey,
      isJournal: true,
      journalLearned: learned,
      journalDifficulties: difficulties,
      journalNextGoals: nextGoals,
      tags: ['jurnal', 'streak'],
      pinned: false,
      favorite: false,
      archived: false,
      createdAt: linkedJournal?.createdAt || now,
      updatedAt: now,
    });
    pushToast({ title: 'Jurnal harian tersimpan', description: `Terhubung ke ${formatIndonesianDate(selectedKey)}.`, variant: 'success' });
  };

  const handleFreeze = async () => {
    const res = await useStreakFreeze(selectedKey, 'Hari istirahat terencana');
    pushToast({ title: res.ok ? 'Streak Freeze Aktif' : 'Freeze belum bisa dipakai', description: res.message, variant: res.ok ? 'success' : 'warning' });
  };

  const remainingFreeze = Math.max(0, settings.streakFreezeAvailable - freezes.length);

  // 14-day SVG bar chart data
  const chartDays = useMemo(() => {
    const arr: { key: string; label: string; minutes: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const [y, m, d] = streak.todayKey.split('-').map(Number);
      const dt = new Date(Date.UTC(y, m - 1, d - i));
      const key = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
      arr.push({ key, label: String(dt.getUTCDate()), minutes: streak.dayMap.get(key)?.studyMinutes ?? 0 });
    }
    return arr;
  }, [streak]);
  const maxMin = Math.max(settings.streakDailyTargetMinutes, ...chartDays.map((d) => d.minutes), 1);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#182058] dark:text-[#E8ECFA] flex items-center gap-2">
            <Flame className="h-6 w-6 text-[#E88D38]" /> Kalender Streak Tugasin
          </h1>
          <p className="text-xs sm:text-sm text-[#5A648E] dark:text-[#AAB4DA]">
            Minimal {settings.streakDailyTargetMinutes} menit aktivitas belajar tervalidasi per hari untuk menyalakan streak.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-[#5A648E] dark:text-[#AAB4DA] flex items-center gap-1.5">
            Target:
            <select
              value={settings.streakDailyTargetMinutes}
              onChange={(e) => void updateSettings({ streakDailyTargetMinutes: Number(e.target.value) })}
              className="rounded-xl border border-[#D4DDF8] dark:border-[#3A4674] bg-white dark:bg-[#1F2644] px-2 py-1 text-xs font-bold"
            >
              {[10, 15, 25, 30, 45, 60, 90].map((v) => <option key={v} value={v}>{v} mnt</option>)}
            </select>
          </label>
          <Button variant="secondary" size="sm" icon={expanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />} onClick={() => setExpanded((e) => !e)}>
            {expanded ? 'Ringkas' : 'Layar Penuh'}
          </Button>
        </div>
      </div>

      {/* Header Summary */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: 'Streak Saat Ini', val: `${streak.currentStreak} hari`, icon: <Flame className="h-4 w-4 text-[#E88D38]" /> },
          { label: 'Terpanjang', val: `${streak.longestStreak} hari`, icon: <Trophy className="h-4 w-4 text-[#D99B26]" /> },
          { label: 'Total Hari Aktif', val: `${streak.totalActiveDays} hari`, icon: <CalendarDays className="h-4 w-4 text-[#5B8FE0]" /> },
          { label: 'Konsistensi 7 Hr', val: `${streak.weeklyConsistencyPercent}%`, icon: <Sparkles className="h-4 w-4 text-[#6CC5A7]" /> },
          { label: 'Sisa Freeze', val: `${remainingFreeze}x`, icon: <Shield className="h-4 w-4 text-[#76B5FC]" /> },
        ].map((item) => (
          <div key={item.label} className="card-glass rounded-3xl p-3.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#6B759E] dark:text-[#9CA8CF]">
              <span>{item.label}</span>
              {item.icon}
            </div>
            <p className="mt-1 font-display text-lg font-extrabold text-[#182058] dark:text-[#E8ECFA]">{item.val}</p>
          </div>
        ))}
      </div>

      {/* Main Grid: Calendar + Selected Date Detail */}
      <div className={`grid gap-5 ${expanded ? 'grid-cols-1' : 'lg:grid-cols-3'}`}>
        <div className={`card-glass rounded-3xl p-4 sm:p-6 ${expanded ? '' : 'lg:col-span-2'}`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-extrabold">{formatMonthYear(viewYear, viewMonth0)}</h2>
            <div className="flex items-center gap-1.5">
              <Button variant="ghost" size="sm" onClick={() => { setViewYear(todayParts[0]); setViewMonth0(todayParts[1] - 1); selectDay(streak.todayKey); }}>
                Hari Ini
              </Button>
              <button type="button" aria-label="Bulan sebelumnya" onClick={() => shiftMonth(-1)} className="rounded-xl p-1.5 hover:bg-[#EFF4FF] dark:hover:bg-[#2A3359]">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button type="button" aria-label="Bulan berikutnya" onClick={() => shiftMonth(1)} className="rounded-xl p-1.5 hover:bg-[#EFF4FF] dark:hover:bg-[#2A3359]">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 mb-2 text-center">
            {WEEKDAYS.map((wDay) => (
              <div key={wDay} className="text-[10px] font-extrabold tracking-wide text-[#7A84AD] dark:text-[#94A0C9]">{wDay}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-2.5 gap-x-1 place-items-center">
            {grid.map((cell) => {
              const info = getDayStatusHelper(cell.dateKey, streak.dayMap, streak.todayKey);
              const dayNum = Number(cell.dateKey.split('-')[2]);
              const isToday = cell.dateKey === streak.todayKey;
              const isSelected = cell.dateKey === selectedKey;
              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => selectDay(cell.dateKey)}
                  title={`${cell.dateKey}: ${info.studyMinutes} mnt (${info.status})`}
                  className={`${circleStyle(info.status, isSelected, isToday)} ${cell.inMonth ? '' : 'opacity-35'}`}
                >
                  {dayNum}
                  {info.journalCount > 0 && (
                    <span className="absolute -bottom-0.5 right-0 h-2.5 w-2.5 rounded-full bg-[#76B5FC] border border-white" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Legenda */}
          <div className="mt-5 flex flex-wrap items-center gap-3 text-[11px] font-bold text-[#5A648E] dark:text-[#AAB4DA]">
            <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-[#54C295]" /> Target Tercapai</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-[#FCCE8E]" /> Sebagian</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-[#F59B9F]" /> Terlewat</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-[#A2D6FD]" /> Freeze / Istirahat</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-[#E6EAF5]" /> Mendatang</span>
          </div>

          {/* Monthly Consistency Progress */}
          <div className="mt-4 pt-4 border-t border-[#E6ECFC] dark:border-[#303B66]">
            <div className="flex justify-between text-xs font-bold mb-1.5">
              <span>Progres Bulan Ini ({monthProg.activeDays} hari aktif, {formatDurationMinutes(monthProg.totalMinutes)})</span>
              <span>{monthProg.consistencyPercent}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-[#E5ECFC] dark:bg-[#2B3459] overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-[#76B5FC] to-[#54C295] transition-all duration-700" style={{ width: `${monthProg.consistencyPercent}%` }} />
            </div>
          </div>
        </div>

        {/* Selected Date Detail Panel + Journal */}
        <div className="card-glass rounded-3xl p-4 sm:p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#7A84AD]">Detail Tanggal</p>
              <h3 className="font-display text-base font-extrabold">{formatIndonesianDate(selectedKey, { withWeekday: true })}</h3>
            </div>
            <Badge tone={
              selectedInfo.status === 'active' ? 'green' :
              selectedInfo.status === 'partial' ? 'yellow' :
              selectedInfo.status === 'missed' ? 'red' :
              selectedInfo.status === 'rest' ? 'blue' : 'gray'
            }>
              {selectedInfo.status === 'active' ? 'Aktif' :
               selectedInfo.status === 'partial' ? 'Sebagian' :
               selectedInfo.status === 'missed' ? 'Terlewat' :
               selectedInfo.status === 'rest' ? 'Freeze' :
               selectedInfo.status === 'today' ? 'Hari Ini' : 'Belum Dievaluasi'}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-2xl bg-[#F4F7FF] dark:bg-[#252E52] p-3">
              <p className="text-[#6B759E] dark:text-[#9CA8CF] font-semibold">Waktu Belajar</p>
              <p className="font-display text-base font-extrabold mt-0.5">{selectedInfo.studyMinutes} mnt</p>
            </div>
            <div className="rounded-2xl bg-[#F4F7FF] dark:bg-[#252E52] p-3">
              <p className="text-[#6B759E] dark:text-[#9CA8CF] font-semibold">Pomodoro</p>
              <p className="font-display text-base font-extrabold mt-0.5">{selectedInfo.pomodoroSessions} sesi</p>
            </div>
            <div className="rounded-2xl bg-[#F4F7FF] dark:bg-[#252E52] p-3">
              <p className="text-[#6B759E] dark:text-[#9CA8CF] font-semibold">Tugas Selesai</p>
              <p className="font-display text-base font-extrabold mt-0.5">{selectedInfo.tasksCompleted}</p>
            </div>
            <div className="rounded-2xl bg-[#F4F7FF] dark:bg-[#252E52] p-3">
              <p className="text-[#6B759E] dark:text-[#9CA8CF] font-semibold">XP Didapat</p>
              <p className="font-display text-base font-extrabold mt-0.5">+{selectedInfo.xpEarned}</p>
            </div>
          </div>

          {selectedKey <= streak.todayKey && selectedInfo.status !== 'active' && !selectedInfo.hasFreeze && (
            <Button variant="secondary" size="sm" className="w-full" icon={<Shield className="h-4 w-4" />} onClick={() => void handleFreeze()}>
              Gunakan Streak Freeze ({remainingFreeze} tersisa)
            </Button>
          )}

          <div className="border-t border-[#E6ECFC] dark:border-[#303B66] pt-3 space-y-2.5">
            <h4 className="font-display text-sm font-extrabold flex items-center gap-1.5">
              <NotebookPen className="h-4 w-4 text-[#5B8FE0]" /> Jurnal Belajar Harian
            </h4>
            <Textarea label="Apa yang dipelajari hari ini?" rows={2} value={learned} onChange={(e) => setLearned(e.target.value)} placeholder="Catat poin penting yang kamu kuasai..." />
            <Textarea label="Ada kesulitan?" rows={2} value={difficulties} onChange={(e) => setDifficulties(e.target.value)} placeholder="Bagian mana yang perlu diulang?" />
            <Textarea label="Target belajar berikutnya" rows={2} value={nextGoals} onChange={(e) => setNextGoals(e.target.value)} placeholder="Langkah kecil untuk besok..." />
            <Button size="sm" className="w-full" onClick={() => void handleSaveJournal()}>
              Simpan Jurnal Tanggal Ini
            </Button>
          </div>
        </div>
      </div>

      {/* 14-day Chart & Milestones */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="card-glass rounded-3xl p-5">
          <h3 className="font-display text-base font-extrabold mb-1">Menit Belajar 14 Hari Terakhir</h3>
          <p className="text-xs text-[#6B759E] dark:text-[#9CA8CF] mb-4">
            Rata-rata hari aktif: {streak.averageStudyMinutes} mnt • Hari terbaik: {streak.bestStudyDay ? `${streak.bestStudyDay.date} (${streak.bestStudyDay.minutes} mnt)` : 'Belum ada data'}
          </p>
          <svg viewBox="0 0 420 150" className="w-full h-40">
            <line x1="0" y1={120 - (settings.streakDailyTargetMinutes / maxMin) * 100} x2="420" y2={120 - (settings.streakDailyTargetMinutes / maxMin) * 100} stroke="#E8AE5A" strokeDasharray="4 4" strokeWidth="1.5" />
            {chartDays.map((d, i) => {
              const h = Math.max(4, Math.round((d.minutes / maxMin) * 100));
              const x = i * 30 + 6;
              return (
                <g key={d.key}>
                  <rect
                    x={x}
                    y={120 - h}
                    width="18"
                    height={h}
                    rx="6"
                    fill={d.minutes >= settings.streakDailyTargetMinutes ? '#54C295' : d.minutes > 0 ? '#FCCE8E' : '#DCE4FA'}
                  >
                    <title>{`${d.key}: ${d.minutes} menit`}</title>
                  </rect>
                  <text x={x + 9} y="138" textAnchor="middle" fontSize="10" fill="#6B759E" fontWeight="700">{d.label}</text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="card-glass rounded-3xl p-5">
          <h3 className="font-display text-base font-extrabold mb-3 flex items-center gap-2">
            <Award className="h-5 w-5 text-[#E3A64F]" /> Milestone Streak
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {STREAK_MILESTONES.map((ms) => {
              const unlocked = streak.longestStreak >= ms.days;
              const pct = Math.min(100, Math.round((streak.longestStreak / ms.days) * 100));
              return (
                <div key={ms.id} className={`rounded-2xl border p-3 ${unlocked ? 'border-[#6CC5A7] bg-[#EFFBF6] dark:bg-[#1E3B33]' : 'border-[#E1E7FA] dark:border-[#343F6A] bg-[#F8FAFF] dark:bg-[#232C4E]'}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold">{ms.days} Hari</span>
                    <Badge tone={unlocked ? 'green' : 'gray'}>{unlocked ? 'Terbuka' : `+${ms.xpReward} XP`}</Badge>
                  </div>
                  <p className="mt-1 text-[11px] font-bold">{ms.title}</p>
                  <div className="mt-2 h-1.5 rounded-full bg-[#DFE6FA] dark:bg-[#313B66] overflow-hidden">
                    <div className="h-full rounded-full bg-[#54C295]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* History Periods */}
      <div className="card-glass rounded-3xl p-5">
        <h3 className="font-display text-base font-extrabold mb-2">Riwayat Periode Streak</h3>
        {streak.historyPeriods.length === 0 ? (
          <p className="text-xs text-[#6B759E] dark:text-[#9CA8CF]">Belum ada riwayat streak. Selesaikan {settings.streakDailyTargetMinutes} menit belajar hari ini untuk memulai periode pertamamu!</p>
        ) : (
          <div className="space-y-2">
            {streak.historyPeriods.map((p, i) => (
              <div key={`${p.startDate}-${i}`} className="flex items-center justify-between rounded-2xl bg-[#F4F7FF] dark:bg-[#252E52] px-4 py-2.5 text-xs">
                <span className="font-bold">{formatIndonesianDate(p.startDate)} — {formatIndonesianDate(p.endDate)}</span>
                <Badge tone={p.active ? 'green' : 'gray'}>{p.length} hari {p.active ? '(Aktif)' : ''}</Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
