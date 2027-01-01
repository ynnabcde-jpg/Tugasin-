import { create } from 'zustand';
import type { AccentTheme, AppRoute, FontSizeOption, MotionIntensity, ThemeMode } from '@/types/models';
import { createId } from '@/utils/id';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error' | 'achievement';
  durationMs?: number;
}

export interface ConfirmState {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: (() => void | Promise<void>) | null;
}

interface UIState {
  route: AppRoute;
  routeParam: string | null;
  sidebarOpen: boolean;
  searchOpen: boolean;
  toasts: ToastMessage[];
  confirm: ConfirmState;
  aiPrefill: { toolId?: string; prompt?: string; subject?: string } | null;
  celebrationTrigger: number;
  setRoute: (route: AppRoute, param?: string | null) => void;
  setSidebarOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  openConfirm: (cfg: Omit<ConfirmState, 'open'>) => void;
  closeConfirm: () => void;
  setAIPrefill: (prefill: { toolId?: string; prompt?: string; subject?: string } | null) => void;
  triggerCelebration: () => void;
  applyAppearanceAndMotion: (cfg: {
    theme: ThemeMode;
    accentColor: AccentTheme;
    fontSize: FontSizeOption;
    motionEnabled: boolean;
    reducedMotion: boolean;
    respectSystemMotion: boolean;
    motionIntensity: MotionIntensity;
  }) => void;
}

export function routeFromPath(pathname: string): { route: AppRoute; param: string | null } {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '/dashboard') return { route: 'dashboard', param: null };
  if (clean.startsWith('/tasks/')) return { route: 'tasks', param: clean.slice('/tasks/'.length) };
  if (clean === '/tasks') return { route: 'tasks', param: null };
  if (clean.startsWith('/subjects/')) return { route: 'subjects', param: clean.slice('/subjects/'.length) };
  if (clean === '/subjects') return { route: 'subjects', param: null };
  const map: Record<string, AppRoute> = {
    '/calendar': 'calendar',
    '/planner': 'planner',
    '/pomodoro': 'pomodoro',
    '/notes': 'notes',
    '/materials': 'materials',
    '/groups': 'groups',
    '/exams': 'exams',
    '/flashcards': 'flashcards',
    '/quiz': 'quiz',
    '/calculator': 'calculator',
    '/analytics': 'analytics',
    '/achievements': 'achievements',
    '/streak': 'streak',
    '/ai': 'ai',
    '/notifications': 'notifications',
    '/profile': 'profile',
    '/settings': 'settings',
  };
  return { route: map[clean] ?? 'dashboard', param: null };
}

export const useUIStore = create<UIState>((set, get) => ({
  route: 'dashboard',
  routeParam: null,
  sidebarOpen: false,
  searchOpen: false,
  toasts: [],
  confirm: { open: false, title: '', message: '', confirmLabel: 'Lanjutkan', onConfirm: null },
  aiPrefill: null,
  celebrationTrigger: 0,

  setRoute: (route, param = null) => {
    set({ route, routeParam: param, sidebarOpen: false });
    if (typeof window !== 'undefined') {
      const targetPath = route === 'dashboard' ? '/' : param ? `/${route}/${param}` : `/${route}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ route, param }, '', ((p: string) => { const b = import.meta.env.BASE_URL.replace(/\/+$/, ''); const n = p.startsWith('/') ? p : '/' + p; return b && (n === b || n.startsWith(b + '/')) ? n : b + n; })(targetPath));
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  },

  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setSearchOpen: (searchOpen) => set({ searchOpen }),

  pushToast: (toast) => {
    const id = createId('toast');
    const duration = toast.durationMs ?? (toast.variant === 'achievement' ? 4500 : 3400);
    set((s) => ({ toasts: [...s.toasts.slice(-3), { ...toast, id }] }));
    if (duration > 0) {
      setTimeout(() => get().dismissToast(id), duration);
    }
  },

  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  openConfirm: (cfg) => set({ confirm: { ...cfg, open: true } }),
  closeConfirm: () => set({ confirm: { open: false, title: '', message: '', confirmLabel: 'Lanjutkan', onConfirm: null } }),

  setAIPrefill: (aiPrefill) => set({ aiPrefill }),
  triggerCelebration: () => set((s) => ({ celebrationTrigger: s.celebrationTrigger + 1 })),

  applyAppearanceAndMotion: (cfg) => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    const isDark = cfg.theme === 'dark' || (cfg.theme === 'system' && prefersDark);
    root.classList.toggle('dark', isDark);
    root.setAttribute('data-accent', cfg.accentColor);
    root.setAttribute('data-font-size', cfg.fontSize);
    root.setAttribute('data-reduced-motion', String(!cfg.motionEnabled || cfg.reducedMotion));
    root.setAttribute('data-respect-system-motion', String(cfg.respectSystemMotion));
    root.setAttribute('data-motion-intensity', cfg.motionIntensity);
  },
}));
