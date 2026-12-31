import React from 'react';
import { useAppStore } from '../../stores/useAppStore';
import { getComputedStatus, getGreeting, calculateLevelFromXP } from '../../utils/taskHelpers';
export const DashboardView: React.FC = () => {
  const { tasks, xp, settings, setActivePage } = useAppStore();
  const active = tasks.filter((t) => !t.archived);
  const done = active.filter((t) => t.status === 'done').length;
  const overdue = active.filter((t) => getComputedStatus(t) === 'overdue').length;
  const { level, currentXP, nextLevelXP } = calculateLevelFromXP(xp);
  return (
    <div className="space-y-6">
      <div className="soft-card p-6 bg-gradient-to-br from-[#E9E3FF] via-[#DCEEFF] to-[#FFE4EE] dark:from-[#2B3550] dark:to-[#352F4F] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold">{getGreeting()}, {settings.userName}!</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">Urus Tugas, Atur Waktu, Raih Prestasi!</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setActivePage('tasks')} className="btn-primary">Tambah Tugas</button>
          <button onClick={() => setActivePage('ai')} className="px-4 py-2 rounded-xl bg-white/90 dark:bg-[#262F45] font-semibold text-sm">Tugasin AI</button>
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="soft-card p-4"><p className="text-xs text-slate-500">Total Tugas</p><p className="text-2xl font-extrabold mt-1">{active.length}</p></div>
        <div className="soft-card p-4"><p className="text-xs text-slate-500">Selesai</p><p className="text-2xl font-extrabold text-emerald-600 mt-1">{done}</p></div>
        <div className="soft-card p-4"><p className="text-xs text-slate-500">Terlambat</p><p className="text-2xl font-extrabold text-rose-500 mt-1">{overdue}</p></div>
        <div className="soft-card p-4"><p className="text-xs text-slate-500">Level {level}</p><p className="text-2xl font-extrabold mt-1">{xp} XP <span className="text-xs font-normal">({currentXP}/{nextLevelXP})</span></p></div>
      </div>
    </div>
  );
};
