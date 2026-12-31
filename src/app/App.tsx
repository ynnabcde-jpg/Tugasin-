import React, { useEffect } from 'react';
import { useAppStore } from '../stores/useAppStore';
import type { PageId } from '../types';
import { DashboardView } from '../features/dashboard/DashboardView';
import { TasksView } from '../features/tasks/TasksView';
import { SubjectsView } from '../features/subjects/SubjectsView';
import { CalendarView } from '../features/calendar/CalendarView';
import { PlannerView } from '../features/planner/PlannerView';
import { NotesView } from '../features/notes/NotesView';
import { MaterialsView } from '../features/materials/MaterialsView';
import { GroupsView } from '../features/groups/GroupsView';
import { ExamsView } from '../features/exams/ExamsView';
import { AnalyticsView } from '../features/analytics/AnalyticsView';
import { AchievementsView } from '../features/achievements/AchievementsView';
import { AIView } from '../features/ai-assistant/AIView';
import { NotificationsView } from '../features/notifications/NotificationsView';
import { SettingsView } from '../features/settings/SettingsView';

const NAV: { id: PageId; label: string }[] = [
  { id: 'dashboard', label: 'Beranda' }, { id: 'tasks', label: 'Tugas' }, { id: 'calendar', label: 'Kalender' },
  { id: 'subjects', label: 'Mapel' }, { id: 'planner', label: 'Pomodoro' }, { id: 'notes', label: 'Catatan' },
  { id: 'materials', label: 'Materi' }, { id: 'groups', label: 'Kelompok' }, { id: 'exams', label: 'Ujian' },
  { id: 'analytics', label: 'Analitik' }, { id: 'achievements', label: 'Prestasi' }, { id: 'ai', label: 'Tugasin AI' },
  { id: 'notifications', label: 'Notifikasi' }, { id: 'settings', label: 'Pengaturan' },
];

export default function App() {
  const { activePage, setActivePage, hydrate, settings, updateSettings } = useAppStore();
  useEffect(() => { void hydrate(); }, [hydrate]);
  useEffect(() => {
    const dark = settings.theme === 'dark' || (settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
  }, [settings.theme]);
  const renderPage = () => {
    switch (activePage) {
      case 'tasks': return <TasksView />; case 'subjects': return <SubjectsView />; case 'calendar': return <CalendarView />;
      case 'planner': return <PlannerView />; case 'notes': return <NotesView />; case 'materials': return <MaterialsView />;
      case 'groups': return <GroupsView />; case 'exams': return <ExamsView />; case 'analytics': return <AnalyticsView />;
      case 'achievements': return <AchievementsView />; case 'ai': return <AIView />; case 'notifications': return <NotificationsView />;
      case 'settings': return <SettingsView />; default: return <DashboardView />;
    }
  };
  return (
    <div className="min-h-screen flex bg-[#F6F5FF] dark:bg-[#1E2536] text-[#242B42] dark:text-[#E8EDF7]">
      <aside className="hidden md:flex flex-col w-56 p-4 border-r border-slate-200 dark:border-[#3E4C6E] bg-white/80 dark:bg-[#262F45]/80">
        <div className="flex items-center gap-2 mb-5">
          <img src="/logo/tugasin-logo.png" alt="Tugasin!" className="w-8 h-8 rounded-lg object-cover" />
          <span className="font-extrabold text-[#5B4DE0] dark:text-[#B8AEFF]">Tugasin!</span>
        </div>
        <nav className="space-y-1 flex-1">
          {NAV.map((n) => (
            <button key={n.id} onClick={() => setActivePage(n.id)} className={`w-full text-left px-3 py-2 rounded-xl text-sm ${activePage === n.id ? 'bg-[#6D5DF6] text-white font-semibold' : 'hover:bg-slate-100 dark:hover:bg-[#2F3A54]'}`}>{n.label}</button>
          ))}
        </nav>
        <button onClick={() => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })} className="mt-3 px-3 py-2 rounded-xl border text-xs font-semibold">Toggle Tema</button>
      </aside>
      <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6 max-w-6xl mx-auto w-full">{renderPage()}</main>
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white dark:bg-[#262F45] border-t flex justify-around py-2 text-xs font-semibold">
        {(['dashboard', 'tasks', 'calendar', 'ai', 'settings'] as PageId[]).map((id) => (
          <button key={id} onClick={() => setActivePage(id)} className={activePage === id ? 'text-[#6D5DF6]' : 'text-slate-500'}>{id}</button>
        ))}
      </nav>
    </div>
  );
}
