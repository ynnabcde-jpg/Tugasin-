import React from 'react';
import { useAppStore } from '../../stores/useAppStore';
export const AnalyticsView: React.FC = () => {
  const { tasks, studySessions, notes } = useAppStore();
  const done = tasks.filter((t) => t.status === 'done').length;
  const rate = tasks.length === 0 ? 0 : Math.round((done / tasks.length) * 100);
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="soft-card p-5"><p className="text-xs text-slate-500">Completion Rate</p><p className="text-3xl font-extrabold mt-1">{rate}%</p></div>
      <div className="soft-card p-5"><p className="text-xs text-slate-500">Sesi Belajar</p><p className="text-3xl font-extrabold mt-1">{studySessions.length}</p></div>
      <div className="soft-card p-5"><p className="text-xs text-slate-500">Catatan</p><p className="text-3xl font-extrabold mt-1">{notes.length}</p></div>
    </div>
  );
};
