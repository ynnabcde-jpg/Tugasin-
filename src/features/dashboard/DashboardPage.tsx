import React, { useMemo, useState } from 'react';
import {
  ArrowDown, ArrowUp, BookOpen, CalendarClock, CheckCircle2, Clock, Eye, EyeOff,
  NotebookPen, Plus, SlidersHorizontal, Sparkles, Timer, Trophy,
} from 'lucide-react';
import { BentoCard, CountUpNumber, StaggerContainer } from '@/components/animation/MotionPrimitives';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { useAuthStore } from '@/stores/useAuthStore';
import { useDataStore } from '@/stores/useDataStore';
import { useUIStore } from '@/stores/useUIStore';
import { useStreak } from '@/hooks/useStreak';
import { computeLevelFromXP, getTotalXP } from '@/lib/gamification';
import {
  formatDurationMinutes, formatIndonesianDate, formatTimeDisplay, getDaysRemainingLabel,
  getGreetingByHour, toDateKey,
} from '@/utils/date';
import { DashboardStreakCard } from '@/features/streak/DashboardStreakCard';

export const DashboardPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const tasks = useDataStore((s) => s.tasks);
  const subjects = useDataStore((s) => s.subjects);
  const sessions = useDataStore((s) => s.studySessions);
  const xpTransactions = useDataStore((s) => s.xpTransactions);
  const settings = useDataStore((s) => s.settings);
  const updateSettings = useDataStore((s) => s.updateSettings);
  const toggleTaskComplete = useDataStore((s) => s.toggleTaskComplete);
  const setRoute = useUIStore((s) => s.setRoute);
  const streak = useStreak();
  const [customizeOpen, setCustomizeOpen] = useState(false);

  const todayKey = toDateKey(new Date(), settings.timezone);
  const totalXp = getTotalXP(xpTransactions);
  const levelInfo = computeLevelFromXP(totalXp);

  const activeTasks = useMemo(() => tasks.filter((t) => !t.archived), [tasks]);
  const completedCount = activeTasks.filter((t) => t.status === 'done').length;
  const dueTodayCount = activeTasks.filter((t) => t.deadline === todayKey && t.status !== 'done').length;
  const overdueCount = activeTasks.filter((t) => t.status === 'overdue').length;

  const upcomingDeadlines = useMemo(
    () =>
      activeTasks
        .filter((t) => t.status !== 'done' && t.deadline)
        .sort((a, b) => (a.deadline || '').localeCompare(b.deadline || ''))
        .slice(0, 5),
    [activeTasks]
  );

  const todayWeekday = new Date().getDay() === 0 ? 7 : new Date().getDay();
  const todayClasses = useMemo(
    () =>
      subjects
        .flatMap((sub) =>
          sub.schedules
            .filter((sc) => sc.dayOfWeek === todayWeekday)
            .map((sc) => ({
              id: `${sub.id}-${sc.id}`,
              subject: sub.name,
              color: sub.color,
              startTime: sc.startTime,
              endTime: sc.endTime,
              room: sc.room || sub.classroom,
            }))
        )
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [subjects, todayWeekday]
  );

  const subjectMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);

  const sortedWidgets = useMemo(
    () => [...settings.dashboardWidgets].sort((a, b) => a.order - b.order),
    [settings.dashboardWidgets]
  );

  const moveWidget = (id: string, dir: -1 | 1) => {
    const arr = [...sortedWidgets];
    const idx = arr.findIndex((w) => w.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= arr.length) return;
    const tmp = arr[idx];
    arr[idx] = arr[target];
    arr[target] = tmp;
    void updateSettings({ dashboardWidgets: arr.map((w, i) => ({ ...w, order: i })) });
  };

  const toggleWidgetVis = (id: string) => {
    void updateSettings({
      dashboardWidgets: sortedWidgets.map((w) => (w.id === id ? { ...w, visible: !w.visible } : w)),
    });
  };

  const renderWidget = (id: string) => {
    switch (id) {
      case 'streak':
        return <DashboardStreakCard key="streak" />;

      case 'overview':
        return (
          <div key="overview" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'Total Tugas Aktif', value: activeTasks.length, icon: <CheckCircle2 className="h-4 w-4 text-[#5B8FE0]" />, tone: 'bg-[#EEF5FF] dark:bg-[#223456]' },
              { label: 'Deadline Hari Ini', value: dueTodayCount, icon: <Clock className="h-4 w-4 text-[#E39A3B]" />, tone: 'bg-[#FFF5E5] dark:bg-[#423522]' },
              { label: 'Tugas Selesai', value: completedCount, icon: <CheckCircle2 className="h-4 w-4 text-[#42AE82]" />, tone: 'bg-[#E9F9F2] dark:bg-[#1E3D34]' },
              { label: 'Terlewat', value: overdueCount, icon: <CalendarClock className="h-4 w-4 text-[#D95B63]" />, tone: 'bg-[#FDECEF] dark:bg-[#4A252E]' },
            ].map((stat) => (
              <BentoCard key={stat.label} hoverable onClick={() => setRoute('tasks')}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#5A648E] dark:text-[#AAB4DA]">{stat.label}</span>
                  <span className={`rounded-xl p-1.5 ${stat.tone}`}>{stat.icon}</span>
                </div>
                <p className="mt-2 font-display text-2xl font-extrabold text-[#182058] dark:text-[#E8ECFA]">
                  <CountUpNumber value={stat.value} />
                </p>
              </BentoCard>
            ))}
          </div>
        );

      case 'schedule':
        return (
          <BentoCard key="schedule" className="h-full">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-base font-extrabold flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#5B8FE0]" /> Jadwal Hari Ini
              </h3>
              <button type="button" onClick={() => setRoute('subjects')} className="text-xs font-bold text-[#3C7AD4] dark:text-[#A2D6FD] hover:underline">
                Atur Mapel
              </button>
            </div>
            {todayClasses.length === 0 ? (
              <div className="rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] p-4 text-center">
                <p className="text-xs font-bold text-[#5A648E] dark:text-[#AAB4DA]">Belum ada jadwal pelajaran hari ini.</p>
                <Button variant="secondary" size="sm" className="mt-2.5" onClick={() => setRoute('subjects')}>
                  Tambah Mata Pelajaran
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                {todayClasses.map((c) => (
                  <div key={c.id} className="flex items-center gap-3 rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] px-3 py-2.5">
                    <span className="h-8 w-1.5 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs sm:text-sm font-extrabold">{c.subject}</p>
                      <p className="text-[11px] text-[#6B759E] dark:text-[#9CA8CF]">
                        {formatTimeDisplay(c.startTime, settings.timeFormat)} – {formatTimeDisplay(c.endTime, settings.timeFormat)}
                        {c.room ? ` • ${c.room}` : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </BentoCard>
        );

      case 'deadlines':
        return (
          <BentoCard key="deadlines" className="h-full">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-base font-extrabold flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-[#E39A3B]" /> Deadline Terdekat
              </h3>
              <button type="button" onClick={() => setRoute('tasks')} className="text-xs font-bold text-[#3C7AD4] dark:text-[#A2D6FD] hover:underline">
                Lihat Semua
              </button>
            </div>
            {upcomingDeadlines.length === 0 ? (
              <div className="rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] p-4 text-center">
                <p className="text-xs font-bold text-[#5A648E] dark:text-[#AAB4DA]">Belum ada deadline terdekat. Santai tapi tetap siap!</p>
                <Button variant="primary" size="sm" className="mt-2.5" icon={<Plus className="h-3.5 w-3.5" />} onClick={() => setRoute('tasks')}>
                  Buat Tugas Baru
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                {upcomingDeadlines.map((t) => {
                  const sub = t.subjectId ? subjectMap.get(t.subjectId) : null;
                  return (
                    <div key={t.id} className="flex items-center gap-2.5 rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] px-3 py-2.5">
                      <input
                        type="checkbox"
                        checked={t.status === 'done'}
                        onChange={() => void toggleTaskComplete(t.id)}
                        aria-label={`Tandai selesai ${t.title}`}
                        className="h-4 w-4 rounded accent-[#49BA8D]"
                      />
                      <button type="button" onClick={() => setRoute('tasks', t.id)} className="min-w-0 flex-1 text-left">
                        <p className="truncate text-xs sm:text-sm font-extrabold">{t.title}</p>
                        <p className="text-[11px] text-[#6B759E] dark:text-[#9CA8CF]">{sub?.name || 'Umum'}</p>
                      </button>
                      <Badge tone={t.status === 'overdue' ? 'red' : t.deadline === todayKey ? 'yellow' : 'blue'}>
                        {t.deadline ? getDaysRemainingLabel(t.deadline, todayKey) : ''}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </BentoCard>
        );

      case 'progress':
        return (
          <BentoCard key="progress">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-base font-extrabold flex items-center gap-2">
                <Trophy className="h-4 w-4 text-[#E3A64F]" /> Level & Progres Harian
              </h3>
              <button type="button" onClick={() => setRoute('achievements')} className="text-xs font-bold text-[#3C7AD4] dark:text-[#A2D6FD] hover:underline">
                Pencapaian
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div>
                <p className="font-display text-lg font-extrabold">Level {levelInfo.level} — {levelInfo.title}</p>
                <p className="text-xs text-[#6B759E] dark:text-[#9CA8CF]">Total {totalXp} XP ({levelInfo.currentLevelXp}/{levelInfo.nextLevelXp} ke level berikutnya)</p>
              </div>
              <Badge tone="lavender">Belajar hari ini: {formatDurationMinutes(streak.todaySummary.studyMinutes)}</Badge>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#E5ECFC] dark:bg-[#2B3459] overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-[#9DB3F2] to-[#76B5FC] transition-all duration-700" style={{ width: `${levelInfo.progressPercent}%` }} />
            </div>
          </BentoCard>
        );

      case 'quick_actions':
        return (
          <BentoCard key="quick_actions">
            <h3 className="font-display text-base font-extrabold mb-3">Aksi Cepat</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { label: 'Tambah Tugas', icon: <Plus className="h-4 w-4" />, route: 'tasks' as const, cls: 'bg-[#EBF4FF] dark:bg-[#233963] text-[#1D4E89] dark:text-[#A2D6FD]' },
                { label: 'Mulai Pomodoro', icon: <Timer className="h-4 w-4" />, route: 'pomodoro' as const, cls: 'bg-[#FFF3DC] dark:bg-[#443522] text-[#8B590F] dark:text-[#FCCE8E]' },
                { label: 'Tulis Catatan', icon: <NotebookPen className="h-4 w-4" />, route: 'notes' as const, cls: 'bg-[#ECEEFF] dark:bg-[#2E3461] text-[#394287] dark:text-[#CDCFF6]' },
                { label: 'Tanya Tugasin AI', icon: <Sparkles className="h-4 w-4" />, route: 'ai' as const, cls: 'bg-[#E3F6EE] dark:bg-[#1D4438] text-[#1C6B4D] dark:text-[#7CD7B3]' },
              ].map((qa) => (
                <button
                  key={qa.label}
                  type="button"
                  onClick={() => setRoute(qa.route)}
                  className={`tugasin-press flex items-center justify-center gap-2 rounded-2xl px-3 py-3 text-xs font-extrabold ${qa.cls}`}
                >
                  {qa.icon} {qa.label}
                </button>
              ))}
            </div>
          </BentoCard>
        );

      case 'recent':
        return (
          <BentoCard key="recent">
            <h3 className="font-display text-base font-extrabold mb-3">Aktivitas Belajar Terbaru</h3>
            {sessions.length === 0 ? (
              <p className="text-xs text-[#6B759E] dark:text-[#9CA8CF]">Belum ada sesi belajar tercatat. Mulai Pomodoro atau catat sesi belajar pertamamu di Study Planner.</p>
            ) : (
              <div className="space-y-2">
                {sessions.slice(0, 4).map((sess) => (
                  <div key={sess.id} className="flex items-center justify-between rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] px-3 py-2 text-xs">
                    <span className="font-bold truncate">{sess.notes || `Sesi belajar (${sess.source})`}</span>
                    <Badge tone="green">{sess.durationMinutes} mnt</Badge>
                  </div>
                ))}
              </div>
            )}
          </BentoCard>
        );

      default:
        return null;
    }
  };

  return (
    <StaggerContainer className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-[#6B759E] dark:text-[#9CA8CF]">
            {formatIndonesianDate(todayKey, { withWeekday: true })}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#182058] dark:text-[#E8ECFA]">
            {getGreetingByHour()}, {user?.name || 'Pelajar'}!
          </h1>
          <p className="text-xs sm:text-sm text-[#5A648E] dark:text-[#AAB4DA]">
            Urus Tugas, Atur Waktu, Raih Prestasi!
          </p>
        </div>
        <Button variant="secondary" size="sm" icon={<SlidersHorizontal className="h-4 w-4" />} onClick={() => setCustomizeOpen(true)}>
          Atur Dashboard
        </Button>
      </div>

      {/* Render Bento Grid — pairing Schedule + Deadlines nicely when both visible */}
      <div className="space-y-4">
        {sortedWidgets
          .filter((w) => w.visible)
          .map((w) => renderWidget(w.id))}
      </div>

      <Modal open={customizeOpen} onClose={() => setCustomizeOpen(false)} title="Atur Widget Dashboard" subtitle="Urutkan atau tampilkan bagian yang paling kamu butuhkan.">
        <div className="space-y-2">
          {sortedWidgets.map((w, i) => (
            <div key={w.id} className="flex items-center justify-between rounded-2xl bg-[#F4F7FF] dark:bg-[#252E52] px-3 py-2.5">
              <span className="text-xs font-extrabold">{w.label}</span>
              <div className="flex items-center gap-1">
                <button type="button" disabled={i === 0} onClick={() => moveWidget(w.id, -1)} className="rounded-lg p-1 hover:bg-white dark:hover:bg-[#313B66] disabled:opacity-30" aria-label="Naikkan widget">
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button type="button" disabled={i === sortedWidgets.length - 1} onClick={() => moveWidget(w.id, 1)} className="rounded-lg p-1 hover:bg-white dark:hover:bg-[#313B66] disabled:opacity-30" aria-label="Turunkan widget">
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => toggleWidgetVis(w.id)} className="rounded-lg p-1 hover:bg-white dark:hover:bg-[#313B66]" aria-label="Tampilkan atau sembunyikan widget">
                  {w.visible ? <Eye className="h-3.5 w-3.5 text-[#3B82D6]" /> : <EyeOff className="h-3.5 w-3.5 text-[#8E98BD]" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      </Modal>
    </StaggerContainer>
  );
};
