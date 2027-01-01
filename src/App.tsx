import React, { useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { AppShell } from '@/components/layout/AppShell';
import { DashboardPage } from '@/pages/DashboardPage';
import { TasksPage } from '@/pages/TasksPage';
import { SchedulePage } from '@/pages/SchedulePage';
import { FocusPage } from '@/pages/FocusPage';
import { StudyPage } from '@/pages/StudyPage';
import { GamificationPage } from '@/pages/GamificationPage';
import { AiAssistantPage } from '@/pages/AiAssistantPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { Mascot } from '@/components/ui/Mascot';

export default function App() {
  const { hydrated, hydrate, route, setRoute, setOnline, triggerSync } = useAppStore();

  useEffect(() => {
    hydrate();
    const hash = window.location.hash.replace('#', '');
    if (['dashboard', 'tasks', 'schedule', 'focus', 'study', 'gamification', 'ai', 'settings'].includes(hash)) {
      setRoute(hash as typeof route);
    }

    const handleOnline = () => {
      setOnline(true);
      triggerSync();
    };
    const handleOffline = () => setOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data?.type === 'TRIGGER_SYNC') triggerSync();
      });
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [hydrate, setOnline, setRoute, triggerSync]);

  if (!hydrated) {
    return (
      <div className="min-h-screen kawaii-bg flex flex-col items-center justify-center gap-3 p-6">
        <Mascot mood="happy" size={100} />
        <h1 className="font-display text-2xl font-bold text-pastel-ink">Menyiapkan TUGASIN!...</h1>
        <p className="text-sm font-semibold text-pastel-ink-soft">Memuat database offline IndexedDB</p>
      </div>
    );
  }

  return (
    <AppShell>
      {route === 'dashboard' && <DashboardPage />}
      {route === 'tasks' && <TasksPage />}
      {route === 'schedule' && <SchedulePage />}
      {route === 'focus' && <FocusPage />}
      {route === 'study' && <StudyPage />}
      {route === 'gamification' && <GamificationPage />}
      {route === 'ai' && <AiAssistantPage />}
      {route === 'settings' && <SettingsPage />}
    </AppShell>
  );
}
