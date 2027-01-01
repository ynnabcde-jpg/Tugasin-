import React, { useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Plus, Search, Trash2 } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { TaskModal } from '@/components/tasks/TaskModal';
import { SubtaskList } from '@/components/tasks/SubtaskList';
import { formatDueLabel } from '@/lib/utils';
import type { TaskPriority } from '@/types';

const PRIORITY_BADGE: Record<TaskPriority, { label: string; tone: 'sky' | 'butter' | 'peach' | 'lavender' }> = {
  low: { label: 'Santai', tone: 'sky' },
  medium: { label: 'Sedang', tone: 'butter' },
  high: { label: 'Tinggi', tone: 'peach' },
  urgent: { label: 'Mendesak', tone: 'lavender' },
};

export const TasksPage: React.FC = () => {
  const { tasks, subjects, toggleTaskDone, deleteTask, setTaskStatus } = useAppStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | 'todo' | 'in_progress' | 'done'>('all');
  const [filterSubject, setFilterSubject] = useState('all');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (filterStatus !== 'all' && t.status !== filterStatus) return false;
      if (filterSubject !== 'all' && t.subject_id !== filterSubject) return false;
      if (query.trim() && !t.title.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [tasks, filterStatus, filterSubject, query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-pastel-ink">Daftar Tugas</h2>
          <p className="text-sm font-semibold text-pastel-ink-soft">Selesaikan tugas & subtugas untuk panen XP!</p>
        </div>
        <Button variant="sky" onClick={() => setModalOpen(true)}>
          <Plus className="w-4 h-4" /> Tambah Tugas
        </Button>
      </div>

      <Card className="p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-pastel-ink-soft" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul tugas..."
            className="kawaii-input pl-10"
          />
        </div>
        <select className="kawaii-input md:w-44" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as typeof filterStatus)}>
          <option value="all">Semua Status</option>
          <option value="todo">Belum Mulai</option>
          <option value="in_progress">Dikerjakan</option>
          <option value="done">Selesai</option>
        </select>
        <select className="kawaii-input md:w-48" value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)}>
          <option value="all">Semua Mapel</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </Card>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <Card className="text-center py-10">
            <p className="font-display text-lg font-bold text-pastel-ink">Belum ada tugas yang cocok</p>
            <p className="text-sm font-semibold text-pastel-ink-soft mt-1">Klik "Tambah Tugas" untuk mulai merencanakan harimu.</p>
          </Card>
        ) : (
          filtered.map((task) => {
            const subj = subjects.find((s) => s.id === task.subject_id);
            const p = PRIORITY_BADGE[task.priority];
            const expanded = expandedId === task.id;
            return (
              <Card key={task.id} className={`p-4 ${task.status === 'done' ? 'opacity-75' : ''}`}>
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => toggleTaskDone(task.id)}
                    className={`mt-0.5 w-7 h-7 rounded-xl border-2 flex items-center justify-center shrink-0 transition ${
                      task.status === 'done'
                        ? 'bg-pastel-mint border-[#4E9C7E] text-[#164A36]'
                        : 'bg-white border-pastel-sky hover:bg-pastel-sky-light'
                    }`}
                  >
                    {task.status === 'done' && <Check className="w-4 h-4" />}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className={`font-bold text-base ${task.status === 'done' ? 'line-through text-pastel-ink-soft' : 'text-pastel-ink'}`}>
                        {task.title}
                      </p>
                      <Badge tone={p.tone}>{p.label}</Badge>
                      <Badge tone={subj?.color_token || 'sky'}>{subj?.name || 'Umum'}</Badge>
                    </div>
                    {task.description && (
                      <p className="text-xs font-semibold text-pastel-ink-soft mt-1">{task.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs font-bold text-pastel-ink-soft">
                      <span>Tenggat: {formatDueLabel(task.due_date)}</span>
                      <span>±{task.estimated_minutes} mnt</span>
                      <span className="text-[#8B6408]">+{task.xp_reward} XP</span>
                      <select
                        value={task.status}
                        onChange={(e) => setTaskStatus(task.id, e.target.value as typeof task.status)}
                        className="rounded-lg border border-pastel-ink/15 bg-pastel-cream px-2 py-0.5 text-[11px] font-bold"
                      >
                        <option value="todo">Belum Mulai</option>
                        <option value="in_progress">Dikerjakan</option>
                        <option value="done">Selesai</option>
                      </select>
                    </div>
                    {expanded && <SubtaskList taskId={task.id} />}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => setExpandedId(expanded ? null : task.id)}
                      className="p-2 rounded-xl hover:bg-pastel-cream text-pastel-ink-soft"
                      title="Subtugas"
                    >
                      {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="p-2 rounded-xl hover:bg-pastel-peach-light text-[#8B3A26]"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>

      <TaskModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
};
