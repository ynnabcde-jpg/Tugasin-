import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell, Download, LogOut, Menu, Moon, Search, Sun, WifiOff, X,
} from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { ToastContainer } from '@/components/ui/ToastContainer';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { CelebrationBurst } from '@/components/animation/MotionPrimitives';
import { useAuthStore } from '@/stores/useAuthStore';
import { useDataStore } from '@/stores/useDataStore';
import { useUIStore } from '@/stores/useUIStore';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { NAV_ITEMS } from './navConfig';
import { NavIcon } from './NavIcon';
import { SyncStatusBadge } from './SyncStatusBadge';
import { GlobalSearchModal } from './GlobalSearchModal';
import type { AppRoute } from '@/types/models';
import { FestiveHeaderOrnament, FestiveHeaderTriggerIcon } from '../../features/festive';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const route = useUIStore((s) => s.route);
  const setRoute = useUIStore((s) => s.setRoute);
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);
  const setSearchOpen = useUIStore((s) => s.setSearchOpen);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const settings = useDataStore((s) => s.settings);
  const updateSettings = useDataStore((s) => s.updateSettings);
  const unreadNotifs = useDataStore((s) => s.notifications.filter((n) => !n.read).length);
  const resetMemoryState = useDataStore((s) => s.resetMemoryState);
  const online = useNetworkStatus();
  const { canInstall, promptInstall } = usePWAInstall();

  const toggleTheme = () => {
    const next = settings.theme === 'dark' ? 'light' : 'dark';
    void updateSettings({ theme: next });
  };

  const handleLogout = async () => {
    await logout();
    resetMemoryState();
  };

  const groupLabels: Record<string, string> = {
    main: 'Menu Utama',
    study: 'Alat Belajar',
    progress: 'Progres & AI',
    account: 'Akun',
  };

  const renderSidebarLinks = () => (
    <div className="space-y-5 px-3 py-4">
      {(['main', 'study', 'progress', 'account'] as const).map((group) => (
        <div key={group}>
          <p className="mb-1.5 px-3 text-[10px] font-extrabold uppercase tracking-wider text-[#7A84AD] dark:text-[#8E9AC4]">
            {groupLabels[group]}
          </p>
          <div className="space-y-0.5">
            {NAV_ITEMS.filter((n) => n.group === group).map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRoute(item.id)}
                  className={`flex w-full items-center gap-2.5 rounded-2xl px-3 py-2 text-xs sm:text-[13px] font-bold transition ${
                    active
                      ? 'bg-[var(--color-primary)]/28 text-[#182058] dark:bg-[var(--color-primary)]/25 dark:text-white shadow-sm'
                      : 'text-[#4E5882] dark:text-[#B4BEE0] hover:bg-[#EFF4FF] dark:hover:bg-[#273054]'
                  }`}
                >
                  <NavIcon name={item.iconName} className="h-4 w-4 shrink-0" />
                  <span className="truncate flex-1 text-left">{item.label}</span>
                  {item.id === 'notifications' && unreadNotifs > 0 && (
                    <span className="rounded-full bg-[#F2A98E] px-1.5 py-0.5 text-[10px] font-extrabold text-[#182058]">
                      {unreadNotifs}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  const mobileTabs: { id: AppRoute; label: string; icon: string }[] = [
    { id: 'dashboard', label: 'Beranda', icon: 'Home' },
    { id: 'tasks', label: 'Tugas', icon: 'CheckSquare' },
    { id: 'streak', label: 'Streak', icon: 'Flame' },
    { id: 'ai', label: 'AI', icon: 'Sparkles' },
    { id: 'settings', label: 'Lainnya', icon: 'Settings' },
  ];

  return (
    <div className="min-h-screen pastel-backdrop bg-[#FDFCFD] dark:bg-[#171C33] text-[#182058] dark:text-[#E8ECFA] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#DFE6FA] dark:border-[#2F3962] bg-white/85 dark:bg-[#1B223D]/92 backdrop-blur-md z-30">
        <div className="flex items-center justify-between px-4 py-4 border-b border-[#EBF0FC] dark:border-[#2A3459]">
          <button type="button" onClick={() => setRoute('dashboard')} className="text-left">
            <Logo size={40} withText withTagline />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">{renderSidebarLinks()}</div>
        <div className="border-t border-[#EBF0FC] dark:border-[#2A3459] p-3">
          <div className="flex items-center gap-2.5 rounded-2xl bg-[#F4F7FF] dark:bg-[#232C4E] p-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)]/40 font-display text-sm font-extrabold text-[#182058] dark:text-white">
              {(user?.name || 'P').slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-extrabold">{user?.name || 'Pelajar'}</p>
              <p className="truncate text-[10px] text-[#6B759E] dark:text-[#9AA5CD]">
                {user?.mode === 'guest' ? 'Mode Tamu (Lokal)' : user?.email}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Keluar"
              aria-label="Keluar dari akun"
              className="rounded-xl p-1.5 text-[#6B759E] hover:bg-[#FDE6E8] hover:text-[#9A2A35] transition"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-[#182058]/35 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 280, damping: 30 }}
              className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white dark:bg-[#1B223D] shadow-soft-lg"
            >
              <div className="flex items-center justify-between px-4 py-4 border-b border-[#EBF0FC] dark:border-[#2A3459]">
                <Logo size={36} withText />
                <button type="button" className="festive-header-trigger" aria-label="Pilih Tema Perayaan" title="Tema Perayaan & Kalender Event" onClick={() => window.__TUGASIN_FESTIVE__?.openQuickSwitcher()}><FestiveHeaderTriggerIcon /></button>
              </div>
              <div className="flex-1 overflow-y-auto">{renderSidebarLinks()}</div>
              <div className="border-t border-[#EBF0FC] dark:border-[#2A3459] p-3">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FDE6E8] dark:bg-[#4B252E] px-3 py-2 text-xs font-bold text-[#9A2A35] dark:text-[#FFAEB6]"
                >
                  <LogOut className="h-4 w-4" /> Keluar Akun
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {!online && (
          <div className="flex items-center justify-center gap-2 bg-[#FFF3DC] dark:bg-[#473820] px-4 py-1.5 text-xs font-bold text-[#8B590F] dark:text-[#FCCE8E]">
            <WifiOff className="h-3.5 w-3.5" /> Sedang offline — data lokal tetap tersimpan dan aman.
          </div>
        )}
        <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-[#E1E7FA] dark:border-[#2C365E] bg-white/80 dark:bg-[#19203A]/85 backdrop-blur-md px-3 sm:px-6 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka navigasi"
              className="lg:hidden rounded-xl p-2 hover:bg-[#EFF4FF] dark:hover:bg-[#273054]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="lg:hidden">
              <Logo size={30} withText />
            </div>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden sm:flex items-center gap-2 rounded-2xl border border-[#DCE4FA] dark:border-[#34406B] bg-[#F6F8FF] dark:bg-[#212A4B] px-3.5 py-2 text-xs text-[#6B759E] dark:text-[#9CA8CF] hover:border-[var(--color-primary)] transition w-60"
            >
              <Search className="h-3.5 w-3.5" /> Cari tugas, catatan, mapel...
            </button>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <SyncStatusBadge />
            {canInstall && (
              <button
                type="button"
                onClick={() => void promptInstall()}
                className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#E5F2FF] dark:bg-[#233963] px-2.5 py-1 text-[11px] font-bold text-[#1D4E89] dark:text-[#A2D6FD]"
              >
                <Download className="h-3.5 w-3.5" /> Pasang App
              </button>
            )}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Cari"
              className="sm:hidden rounded-xl p-2 hover:bg-[#EFF4FF] dark:hover:bg-[#273054]"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Ubah tema"
              className="rounded-xl p-2 hover:bg-[#EFF4FF] dark:hover:bg-[#273054] transition"
            >
              {settings.theme === 'dark' ? <Sun className="h-4 w-4 text-[#FCCE8E]" /> : <Moon className="h-4 w-4 text-[#4A537E]" />}
            </button>
            <button
              type="button"
              onClick={() => setRoute('notifications')}
              aria-label="Notifikasi"
              className="relative rounded-xl p-2 hover:bg-[#EFF4FF] dark:hover:bg-[#273054] transition"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifs > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#E56D65]" />
              )}
            </button>
          </div>
        
      <FestiveHeaderOrnament />
    </header>

        <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-24 lg:pb-8 min-w-0">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Navigasi bawah"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#DFE6FA] dark:border-[#2E3860] bg-white/92 dark:bg-[#19203A]/95 backdrop-blur-md px-2 pt-1.5 safe-bottom"
      >
        <div className="grid grid-cols-5 gap-1">
          {mobileTabs.map((t) => {
            const active = route === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setRoute(t.id)}
                className={`flex flex-col items-center justify-center rounded-2xl py-1.5 text-[10px] font-bold transition ${
                  active ? 'text-[#182058] dark:text-white bg-[var(--color-primary)]/28' : 'text-[#6B759E] dark:text-[#98A4CD]'
                }`}
              >
                <NavIcon name={t.icon} className="h-4 w-4 mb-0.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </nav>

      <GlobalSearchModal />
      <ConfirmDialog />
      <ToastContainer />
      <CelebrationBurst />
    </div>
  );
};
