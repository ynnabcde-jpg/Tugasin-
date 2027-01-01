import type { AppRoute } from '@/types/models';

export interface NavItem {
  id: AppRoute;
  label: string;
  group: 'main' | 'study' | 'progress' | 'account';
  iconName: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Beranda', group: 'main', iconName: 'Home' },
  { id: 'tasks', label: 'Tugas', group: 'main', iconName: 'CheckSquare' },
  { id: 'calendar', label: 'Kalender', group: 'main', iconName: 'CalendarDays' },
  { id: 'subjects', label: 'Mapel', group: 'main', iconName: 'BookOpen' },
  { id: 'planner', label: 'Study Planner', group: 'study', iconName: 'ClipboardList' },
  { id: 'pomodoro', label: 'Pomodoro', group: 'study', iconName: 'Timer' },
  { id: 'notes', label: 'Catatan & Jurnal', group: 'study', iconName: 'NotebookPen' },
  { id: 'materials', label: 'Materi & File', group: 'study', iconName: 'FolderOpen' },
  { id: 'groups', label: 'Tugas Kelompok', group: 'study', iconName: 'Users' },
  { id: 'exams', label: 'Persiapan Ujian', group: 'study', iconName: 'GraduationCap' },
  { id: 'flashcards', label: 'Flashcard', group: 'study', iconName: 'Layers' },
  { id: 'quiz', label: 'Kuis Latihan', group: 'study', iconName: 'HelpCircle' },
  { id: 'calculator', label: 'Kalkulator', group: 'study', iconName: 'Calculator' },
  { id: 'streak', label: 'Kalender Streak', group: 'progress', iconName: 'Flame' },
  { id: 'analytics', label: 'Statistik Belajar', group: 'progress', iconName: 'BarChart3' },
  { id: 'achievements', label: 'Pencapaian & XP', group: 'progress', iconName: 'Trophy' },
  { id: 'ai', label: 'Tugasin AI', group: 'progress', iconName: 'Sparkles' },
  { id: 'notifications', label: 'Notifikasi', group: 'account', iconName: 'Bell' },
  { id: 'profile', label: 'Profil', group: 'account', iconName: 'User' },
  { id: 'settings', label: 'Pengaturan', group: 'account', iconName: 'Settings' },
];
