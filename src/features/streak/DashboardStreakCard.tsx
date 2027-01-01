import React from 'react';
import { CalendarDays, Flame, Shield, Trophy, ChevronRight } from 'lucide-react';
import { BentoCard, AnimatedProgressRing, CountUpNumber } from '@/components/animation/MotionPrimitives';
import { Badge } from '@/components/ui/Badge';
import { useStreak } from '@/hooks/useStreak';
import { useDataStore } from '@/stores/useDataStore';
import { useUIStore } from '@/stores/useUIStore';
import { addDaysToKey, formatDurationMinutes } from '@/utils/date';
import { computeMonthlyProgress } from '@/lib/streakEngine';

const DAY_LABELS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function dotClass(status: string): string {
  switch (status) {
    case 'active':
      return 'bg-[#54C295] text-white border-[#3BA67B]';
    case 'partial':
      return 'bg-[#FCCE8E] text-[#182058] border-[#E8AE5A]';
    case 'missed':
      return 'bg-[#F3969A] text-white border-[#DC7277]';
    case 'rest':
      return 'bg-[#A2D6FD] text-[#182058] border-[#76B5FC]';
    case 'today':
      return 'bg-white dark:bg-[#1F2644] text-[#182058] dark:text-white border-[#76B5FC] ring-2 ring-[#76B5FC]/40';
    default:
      return 'bg-[#EEF1F8] dark:bg-[#2A3359] text-[#8E98BD] border-transparent';
  }
}

export const DashboardStreakCard: React.FC = () => {
  const streak = useStreak();
  const settings = useDataStore((s) => s.settings);
  const freezes = useDataStore((s) => s.streakFreezes);
  const setRoute = useUIStore((s) => s.setRoute);

  const now = new Date();
  const monthProg = computeMonthlyProgress(now.getFullYear(), now.getMonth(), streak.dayMap, streak.todayKey);
  const remainingFreeze = Math.max(0, settings.streakFreezeAvailable - freezes.length);

  // 7 hari terakhir (Sen-Min dinamis 7 hari mundur)
  const miniDays = Array.from({ length: 7 }, (_, i) => {
    const key = addDaysToKey(streak.todayKey, i - 6);
    const info = streak.dayMap.get(key);
    const [y, m, d] = key.split('-').map(Number);
    const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    const label = DAY_LABELS[wd === 0 ? 6 : wd - 1];
    return { key, label, dayNum: d, status: info?.status ?? 'future', isToday: key === streak.todayKey };
  });

  return (
    <BentoCard
      className="relative overflow-hidden border-[#DCE4FB] bg-gradient-to-br from-[#F3F8FF] via-white to-[#FFF7EC] dark:from-[#1F2848] dark:via-[#1F2644] dark:to-[#2A2644]"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <AnimatedProgressRing
            progress={streak.todaySummary.progressRatio}
            size={84}
            strokeWidth={8}
            color={streak.todaySummary.status === 'active' ? '#49BA8D' : '#76B5FC'}
          >
            <Flame className={`h-5 w-5 ${streak.currentStreak > 0 ? 'text-[#E88D38]' : 'text-[#8E98BD]'}`} />
            <span className="font-display text-sm font-extrabold leading-none mt-0.5">
              <CountUpNumber value={streak.currentStreak} />
            </span>
          </AnimatedProgressRing>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[#182058] dark:text-[#E8ECFA]">
                Tugasin Streak
              </h2>
              <Badge tone={streak.todaySummary.status === 'active' ? 'green' : 'yellow'}>
                {streak.todaySummary.status === 'active' ? 'Target Hari Ini Beres' : `Target ${settings.streakDailyTargetMinutes} mnt/hari`}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-[#5A648E] dark:text-[#AAB4DA]">
              {streak.currentStreak > 0
                ? `Mantap! Kamu sudah konsisten ${streak.currentStreak} hari berturut-turut.`
                : streak.todaySummary.studyMinutes > 0
                ? `Hari ini baru ${streak.todaySummary.studyMinutes} dari ${settings.streakDailyTargetMinutes} menit. Sedikit lagi!`
                : 'Belum ada sesi belajar tercatat hari ini. Mulai 1 sesi fokus yuk!'}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] font-bold text-[#444E7A] dark:text-[#C5CEEC]">
              <span className="inline-flex items-center gap-1"><Trophy className="h-3.5 w-3.5 text-[#E3A64F]" /> Terpanjang: {streak.longestStreak} hr</span>
              <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5 text-[#5B8FE0]" /> Aktif bulan ini: {monthProg.activeDays} hr</span>
              <span className="inline-flex items-center gap-1"><Shield className="h-3.5 w-3.5 text-[#6CC5A7]" /> Freeze: {remainingFreeze}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start sm:items-end gap-2.5 shrink-0">
          {/* Mini 7-day circular streak strip */}
          <div className="flex items-center gap-1.5" aria-label="Ringkasan streak 7 hari terakhir">
            {miniDays.map((d) => (
              <div key={d.key} className="flex flex-col items-center gap-1">
                <span className="text-[9px] font-bold text-[#7A84AD] dark:text-[#96A2CC]">{d.label}</span>
                <span
                  title={`${d.key} — ${d.status}`}
                  className={`flex h-7 w-7 items-center justify-center rounded-full border text-[10px] font-extrabold ${dotClass(d.status)} ${d.isToday ? 'ring-2 ring-[#76B5FC]/50' : ''}`}
                >
                  {d.dayNum}
                </span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-bold text-[#5A648E] dark:text-[#AAB4DA]">
              Hari ini: {formatDurationMinutes(streak.todaySummary.studyMinutes)}
            </span>
            <button
              type="button"
              onClick={() => setRoute('streak')}
              className="inline-flex items-center gap-1 rounded-xl bg-[#182058] dark:bg-[var(--color-primary)] px-3 py-1.5 text-xs font-extrabold text-white dark:text-[#182058] hover:opacity-90 transition"
            >
              Kalender Streak <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Progress bar bulanan */}
      <div className="mt-4 pt-3 border-t border-[#E4EBFC] dark:border-[#303B66]">
        <div className="flex items-center justify-between text-[11px] font-bold text-[#5A648E] dark:text-[#AAB4DA] mb-1">
          <span>Konsistensi Bulan Ini ({monthProg.activeDays}/{Math.max(1, monthProg.evaluatedDays)} hari dievaluasi)</span>
          <span>{monthProg.consistencyPercent}%</span>
        </div>
        <div className="h-2 w-full rounded-full bg-[#E5ECFC] dark:bg-[#2B3459] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#76B5FC] to-[#54C295] transition-all duration-700"
            style={{ width: `${monthProg.consistencyPercent}%` }}
          />
        </div>
      </div>
    </BentoCard>
  );
};
