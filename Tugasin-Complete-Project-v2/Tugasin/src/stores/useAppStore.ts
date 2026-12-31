import { create } from 'zustand';
import { idbGet, idbSet } from '../database/idb';
import type { AppNotification, CalendarEvent, ExamSchedule, Flashcard, GroupProject, LearningMaterial, Note, PageId, StudySession, Subject, Task, UserSettings } from '../types';

const STORAGE_KEY = 'tugasin_state_v1';
const uid = (p: string) => `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

interface AppState {
  activePage: PageId; hydrated: boolean; tasks: Task[]; subjects: Subject[]; events: CalendarEvent[];
  notes: Note[]; materials: LearningMaterial[]; flashcards: Flashcard[]; studySessions: StudySession[];
  exams: ExamSchedule[]; groups: GroupProject[]; notifications: AppNotification[]; xp: number; awardedTaskIds: string[];
  settings: UserSettings;
  setActivePage: (p: PageId) => void; hydrate: () => Promise<void>;
  addTask: (t: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  deleteTask: (id: string) => void; toggleTaskDone: (id: string) => void;
  addSubject: (s: Omit<Subject, 'id'>) => void; deleteSubject: (id: string) => void;
  addNote: (n: Omit<Note, 'id' | 'updatedAt'>) => void; deleteNote: (id: string) => void;
  addMaterial: (m: Omit<LearningMaterial, 'id' | 'createdAt'>) => void; deleteMaterial: (id: string) => void;
  addStudySession: (s: Omit<StudySession, 'id' | 'completedAt'>) => void;
  addEvent: (e: Omit<CalendarEvent, 'id'>) => void; deleteEvent: (id: string) => void;
  addExam: (e: Omit<ExamSchedule, 'id'>) => void; deleteExam: (id: string) => void;
  addGroup: (g: Omit<GroupProject, 'id'>) => void; deleteGroup: (id: string) => void;
  markNotificationRead: (id: string) => void; clearNotifications: () => void;
  updateSettings: (u: Partial<UserSettings>) => void;
  exportBackupJSON: () => string; importBackupJSON: (raw: string) => { ok: boolean; message: string };
}

const defaultSettings: UserSettings = {
  theme: 'light', language: 'id', accentColor: '#6D5DF6', dailyStudyGoalMinutes: 90,
  pomodoroFocus: 25, pomodoroShortBreak: 5, pomodoroLongBreak: 15, notificationsEnabled: false,
  aiModel: 'default', userName: 'Siswa',
};

export const useAppStore = create<AppState>((set, get) => ({
  activePage: 'dashboard',
  hydrated: false,
  tasks: [],
  subjects: [
    { id: 'subj-mtk', name: 'Matematika', teacher: 'Contoh: Guru Matematika', room: 'Ruang 1', color: '#7C6EF6', icon: 'Calculator', description: 'Seed awal', scheduleDay: 'Senin', scheduleTime: '07:30 - 09:00' },
  ],
  events: [], notes: [], materials: [], flashcards: [], studySessions: [], exams: [], groups: [],
  notifications: [{ id: 'n-1', title: 'Selamat datang di Tugasin!', message: 'Data tersimpan lokal di IndexedDB.', createdAt: new Date().toISOString(), read: false, type: 'system' }],
  xp: 0, awardedTaskIds: [], settings: defaultSettings,

  setActivePage: (activePage) => set({ activePage }),
  hydrate: async () => {
    try {
      const saved = await idbGet<Partial<AppState>>(STORAGE_KEY);
      if (saved) set({ ...saved, settings: { ...defaultSettings, ...(saved.settings || {}) }, hydrated: true });
      else set({ hydrated: true });
    } catch { set({ hydrated: true }); }
  },
  addTask: (t) => {
    const now = new Date().toISOString();
    set((s) => {
      const tasks = [{ ...t, id: uid('task'), createdAt: now, updatedAt: now }, ...s.tasks];
      void idbSet(STORAGE_KEY, { ...s, tasks });
      return { tasks };
    });
  },
  deleteTask: (id) => set((s) => { const tasks = s.tasks.filter((x) => x.id !== id); void idbSet(STORAGE_KEY, { ...s, tasks }); return { tasks }; }),
  toggleTaskDone: (id) => set((s) => {
    let xp = s.xp; let awardedTaskIds = s.awardedTaskIds;
    const tasks = s.tasks.map((t) => {
      if (t.id !== id) return t;
      const done = t.status !== 'done';
      if (done && !awardedTaskIds.includes(id)) { xp += 25; awardedTaskIds = [...awardedTaskIds, id]; }
      return { ...t, status: done ? ('done' as const) : ('not_started' as const), progress: done ? 100 : 0, updatedAt: new Date().toISOString() };
    });
    void idbSet(STORAGE_KEY, { ...s, tasks, xp, awardedTaskIds });
    return { tasks, xp, awardedTaskIds };
  }),
  addSubject: (sub) => set((s) => { const subjects = [...s.subjects, { ...sub, id: uid('subj') }]; void idbSet(STORAGE_KEY, { ...s, subjects }); return { subjects }; }),
  deleteSubject: (id) => set((s) => { const subjects = s.subjects.filter((x) => x.id !== id); void idbSet(STORAGE_KEY, { ...s, subjects }); return { subjects }; }),
  addNote: (n) => set((s) => { const notes = [{ ...n, id: uid('note'), updatedAt: new Date().toISOString() }, ...s.notes]; void idbSet(STORAGE_KEY, { ...s, notes }); return { notes }; }),
  deleteNote: (id) => set((s) => { const notes = s.notes.filter((x) => x.id !== id); void idbSet(STORAGE_KEY, { ...s, notes }); return { notes }; }),
  addMaterial: (m) => set((s) => { const materials = [{ ...m, id: uid('mat'), createdAt: new Date().toISOString() }, ...s.materials]; void idbSet(STORAGE_KEY, { ...s, materials }); return { materials }; }),
  deleteMaterial: (id) => set((s) => { const materials = s.materials.filter((x) => x.id !== id); void idbSet(STORAGE_KEY, { ...s, materials }); return { materials }; }),
  addStudySession: (sess) => set((s) => {
    const studySessions = [{ ...sess, id: uid('sess'), completedAt: new Date().toISOString() }, ...s.studySessions];
    const xp = s.xp + (sess.mode === 'focus' ? Math.max(10, sess.durationMinutes) : 0);
    void idbSet(STORAGE_KEY, { ...s, studySessions, xp });
    return { studySessions, xp };
  }),
  addEvent: (e) => set((s) => { const events = [...s.events, { ...e, id: uid('evt') }]; void idbSet(STORAGE_KEY, { ...s, events }); return { events }; }),
  deleteEvent: (id) => set((s) => { const events = s.events.filter((x) => x.id !== id); void idbSet(STORAGE_KEY, { ...s, events }); return { events }; }),
  addExam: (e) => set((s) => { const exams = [...s.exams, { ...e, id: uid('exam') }]; void idbSet(STORAGE_KEY, { ...s, exams }); return { exams }; }),
  deleteExam: (id) => set((s) => { const exams = s.exams.filter((x) => x.id !== id); void idbSet(STORAGE_KEY, { ...s, exams }); return { exams }; }),
  addGroup: (g) => set((s) => { const groups = [...s.groups, { ...g, id: uid('grp') }]; void idbSet(STORAGE_KEY, { ...s, groups }); return { groups }; }),
  deleteGroup: (id) => set((s) => { const groups = s.groups.filter((x) => x.id !== id); void idbSet(STORAGE_KEY, { ...s, groups }); return { groups }; }),
  markNotificationRead: (id) => set((s) => { const notifications = s.notifications.map((x) => (x.id === id ? { ...x, read: true } : x)); void idbSet(STORAGE_KEY, { ...s, notifications }); return { notifications }; }),
  clearNotifications: () => set((s) => { void idbSet(STORAGE_KEY, { ...s, notifications: [] }); return { notifications: [] }; }),
  updateSettings: (u) => set((s) => { const settings = { ...s.settings, ...u }; void idbSet(STORAGE_KEY, { ...s, settings }); return { settings }; }),
  exportBackupJSON: () => JSON.stringify({ app: 'Tugasin!', schemaVersion: 1, data: get() }, null, 2),
  importBackupJSON: (raw) => {
    try {
      const p = JSON.parse(raw);
      if (p?.app !== 'Tugasin!' || !p?.data) return { ok: false, message: 'Format backup tidak valid.' };
      set({ ...p.data, hydrated: true });
      void idbSet(STORAGE_KEY, p.data);
      return { ok: true, message: 'Backup berhasil dipulihkan.' };
    } catch { return { ok: false, message: 'Gagal membaca JSON.' }; }
  },
}));
