import React from 'react';
import {
  BookOpen,
  Bot,
  CalendarDays,
  CheckSquare,
  Home,
  Settings,
  Timer,
  Trophy,
} from 'lucide-react';
import type { AppRoute } from '@/types';
import { useAppStore } from '@/store/useAppStore';
import { TopBar } from './TopBar';
import { PwaInstallBanner } from './PwaInstallBanner';
import { ToastContainer } from '@/components/ui/Toast';

const NAV_ITEMS: Array<{ route: AppRoute; label: string; icon: React.ComponentType<{ className?: string }>; activeBg: string }> = [
  { route: 'dashboard', label: 'Beranda', icon: Home, activeBg: 'bg-pastel-sky-light text-[#1F536B] border-pastel-sky' },
  { route: 'tasks', label: 'Tugas', icon: CheckSquare, activeBg: 'bg-pastel-peach-light text-[#6D3524] border-pastel-peach' },
  { route: 'schedule', label: 'Jadwal', icon: CalendarDays, activeBg: 'bg-pastel-butter-light text-[#5F4509] border-pastel-butter' },
  { route: 'focus', label: 'Fokus', icon: Timer, activeBg: 'bg-pastel-lavender-light text-[#4A3264] border-pastel-lavender' },
  { route: 'study', label: 'Belajar', icon: BookOpen, activeBg: 'bg-pastel-mint-light text-[#1D5942] border-pastel-mint' },
  { route: 'gamification', label: 'Streak & XP', icon: Trophy, activeBg: 'bg-pastel-butter-light text-[#5F4509] border-pastel-butter' },
  { route: 'ai', label: 'Tugi AI', icon: Bot, activeBg: 'bg-pastel-lavender-light text-[#4A3264] border-pastel-lavender' },
  { route: 'settings', label: 'Setelan', icon: Settings, activeBg: 'bg-pastel-sky-light text-[#1F536B] border-pastel-sky' },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { route, setRoute } = useAppStore();

  return (
    <div className="min-h-screen kawaii-bg flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:shrink-0 border-r-2 border-pastel-ink/5 bg-white/80 backdrop-blur-md p-4 gap-5 sticky top-0 h-screen">
        <div className="flex items-center gap-3 px-2 pt-1">
          <img src="/icons/icon-192.svg" alt="TUGASIN!" className="w-11 h-11 rounded-2xl shadow-kawaii-sm" />
          <div>
            <h1 className="font-display font-bold text-2xl leading-none text-pastel-ink tracking-tight">TUGASIN!</h1>
            <p className="text-[11px] font-bold text-pastel-ink-soft mt-0.5">Belajar Seru • Offline-First</p>
          </div>
        </div>

        <nav className="flex flex-col gap-1.5 flex-1">
          {NAV_ITEMS.map(({ route: r, label, icon: Icon, activeBg }) => {
            const active = route === r;
            return (
              <button
                key={r}
                onClick={() => setRoute(r)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-2xl font-bold text-sm border-2 transition-all ${
                  active
                    ? `${activeBg} shadow-kawaii-sm`
                    : 'border-transparent text-pastel-ink-soft hover:bg-pastel-cream hover:text-pastel-ink'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="rounded-2xl bg-pastel-butter-light border-2 border-pastel-butter/70 p-3 text-xs font-bold text-[#6B500D]">
          <p className="font-display text-sm mb-0.5">Tips Tugi</p>
          <p className="opacity-85">Centang 1 tugas kecil hari ini untuk menjaga streak tetap menyala!</p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-8">
        <TopBar />
        <PwaInstallBanner />
        <main className="flex-1 px-4 md:px-6 pt-5 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t-2 border-pastel-ink/10 px-2 py-1.5 flex justify-around items-center">
        {NAV_ITEMS.slice(0, 5).map(({ route: r, label, icon: Icon }) => {
          const active = route === r;
          return (
            <button
              key={r}
              onClick={() => setRoute(r)}
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-2xl transition ${
                active ? 'bg-pastel-sky-light text-[#1F536B] font-extrabold' : 'text-pastel-ink-soft font-semibold'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px]">{label}</span>
            </button>
          );
        })}
        <button
          onClick={() => setRoute(route === 'ai' ? 'settings' : 'ai')}
          className={`flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-2xl transition ${
            route === 'ai' || route === 'gamification' || route === 'settings'
              ? 'bg-pastel-lavender-light text-[#4A3264] font-extrabold'
              : 'text-pastel-ink-soft font-semibold'
          }`}
        >
          <Bot className="w-5 h-5" />
          <span className="text-[10px]">AI/Lain</span>
        </button>
      </nav>

      <ToastContainer />
    </div>
  );
};
