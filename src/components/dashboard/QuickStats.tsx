import React from 'react';
import { CheckCircle2, Flame, Timer, Zap } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { Card } from '@/components/ui/Card';
import { todayDateKey } from '@/lib/utils';

export const QuickStats: React.FC = () => {
  const { tasks, pomodoroSessions, xpTransactions, streak } = useAppStore();
  const today = todayDateKey();
  const doneCount = tasks.filter((t) => t.status === 'done').length;
  const focusMin = pomodoroSessions
    .filter((p) => p.mode === 'focus' && p.started_at.slice(0, 10) === today)
    .reduce((sum, p) => sum + p.duration_minutes, 0);
  const xpToday = xpTransactions
    .filter((x) => x.xp_delta > 0 && x.created_at.slice(0, 10) === today)
    .reduce((sum, x) => sum + x.xp_delta, 0);

  const items = [
    { label: 'Tugas Selesai', value: `${doneCount}/${tasks.length}`, icon: CheckCircle2, tone: 'mint' as const },
    { label: 'Fokus Hari Ini', value: `${focusMin} mnt`, icon: Timer, tone: 'lavender' as const },
    { label: 'XP Hari Ini', value: `+${xpToday}`, icon: Zap, tone: 'butter' as const },
    { label: 'Streak Terpanjang', value: `${streak?.longest_streak || 0} hr`, icon: Flame, tone: 'peach' as const },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map(({ label, value, icon: Icon, tone }) => (
        <Card key={label} tone={tone} className="p-4 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white/80 border border-pastel-ink/10 flex items-center justify-center shrink-0">
            <Icon className="w-5 h-5 text-pastel-ink" />
          </div>
          <div>
            <p className="text-xs font-bold text-pastel-ink-soft">{label}</p>
            <p className="font-display text-xl font-bold text-pastel-ink">{value}</p>
          </div>
        </Card>
      ))}
    </div>
  );
};
