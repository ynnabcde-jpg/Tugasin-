import React from 'react';
import { Check, Clock } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatDueLabel } from '@/lib/utils';

export const UpcomingTasks: React.FC = () => {
  const { tasks, subjects, toggleTaskDone, setRoute } = useAppStore();
  const upcoming = tasks.filter((t) => t.status !== 'done' && t.status !== 'archived').slice(0, 4);

  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-bold text-lg text-pastel-ink">Tugas Terdekat</h3>
        <button onClick={() => setRoute('tasks')} className="text-xs font-extrabold text-[#4A9FC2] hover:underline">
          Kelola semua →
        </button>
      </div>
      {upcoming.length === 0 ? (
        <p className="text-sm font-semibold text-pastel-ink-soft py-4 text-center">
          Tidak ada tugas tertunda. Keren banget!
        </p>
      ) : (
        <div className="space-y-2.5">
          {upcoming.map((task) => {
            const subj = subjects.find((s) => s.id === task.subject_id);
            return (
              <div
                key={task.id}
                className="flex items-center gap-3 p-3 rounded-2xl bg-pastel-cream border-2 border-pastel-ink/5 hover:border-pastel-sky transition"
              >
                <button
                  onClick={() => toggleTaskDone(task.id)}
                  className="w-7 h-7 rounded-xl border-2 border-pastel-sky bg-white flex items-center justify-center hover:bg-pastel-sky-light transition shrink-0"
                  aria-label="Tandai selesai"
                >
                  {task.status === 'done' && <Check className="w-4 h-4 text-[#1F536B]" />}
                </button>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-pastel-ink truncate">{task.title}</p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <Badge tone={subj?.color_token || 'sky'}>{subj?.name || 'Umum'}</Badge>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-pastel-ink-soft">
                      <Clock className="w-3 h-3" /> {formatDueLabel(task.due_date)}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-extrabold px-2 py-1 rounded-full bg-pastel-butter-light text-[#6B500D] shrink-0">
                  +{task.xp_reward} XP
                </span>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};
