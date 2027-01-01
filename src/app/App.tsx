import React, { useEffect } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { useAuthStore } from '@/stores/useAuthStore';
import { useDataStore } from '@/stores/useDataStore';
import { routeFromPath, useUIStore } from '@/stores/useUIStore';
import { usePomodoroStore } from '@/stores/usePomodoroStore';
import { AppShell } from '@/components/layout/AppShell';
import { PageTransition } from '@/components/animation/MotionPrimitives';
import { SplashScreen } from '@/features/auth/SplashScreen';
import { AuthPage } from '@/features/auth/AuthPage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { TasksPage } from '@/features/tasks/TasksPage';
import { CalendarPage } from '@/features/calendar/CalendarPage';
import { SubjectsPage } from '@/features/subjects/SubjectsPage';
import { StudyPlannerPage } from '@/features/planner/StudyPlannerPage';
import { PomodoroPage } from '@/features/planner/PomodoroPage';
import { NotesPage } from '@/features/notes/NotesPage';
import { MaterialsPage } from '@/features/materials/MaterialsPage';
import { GroupProjectsPage } from '@/features/groups/GroupProjectsPage';
import { ExamPrepPage } from '@/features/exams/ExamPrepPage';
import { FlashcardsPage } from '@/features/study-tools/FlashcardsPage';
import { QuizPage } from '@/features/study-tools/QuizPage';
import { CalculatorPage } from '@/features/study-tools/CalculatorPage';
import { ProductivityPage } from '@/features/analytics/ProductivityPage';
import { AchievementsPage } from '@/features/achievements/AchievementsPage';
import { StreakCalendarPage } from '@/features/streak/StreakCalendarPage';
import { AIAssistantPage } from '@/features/ai-assistant/AIAssistantPage';
import { NotificationsPage } from '@/features/notifications/NotificationsPage';
import { ProfilePage } from '@/features/settings/ProfilePage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { FestiveRoot } from '../features/festive';

export const App: React.FC = () => {
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);
  const initSession = useAuthStore((s) => s.initSession);
  const loaded = useDataStore((s) => s.loaded);
  const loadForUser = useDataStore((s) => s.loadForUser);
  const settings = useDataStore((s) => s.settings);
  const route = useUIStore((s) => s.route);
  const setRoute = useUIStore((s) => s.setRoute);
  const tickPomodoro = usePomodoroStore((s) => s.tick);
  const pomoRunning = usePomodoroStore((s) => s.running);

  // Inisialisasi sesi (Auth-First!)
  useEffect(() => {
    void initSession();
  }, [initSession]);

  // Sinkronisasi route dari URL & tombol back browser (mendukung subpath GitHub Pages & deep links Android)
  useEffect(() => {
    const syncFromUrl = () => {
      const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
      const rawPath = window.location.pathname;
      const strippedPath =
        base && (rawPath === base || rawPath.startsWith(`${base}/`))
          ? rawPath.slice(base.length) || '/'
          : rawPath || '/';
      const appPath = strippedPath === '/index.html' ? '/' : strippedPath;
      const parsed = routeFromPath(appPath);
      setRoute(parsed.route, parsed.param);
    };
    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, [setRoute]);

  // Muat data lokal milik user aktif setelah auth/guest eksplisit
  useEffect(() => {
    if ((status === 'authenticated' || status === 'guest') && user?.id) {
      void loadForUser(user.id);
    }
  }, [status, user?.id, loadForUser]);

  // Tick wall-clock Pomodoro di level root agar tetap berjalan saat pindah halaman
  useEffect(() => {
    if (!pomoRunning) return;
    const id = window.setInterval(() => void tickPomodoro(), 1000);
    return () => window.clearInterval(id);
  }, [pomoRunning, tickPomodoro]);

  const reducedMotionMode = !settings.motionEnabled || settings.reducedMotion
    ? 'always'
    : settings.respectSystemMotion
    ? 'user'
    : 'never';

  const renderPage = () => {
    switch (route) {
      case 'dashboard': return <DashboardPage />;
      case 'tasks': return <TasksPage />;
      case 'calendar': return <CalendarPage />;
      case 'subjects': return <SubjectsPage />;
      case 'planner': return <StudyPlannerPage />;
      case 'pomodoro': return <PomodoroPage />;
      case 'notes': return <NotesPage />;
      case 'materials': return <MaterialsPage />;
      case 'groups': return <GroupProjectsPage />;
      case 'exams': return <ExamPrepPage />;
      case 'flashcards': return <FlashcardsPage />;
      case 'quiz': return <QuizPage />;
      case 'calculator': return <CalculatorPage />;
      case 'analytics': return <ProductivityPage />;
      case 'achievements': return <AchievementsPage />;
      case 'streak': return <StreakCalendarPage />;
      case 'ai': return <AIAssistantPage />;
      case 'notifications': return <NotificationsPage />;
      case 'profile': return <ProfilePage />;
      case 'settings': return <SettingsPage />;
      default: return <DashboardPage />;
    }
  };

  return (
    <MotionConfig reducedMotion={reducedMotionMode}>
      {status === 'checking' ? (
        <SplashScreen />
      ) : status === 'unauthenticated' ? (
        <AuthPage />
      ) : !loaded ? (
        <SplashScreen />
      ) : (
        <AppShell>
          <AnimatePresence mode="wait">
            <PageTransition routeKey={route}>{renderPage()}</PageTransition>
          </AnimatePresence>
        </AppShell>
      )}
    
      <FestiveRoot />
    </MotionConfig>
  );
};
