import React, { useState } from 'react';
import { Trash2, CheckCircle2, Circle } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import { getComputedStatus } from '../../utils/taskHelpers';
export const TasksView: React.FC = () => {
  const { tasks, subjects, addTask, toggleTaskDone, deleteTask } = useAppStore();
  const [title, setTitle] = useState('');
  const [deadlineDate, setDeadlineDate] = useState(new Date().toISOString().slice(0, 10));
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({ title: title.trim(), description: '', subjectId: subjects[0]?.id || '', teacher: '', deadlineDate, deadlineTime: '23:59', priority: 'normal', status: 'not_started', type: 'PR', submissionStatus: 'not_started', estimatedMinutes: 30, progress: 0, subtasks: [], notes: '', tags: [] });
    setTitle('');
  };
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Daftar Tugas</h1>
      <form onSubmit={submit} className="soft-card p-4 flex flex-col sm:flex-row gap-2">
        <input className="input-field flex-1" placeholder="Judul tugas..." value={title} onChange={(e) => setTitle(e.target.value)} required />
        <input type="date" className="input-field sm:w-44" value={deadlineDate} onChange={(e) => setDeadlineDate(e.target.value)} />
        <button className="btn-primary">Tambah</button>
      </form>
      <div className="space-y-2">
        {tasks.map((t) => (
          <div key={t.id} className="soft-card p-4 flex items-center justify-between gap-2">
            <button onClick={() => toggleTaskDone(t.id)} className="flex items-center gap-3 text-left">
              {t.status === 'done' ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <Circle className="w-5 h-5 text-[#6D5DF6]" />}
              <div><p className={`font-semibold text-sm ${t.status === 'done' ? 'line-through text-slate-400' : ''}`}>{t.title}</p><p className="text-xs text-slate-500">{t.deadlineDate} • {getComputedStatus(t)}</p></div>
            </button>
            <button onClick={() => deleteTask(t.id)} className="text-rose-500 p-1"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
};
