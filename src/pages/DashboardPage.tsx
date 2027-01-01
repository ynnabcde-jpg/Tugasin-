import React from 'react';
import { Gift, Sparkles } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { HeroGreeting } from '@/components/dashboard/HeroGreeting';
import { QuickStats } from '@/components/dashboard/QuickStats';
import { UpcomingTasks } from '@/components/dashboard/UpcomingTasks';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export const DashboardPage: React.FC = () => {
  const { dailyQuests, claimQuest, subjects, exams, setRoute } = useAppStore();

  return (
    <div className="space-y-6">
      <HeroGreeting />
      <QuickStats />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <UpcomingTasks />

          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-pastel-ink">Mata Pelajaran Aktif</h3>
              <button onClick={() => setRoute('schedule')} className="text-xs font-extrabold text-[#4A9FC2] hover:underline">
                Lihat jadwal →
              </button>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {subjects.map((subj) => (
                <Badge key={subj.id} tone={subj.color_token} className="px-3.5 py-2 text-xs">
                  {subj.name} • {subj.room || 'Kelas'}
                </Badge>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card tone="butter" className="space-y-3">
            <div className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-[#9A710B]" />
              <h3 className="font-display font-bold text-lg text-[#5F4509]">Misi Harian</h3>
            </div>
            <div className="space-y-2.5">
              {dailyQuests.map((q) => {
                const pct = Math.min(100, Math.round((q.current_value / q.target_value) * 100));
                const ready = q.current_value >= q.target_value && !q.claimed_at;
                return (
                  <div key={q.id} className="p-3 rounded-2xl bg-white/90 border border-pastel-butter space-y-2">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span className="text-pastel-ink">{q.title}</span>
                      <span className="text-[#8B6408]">+{q.xp_reward} XP</span>
                    </div>
                    <div className="h-2 rounded-full bg-pastel-butter-light overflow-hidden">
                      <div className="h-full bg-pastel-butter transition-all" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] font-bold text-pastel-ink-soft">
                        {q.current_value}/{q.target_value}
                      </span>
                      {q.claimed_at ? (
                        <span className="text-[11px] font-extrabold text-[#1F5D46]">Diklaim</span>
                      ) : ready ? (
                        <Button size="sm" variant="mint" onClick={() => claimQuest(q.id)}>
                          Klaim!
                        </Button>
                      ) : (
                        <span className="text-[11px] font-semibold text-pastel-ink-soft">Berjalan</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card tone="lavender" className="space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#52396E]" />
              <h3 className="font-display font-bold text-lg text-[#4A3264]">Ujian Mendatang</h3>
            </div>
            {exams.slice(0, 2).map((ex) => (
              <div key={ex.id} className="p-3 rounded-2xl bg-white/85 border border-pastel-lavender/60">
                <p className="font-bold text-sm text-pastel-ink">{ex.title}</p>
                <p className="text-xs font-semibold text-pastel-ink-soft mt-0.5">
                  {new Date(ex.exam_date).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })} • {ex.room}
                </p>
                <div className="mt-2 h-2 rounded-full bg-pastel-lavender-light overflow-hidden">
                  <div className="h-full bg-pastel-lavender" style={{ width: `${ex.readiness_score}%` }} />
                </div>
                <p className="text-[10px] font-bold text-[#52396E] mt-1">Kesiapan: {ex.readiness_score}%</p>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
};
