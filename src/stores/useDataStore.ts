import { create } from 'zustand';
import type {
  AIConversation,
  AIMessage,
  AttachmentMeta,
  BackupPayload,
  CalendarEvent,
  DashboardWidgetConfig,
  ExamSchedule,
  Flashcard,
  Folder,
  GroupProject,
  LearningMaterial,
  Note,
  NotificationItem,
  Quiz,
  QuizAttempt,
  Reminder,
  StreakFreeze,
  StudyGoal,
  StudySession,
  Subject,
  SyncState,
  Task,
  UserAchievement,
  UserSettings,
  XPTransaction,
} from '@/types/models';
import {
  dbClearAllUserData,
  dbDelete,
  dbGet,
  dbGetByUser,
  dbGetMessagesByConversation,
  dbPut,
  getDB,
} from '@/database/db';
import { BACKUP_SCHEMA_VERSION, enqueueSync, flushSyncQueue } from '@/database/syncEngine';
import { ACHIEVEMENT_DEFS, STREAK_MILESTONES, XP_RULES, evaluateAchievementProgress } from '@/lib/gamification';
import { computeStreakStats } from '@/lib/streakEngine';
import { isSupabaseConfigured } from '@/lib/supabase';
import { pushWidgetSnapshot } from '@/services/nativeBridge';
import { showBrowserNotification } from '@/services/notifications';
import { addDaysToKey, getUserTimezone, isTaskOverdue, toDateKey } from '@/utils/date';
import { createId } from '@/utils/id';
import { useUIStore } from './useUIStore';

export const DEFAULT_DASHBOARD_WIDGETS: DashboardWidgetConfig[] = [
  { id: 'streak', label: 'Tugasin Streak', visible: true, order: 0 },
  { id: 'overview', label: 'Ringkasan Akademik', visible: true, order: 1 },
  { id: 'schedule', label: 'Jadwal Hari Ini', visible: true, order: 2 },
  { id: 'deadlines', label: 'Deadline Terdekat', visible: true, order: 3 },
  { id: 'progress', label: 'Target & XP', visible: true, order: 4 },
  { id: 'quick_actions', label: 'Aksi Cepat & AI', visible: true, order: 5 },
  { id: 'recent', label: 'Aktivitas Terbaru', visible: true, order: 6 },
];

export function createDefaultSettings(userId: string): UserSettings {
  const tz = getUserTimezone();
  return {
    id: userId,
    userId,
    language: 'id',
    dateFormat: 'dd MMM yyyy',
    timeFormat: '24h',
    timezone: tz,
    theme: 'light',
    accentColor: 'blue',
    fontSize: 'medium',
    motionEnabled: true,
    reducedMotion: false,
    respectSystemMotion: true,
    motionIntensity: 'normal',
    streakDailyTargetMinutes: 15,
    streakStartDate: toDateKey(new Date(), tz),
    streakFreezeAvailable: 2,
    restDays: [],
    pomodoroFocusMinutes: 25,
    pomodoroShortBreakMinutes: 5,
    pomodoroLongBreakMinutes: 15,
    notifyReminders: true,
    notifyStreak: true,
    notifyAchievements: true,
    browserNotificationsEnabled: false,
    defaultReminderPreset: '30m',
    aiProxyUrl: (import.meta.env.VITE_AI_PROXY_URL as string | undefined) || '',
    aiModel: '',
    aiTemperature: 0.7,
    aiMaxTokens: 1500,
    aiStreaming: true,
    aiLanguage: 'id',
    dashboardWidgets: DEFAULT_DASHBOARD_WIDGETS,
    updatedAt: new Date().toISOString(),
  };
}

interface DataState {
  userId: string | null;
  loaded: boolean;
  loading: boolean;
  syncState: SyncState;
  lastSyncedAt: string | null;
  syncError: string | null;

  tasks: Task[];
  subjects: Subject[];
  calendarEvents: CalendarEvent[];
  reminders: Reminder[];
  notifications: NotificationItem[];
  studySessions: StudySession[];
  studyGoals: StudyGoal[];
  folders: Folder[];
  notes: Note[];
  materials: LearningMaterial[];
  attachments: AttachmentMeta[];
  groupProjects: GroupProject[];
  exams: ExamSchedule[];
  flashcards: Flashcard[];
  quizzes: Quiz[];
  quizAttempts: QuizAttempt[];
  streakFreezes: StreakFreeze[];
  xpTransactions: XPTransaction[];
  userAchievements: UserAchievement[];
  aiConversations: AIConversation[];
  aiMessagesByConv: Record<string, AIMessage[]>;
  settings: UserSettings;

  loadForUser: (userId: string) => Promise<void>;
  resetMemoryState: () => void;
  syncNow: () => Promise<void>;
  setOnlineFlag: (online: boolean) => void;
  syncWidgets: (pomodoro?: { state: 'idle' | 'running' | 'paused' | 'break'; endTimeMs: number | null; remainingSec: number }) => void;

  // Settings
  updateSettings: (patch: Partial<UserSettings>) => Promise<void>;

  // Tasks
  saveTask: (task: Task) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTaskComplete: (id: string) => Promise<void>;
  duplicateTask: (id: string) => Promise<void>;
  bulkUpdateTasks: (ids: string[], patch: Partial<Task>) => Promise<void>;

  // Subjects
  saveSubject: (subject: Subject) => Promise<void>;
  deleteSubject: (id: string) => Promise<void>;
  applySubjectTemplate: (items: { name: string; color: string; icon: string }[]) => Promise<void>;

  // Calendar & Reminders & Notifications
  saveEvent: (ev: CalendarEvent) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  addNotification: (n: Omit<NotificationItem, 'id' | 'userId' | 'read' | 'createdAt'>) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;

  // Study Sessions & Goals
  logStudySession: (session: Omit<StudySession, 'id' | 'userId' | 'createdAt'>) => Promise<void>;
  saveStudyGoal: (goal: StudyGoal) => Promise<void>;
  deleteStudyGoal: (id: string) => Promise<void>;

  // Notes, Journal & Folders
  saveFolder: (folder: Folder) => Promise<void>;
  deleteFolder: (id: string) => Promise<void>;
  saveNote: (note: Note) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;

  // Materials & Attachments
  saveMaterial: (mat: LearningMaterial) => Promise<void>;
  deleteMaterial: (id: string) => Promise<void>;
  uploadAttachment: (file: File, linkedType: AttachmentMeta['linkedType'], linkedId: string | null) => Promise<AttachmentMeta>;
  getAttachmentBlob: (id: string) => Promise<Blob | null>;
  renameAttachment: (id: string, newName: string) => Promise<void>;
  deleteAttachment: (id: string) => Promise<void>;

  // Group Projects
  saveGroupProject: (project: GroupProject) => Promise<void>;
  deleteGroupProject: (id: string) => Promise<void>;

  // Exams
  saveExam: (exam: ExamSchedule) => Promise<void>;
  deleteExam: (id: string) => Promise<void>;

  // Flashcards & Quizzes
  saveFlashcard: (card: Flashcard) => Promise<void>;
  deleteFlashcard: (id: string) => Promise<void>;
  reviewFlashcard: (id: string, remembered: boolean) => Promise<void>;
  saveQuiz: (quiz: Quiz) => Promise<void>;
  deleteQuiz: (id: string) => Promise<void>;
  recordQuizAttempt: (attempt: QuizAttempt) => Promise<void>;

  // Streak Freeze
  useStreakFreeze: (dateKey: string, reason?: string) => Promise<{ ok: boolean; message: string }>;

  // AI History
  saveAIConversation: (conv: AIConversation) => Promise<void>;
  deleteAIConversation: (id: string) => Promise<void>;
  clearAllAIHistory: () => Promise<void>;
  saveAIMessage: (msg: AIMessage) => Promise<void>;

  // Backup / Restore / Clear
  buildBackupPayload: () => BackupPayload;
  restoreFromBackup: (payload: BackupPayload) => Promise<void>;
  clearAllCurrentUserData: () => Promise<void>;

  // Internal Gamification Evaluation
  evaluateGamification: () => Promise<void>;
  awardXP: (
    source: XPTransaction['source'],
    amount: number,
    description: string,
    idempotencyKey: string,
    dateKey?: string
  ) => Promise<boolean>;
}

const emptySettings = createDefaultSettings('temp');

export const useDataStore = create<DataState>((set, get) => ({
  userId: null,
  loaded: false,
  loading: false,
  syncState: typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'online',
  lastSyncedAt: null,
  syncError: null,

  tasks: [],
  subjects: [],
  calendarEvents: [],
  reminders: [],
  notifications: [],
  studySessions: [],
  studyGoals: [],
  folders: [],
  notes: [],
  materials: [],
  attachments: [],
  groupProjects: [],
  exams: [],
  flashcards: [],
  quizzes: [],
  quizAttempts: [],
  streakFreezes: [],
  xpTransactions: [],
  userAchievements: [],
  aiConversations: [],
  aiMessagesByConv: {},
  settings: emptySettings,

  loadForUser: async (userId) => {
    set({ loading: true, userId });
    const [
      tasks, subjects, calendarEvents, reminders, notifications,
      studySessions, studyGoals, folders, notes, materials,
      attachments, groupProjects, exams, flashcards, quizzes,
      quizAttempts, streakFreezes, xpTransactions, userAchievements,
      aiConversations, storedSettings,
    ] = await Promise.all([
      dbGetByUser('tasks', userId),
      dbGetByUser('subjects', userId),
      dbGetByUser('calendarEvents', userId),
      dbGetByUser('reminders', userId),
      dbGetByUser('notifications', userId),
      dbGetByUser('studySessions', userId),
      dbGetByUser('studyGoals', userId),
      dbGetByUser('folders', userId),
      dbGetByUser('notes', userId),
      dbGetByUser('materials', userId),
      dbGetByUser('attachments', userId),
      dbGetByUser('groupProjects', userId),
      dbGetByUser('exams', userId),
      dbGetByUser('flashcards', userId),
      dbGetByUser('quizzes', userId),
      dbGetByUser('quizAttempts', userId),
      dbGetByUser('streakFreezes', userId),
      dbGetByUser('xpTransactions', userId),
      dbGetByUser('userAchievements', userId),
      dbGetByUser('aiConversations', userId),
      dbGet('settings', userId),
    ]);

    const settings = storedSettings ?? createDefaultSettings(userId);
    if (!storedSettings) await dbPut('settings', settings);

    const aiMessagesByConv: Record<string, AIMessage[]> = {};
    for (const c of aiConversations) {
      const msgs = await dbGetMessagesByConversation(c.id);
      aiMessagesByConv[c.id] = msgs.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    }

    // Recalculate overdue flag purely in memory / persist only real changes
    const hydratedTasks = tasks.map((t) =>
      isTaskOverdue(t.deadline, t.dueTime, t.status, new Date(), settings.timezone)
        ? { ...t, status: 'overdue' as const }
        : t
    );

    set({
      loaded: true,
      loading: false,
      tasks: hydratedTasks,
      subjects,
      calendarEvents,
      reminders,
      notifications: notifications.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      studySessions: studySessions.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      studyGoals,
      folders,
      notes: notes.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
      materials: materials.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
      attachments,
      groupProjects,
      exams: exams.sort((a, b) => a.date.localeCompare(b.date)),
      flashcards,
      quizzes,
      quizAttempts: quizAttempts.sort((a, b) => b.completedAt.localeCompare(a.completedAt)),
      streakFreezes,
      xpTransactions: xpTransactions.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      userAchievements,
      aiConversations: aiConversations.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
      aiMessagesByConv,
      settings,
    });

    useUIStore.getState().applyAppearanceAndMotion(settings);
    get().syncWidgets();
    if (isSupabaseConfigured && navigator.onLine) {
      void get().syncNow();
    }
  },

  resetMemoryState: () => {
    set({
      userId: null, loaded: false, loading: false,
      tasks: [], subjects: [], calendarEvents: [], reminders: [], notifications: [],
      studySessions: [], studyGoals: [], folders: [], notes: [], materials: [],
      attachments: [], groupProjects: [], exams: [], flashcards: [], quizzes: [],
      quizAttempts: [], streakFreezes: [], xpTransactions: [], userAchievements: [],
      aiConversations: [], aiMessagesByConv: {}, settings: createDefaultSettings('temp'),
    });
  },

  setOnlineFlag: (online) => {
    set({ syncState: online ? 'online' : 'offline' });
    if (online && isSupabaseConfigured) {
      void get().syncNow();
    }
  },

  syncNow: async () => {
    const uid = get().userId;
    if (!uid || !isSupabaseConfigured) return;
    if (!navigator.onLine) {
      set({ syncState: 'offline' });
      return;
    }
    set({ syncState: 'syncing', syncError: null });
    const res = await flushSyncQueue(uid);
    if (res.failed > 0) {
      set({ syncState: 'sync_failed', syncError: res.error });
    } else {
      set({ syncState: 'synced', lastSyncedAt: new Date().toISOString(), syncError: null });
    }
  },

  syncWidgets: (pomodoro) => {
    const s = get();
    if (!s.userId) return;
    const todayKey = toDateKey(new Date(), s.settings.timezone);
    const stats = computeStreakStats({
      sessions: s.studySessions,
      tasks: s.tasks,
      xpTransactions: s.xpTransactions,
      notes: s.notes,
      freezes: s.streakFreezes,
      dailyTargetMinutes: s.settings.streakDailyTargetMinutes,
      restDays: s.settings.restDays,
      timezone: s.settings.timezone,
      streakStartDate: s.settings.streakStartDate,
      todayKey,
    });
    const subjectMap = new Map(s.subjects.map((sub) => [sub.id, sub.name]));
    const activeTasks = s.tasks.filter((t) => !t.archived && t.status !== 'done');
    const dueToday = activeTasks.filter((t) => t.deadline === todayKey);
    const upcoming = activeTasks
      .filter((t) => t.deadline && t.deadline >= todayKey)
      .sort((a, b) => (a.deadline || '').localeCompare(b.deadline || ''))[0];
    const weekday = new Date().getDay() === 0 ? 7 : new Date().getDay();
    const todayClasses = s.subjects.flatMap((sub) =>
      sub.schedules
        .filter((sc) => sc.dayOfWeek === weekday)
        .map((sc) => ({
          subject: sub.name,
          startTime: sc.startTime,
          endTime: sc.endTime,
          room: sc.room || sub.classroom,
          teacher: sub.teacher,
        }))
    ).sort((a, b) => a.startTime.localeCompare(b.startTime));

    const recentWeekDots = Array.from({ length: 7 }, (_, i) => {
      const k = addDaysToKey(todayKey, i - 6);
      return { date: k, status: stats.dayMap.get(k)?.status ?? 'future' };
    });

    void pushWidgetSnapshot({
      updatedAt: new Date().toISOString(),
      dateKey: todayKey,
      currentStreak: stats.currentStreak,
      longestStreak: stats.longestStreak,
      totalActiveDays: stats.totalActiveDays,
      todayStudyMinutes: stats.todaySummary.studyMinutes,
      dailyTargetMinutes: s.settings.streakDailyTargetMinutes,
      todayXp: stats.todaySummary.xpEarned,
      totalTasks: activeTasks.length,
      tasksDueToday: dueToday.length,
      topTasks: activeTasks.slice(0, 5).map((t) => ({
        id: t.id,
        title: t.title,
        subject: (t.subjectId && subjectMap.get(t.subjectId)) || 'Umum',
        priority: t.priority,
        deadline: t.deadline || '',
        done: t.status === 'done',
      })),
      upcomingDeadline: upcoming
        ? {
            id: upcoming.id,
            title: upcoming.title,
            deadline: upcoming.deadline || '',
            priority: upcoming.priority,
            subject: (upcoming.subjectId && subjectMap.get(upcoming.subjectId)) || 'Umum',
          }
        : null,
      todayClasses,
      recentWeekDots,
      pomodoroState: pomodoro?.state ?? 'idle',
      pomodoroEndTimeMs: pomodoro?.endTimeMs ?? null,
      pomodoroRemainingSeconds: pomodoro?.remainingSec ?? s.settings.pomodoroFocusMinutes * 60,
      theme: s.settings.theme,
      accentColor: s.settings.accentColor,
    });
  },

  updateSettings: async (patch) => {
    const uid = get().userId;
    if (!uid) return;
    const next: UserSettings = { ...get().settings, ...patch, id: uid, userId: uid, updatedAt: new Date().toISOString() };
    await dbPut('settings', next);
    await enqueueSync('settings', uid, 'upsert', next);
    set({ settings: next });
    useUIStore.getState().applyAppearanceAndMotion(next);
    get().syncWidgets();
  },

  awardXP: async (source, amount, description, idempotencyKey, dateKey) => {
    const uid = get().userId;
    if (!uid || amount <= 0) return false;
    const exists = get().xpTransactions.some((t) => t.idempotencyKey === idempotencyKey);
    if (exists) return false; // Anti XP farming / anti duplikasi!
    const tx: XPTransaction = {
      id: createId('xp'),
      userId: uid,
      source,
      amount,
      description,
      dateKey: dateKey || toDateKey(new Date(), get().settings.timezone),
      idempotencyKey,
      createdAt: new Date().toISOString(),
    };
    await dbPut('xpTransactions', tx);
    await enqueueSync('xpTransactions', tx.id, 'upsert', tx);
    set((s) => ({ xpTransactions: [tx, ...s.xpTransactions] }));
    return true;
  },

  evaluateGamification: async () => {
    const s = get();
    if (!s.userId) return;
    const todayKey = toDateKey(new Date(), s.settings.timezone);
    const stats = computeStreakStats({
      sessions: s.studySessions,
      tasks: s.tasks,
      xpTransactions: s.xpTransactions,
      notes: s.notes,
      freezes: s.streakFreezes,
      dailyTargetMinutes: s.settings.streakDailyTargetMinutes,
      restDays: s.settings.restDays,
      timezone: s.settings.timezone,
      streakStartDate: s.settings.streakStartDate,
      todayKey,
    });

    // Daily goal bonus
    if (stats.todaySummary.studyMinutes >= s.settings.streakDailyTargetMinutes) {
      await get().awardXP(
        'daily_goal',
        XP_RULES.DAILY_GOAL_REACHED,
        `Target belajar harian tercapai (${todayKey})`,
        `daily-goal:${s.userId}:${todayKey}`,
        todayKey
      );
    }

    // Streak milestones (sekali seumur hidup per milestone)
    for (const ms of STREAK_MILESTONES) {
      if (stats.longestStreak >= ms.days) {
        const awarded = await get().awardXP(
          'streak_milestone',
          ms.xpReward,
          `Milestone streak ${ms.days} hari: ${ms.title}`,
          `milestone:${s.userId}:${ms.id}`,
          todayKey
        );
        if (awarded) {
          useUIStore.getState().pushToast({
            title: `Streak ${ms.days} Hari!`,
            description: `${ms.title} terbuka (+${ms.xpReward} XP)`,
            variant: 'achievement',
          });
          useUIStore.getState().triggerCelebration();
          if (s.settings.notifyAchievements) {
            await get().addNotification({
              title: `Milestone Streak: ${ms.title}`,
              body: `Selamat! Kamu mencapai ${ms.days} hari belajar konsisten (+${ms.xpReward} XP).`,
              kind: 'achievement',
              targetRoute: 'streak',
              targetId: ms.id,
            });
          }
        }
      }
    }

    // Achievements
    const unlockedIds = new Set(get().userAchievements.map((u) => u.achievementId));
    for (const def of ACHIEVEMENT_DEFS) {
      if (unlockedIds.has(def.id)) continue;
      const prog = evaluateAchievementProgress(def, {
        tasks: get().tasks,
        sessions: get().studySessions,
        quizAttempts: get().quizAttempts,
        flashcards: get().flashcards,
        longestStreak: stats.longestStreak,
      });
      if (prog >= def.target) {
        const ua: UserAchievement = {
          id: createId('ach'),
          userId: s.userId,
          achievementId: def.id,
          unlockedAt: new Date().toISOString(),
        };
        await dbPut('userAchievements', ua);
        await enqueueSync('userAchievements', ua.id, 'upsert', ua);
        set((st) => ({ userAchievements: [...st.userAchievements, ua] }));
        await get().awardXP('achievement', def.xpReward, `Badge terbuka: ${def.title}`, `ach:${s.userId}:${def.id}`, todayKey);
        useUIStore.getState().pushToast({
          title: `Badge Baru: ${def.title}`,
          description: `+${def.xpReward} XP ditambahkan!`,
          variant: 'achievement',
        });
        useUIStore.getState().triggerCelebration();
      }
    }
    get().syncWidgets();
  },

  saveTask: async (task) => {
    const uid = get().userId;
    if (!uid) return;
    const isOver = isTaskOverdue(task.deadline, task.dueTime, task.status, new Date(), get().settings.timezone);
    const normalized: Task = {
      ...task,
      userId: uid,
      status: isOver ? 'overdue' : task.status,
      updatedAt: new Date().toISOString(),
    };
    await dbPut('tasks', normalized);
    await enqueueSync('tasks', normalized.id, 'upsert', normalized);
    set((s) => {
      const idx = s.tasks.findIndex((t) => t.id === normalized.id);
      const next = idx >= 0 ? s.tasks.map((t) => (t.id === normalized.id ? normalized : t)) : [normalized, ...s.tasks];
      return { tasks: next };
    });
    if (normalized.status === 'done') {
      await get().awardXP('task_completed', XP_RULES.TASK_COMPLETED, `Menyelesaikan tugas: ${normalized.title}`, `task:${normalized.id}`);
    }
    await get().evaluateGamification();
  },

  deleteTask: async (id) => {
    await dbDelete('tasks', id);
    await enqueueSync('tasks', id, 'delete', null);
    set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }));
    get().syncWidgets();
  },

  toggleTaskComplete: async (id) => {
    const existing = get().tasks.find((t) => t.id === id);
    if (!existing) return;
    const willComplete = existing.status !== 'done';
    const next: Task = {
      ...existing,
      status: willComplete ? 'done' : 'in_progress',
      progress: willComplete ? 100 : Math.min(existing.progress, 75),
      submittedAt: willComplete ? new Date().toISOString() : null,
      updatedAt: new Date().toISOString(),
    };
    await get().saveTask(next);
    if (willComplete) {
      useUIStore.getState().pushToast({ title: 'Tugas selesai!', description: `"${existing.title}" sudah beres.`, variant: 'success' });
    }
  },

  duplicateTask: async (id) => {
    const existing = get().tasks.find((t) => t.id === id);
    if (!existing) return;
    const now = new Date().toISOString();
    const copy: Task = {
      ...existing,
      id: createId('task'),
      title: `${existing.title} (Salinan)`,
      status: 'not_started',
      progress: 0,
      submittedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    await get().saveTask(copy);
  },

  bulkUpdateTasks: async (ids, patch) => {
    for (const id of ids) {
      const t = get().tasks.find((x) => x.id === id);
      if (t) await get().saveTask({ ...t, ...patch });
    }
  },

  saveSubject: async (subject) => {
    const uid = get().userId;
    if (!uid) return;
    const normalized: Subject = { ...subject, userId: uid, updatedAt: new Date().toISOString() };
    await dbPut('subjects', normalized);
    await enqueueSync('subjects', normalized.id, 'upsert', normalized);
    set((s) => {
      const exists = s.subjects.some((x) => x.id === normalized.id);
      return { subjects: exists ? s.subjects.map((x) => (x.id === normalized.id ? normalized : x)) : [...s.subjects, normalized] };
    });
    get().syncWidgets();
  },

  deleteSubject: async (id) => {
    await dbDelete('subjects', id);
    await enqueueSync('subjects', id, 'delete', null);
    set((s) => ({ subjects: s.subjects.filter((x) => x.id !== id) }));
    get().syncWidgets();
  },

  applySubjectTemplate: async (items) => {
    const uid = get().userId;
    if (!uid) return;
    const existingNames = new Set(get().subjects.map((s) => s.name.toLowerCase()));
    const now = new Date().toISOString();
    for (const item of items) {
      if (existingNames.has(item.name.toLowerCase())) continue;
      await get().saveSubject({
        id: createId('sub'),
        userId: uid,
        name: item.name,
        icon: item.icon,
        color: item.color,
        teacher: '',
        classroom: '',
        description: '',
        schedules: [],
        createdAt: now,
        updatedAt: now,
      });
    }
  },

  saveEvent: async (ev) => {
    const uid = get().userId;
    if (!uid) return;
    const normalized: CalendarEvent = { ...ev, userId: uid, updatedAt: new Date().toISOString() };
    await dbPut('calendarEvents', normalized);
    await enqueueSync('calendarEvents', normalized.id, 'upsert', normalized);
    set((s) => {
      const exists = s.calendarEvents.some((x) => x.id === normalized.id);
      return {
        calendarEvents: exists
          ? s.calendarEvents.map((x) => (x.id === normalized.id ? normalized : x))
          : [...s.calendarEvents, normalized],
      };
    });
  },

  deleteEvent: async (id) => {
    await dbDelete('calendarEvents', id);
    await enqueueSync('calendarEvents', id, 'delete', null);
    set((s) => ({ calendarEvents: s.calendarEvents.filter((x) => x.id !== id) }));
  },

  addNotification: async (n) => {
    const uid = get().userId;
    if (!uid) return;
    const item: NotificationItem = {
      ...n,
      id: createId('notif'),
      userId: uid,
      read: false,
      createdAt: new Date().toISOString(),
    };
    await dbPut('notifications', item);
    await enqueueSync('notifications', item.id, 'upsert', item);
    set((s) => ({ notifications: [item, ...s.notifications] }));
    if (get().settings.browserNotificationsEnabled) {
      showBrowserNotification(item.title, item.body);
    }
  },

  markNotificationRead: async (id) => {
    const existing = get().notifications.find((n) => n.id === id);
    if (!existing) return;
    const updated = { ...existing, read: true };
    await dbPut('notifications', updated);
    await enqueueSync('notifications', id, 'upsert', updated);
    set((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? updated : n)) }));
  },

  markAllNotificationsRead: async () => {
    for (const n of get().notifications) {
      if (!n.read) await get().markNotificationRead(n.id);
    }
  },

  deleteNotification: async (id) => {
    await dbDelete('notifications', id);
    await enqueueSync('notifications', id, 'delete', null);
    set((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) }));
  },

  logStudySession: async (sessionInput) => {
    const uid = get().userId;
    if (!uid) return;
    if (get().studySessions.some((s) => s.idempotencyKey === sessionInput.idempotencyKey)) return;
    const session: StudySession = {
      ...sessionInput,
      id: createId('sess'),
      userId: uid,
      createdAt: new Date().toISOString(),
    };
    await dbPut('studySessions', session);
    await enqueueSync('studySessions', session.id, 'upsert', session);
    set((s) => ({ studySessions: [session, ...s.studySessions] }));
    if (session.validated && session.durationMinutes > 0) {
      const xp = Math.max(5, Math.floor(session.durationMinutes / 5) * XP_RULES.STUDY_PER_5_MIN) +
        (session.source === 'pomodoro' ? XP_RULES.POMODORO_BONUS : 0);
      await get().awardXP(
        session.source === 'pomodoro' ? 'pomodoro' : 'study_session',
        xp,
        `Sesi belajar ${session.durationMinutes} menit (${session.source})`,
        `xp-sess:${session.idempotencyKey}`,
        session.date
      );
    }
    await get().evaluateGamification();
  },

  saveStudyGoal: async (goal) => {
    const uid = get().userId;
    if (!uid) return;
    const normalized: StudyGoal = { ...goal, userId: uid, updatedAt: new Date().toISOString() };
    await dbPut('studyGoals', normalized);
    await enqueueSync('studyGoals', normalized.id, 'upsert', normalized);
    set((s) => {
      const exists = s.studyGoals.some((x) => x.id === normalized.id);
      return { studyGoals: exists ? s.studyGoals.map((x) => (x.id === normalized.id ? normalized : x)) : [...s.studyGoals, normalized] };
    });
  },

  deleteStudyGoal: async (id) => {
    await dbDelete('studyGoals', id);
    await enqueueSync('studyGoals', id, 'delete', null);
    set((s) => ({ studyGoals: s.studyGoals.filter((x) => x.id !== id) }));
  },

  saveFolder: async (folder) => {
    const uid = get().userId;
    if (!uid) return;
    const normalized: Folder = { ...folder, userId: uid };
    await dbPut('folders', normalized);
    await enqueueSync('folders', normalized.id, 'upsert', normalized);
    set((s) => ({ folders: [...s.folders.filter((f) => f.id !== normalized.id), normalized] }));
  },

  deleteFolder: async (id) => {
    await dbDelete('folders', id);
    await enqueueSync('folders', id, 'delete', null);
    set((s) => ({ folders: s.folders.filter((f) => f.id !== id) }));
  },

  saveNote: async (note) => {
    const uid = get().userId;
    if (!uid) return;
    const normalized: Note = { ...note, userId: uid, updatedAt: new Date().toISOString() };
    await dbPut('notes', normalized);
    await enqueueSync('notes', normalized.id, 'upsert', normalized);
    set((s) => {
      const exists = s.notes.some((x) => x.id === normalized.id);
      const next = exists ? s.notes.map((x) => (x.id === normalized.id ? normalized : x)) : [normalized, ...s.notes];
      return { notes: next.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)) };
    });
  },

  deleteNote: async (id) => {
    await dbDelete('notes', id);
    await enqueueSync('notes', id, 'delete', null);
    set((s) => ({ notes: s.notes.filter((x) => x.id !== id) }));
  },

  saveMaterial: async (mat) => {
    const uid = get().userId;
    if (!uid) return;
    const normalized: LearningMaterial = { ...mat, userId: uid, updatedAt: new Date().toISOString() };
    await dbPut('materials', normalized);
    await enqueueSync('materials', normalized.id, 'upsert', normalized);
    set((s) => {
      const exists = s.materials.some((x) => x.id === normalized.id);
      return { materials: exists ? s.materials.map((x) => (x.id === normalized.id ? normalized : x)) : [normalized, ...s.materials] };
    });
  },

  deleteMaterial: async (id) => {
    await dbDelete('materials', id);
    await enqueueSync('materials', id, 'delete', null);
    set((s) => ({ materials: s.materials.filter((x) => x.id !== id) }));
  },

  uploadAttachment: async (file, linkedType, linkedId) => {
    const uid = get().userId!;
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const now = new Date().toISOString();
    const meta: AttachmentMeta = {
      id: createId('att'),
      userId: uid,
      name: file.name,
      mimeType: file.type || 'application/octet-stream',
      size: file.size,
      extension: ext,
      linkedType,
      linkedId,
      storageLocation: 'indexeddb',
      remotePath: null,
      createdAt: now,
      updatedAt: now,
    };
    const db = await getDB();
    await db.put('attachmentBlobs', { id: meta.id, blob: file, mimeType: meta.mimeType });
    await db.put('attachments', meta);
    set((s) => ({ attachments: [meta, ...s.attachments] }));
    return meta;
  },

  getAttachmentBlob: async (id) => {
    const db = await getDB();
    const row = await db.get('attachmentBlobs', id);
    return row?.blob ?? null;
  },

  renameAttachment: async (id, newName) => {
    const existing = get().attachments.find((a) => a.id === id);
    if (!existing) return;
    const updated: AttachmentMeta = { ...existing, name: newName.trim() || existing.name, updatedAt: new Date().toISOString() };
    await dbPut('attachments', updated);
    set((s) => ({ attachments: s.attachments.map((a) => (a.id === id ? updated : a)) }));
  },

  deleteAttachment: async (id) => {
    await dbDelete('attachments', id);
    await dbDelete('attachmentBlobs', id);
    set((s) => ({ attachments: s.attachments.filter((a) => a.id !== id) }));
  },

  saveGroupProject: async (project) => {
    const uid = get().userId;
    if (!uid) return;
    const normalized: GroupProject = { ...project, userId: uid, updatedAt: new Date().toISOString() };
    await dbPut('groupProjects', normalized);
    await enqueueSync('groupProjects', normalized.id, 'upsert', normalized);
    set((s) => {
      const exists = s.groupProjects.some((x) => x.id === normalized.id);
      return { groupProjects: exists ? s.groupProjects.map((x) => (x.id === normalized.id ? normalized : x)) : [normalized, ...s.groupProjects] };
    });
  },

  deleteGroupProject: async (id) => {
    await dbDelete('groupProjects', id);
    await enqueueSync('groupProjects', id, 'delete', null);
    set((s) => ({ groupProjects: s.groupProjects.filter((x) => x.id !== id) }));
  },

  saveExam: async (exam) => {
    const uid = get().userId;
    if (!uid) return;
    const normalized: ExamSchedule = { ...exam, userId: uid, updatedAt: new Date().toISOString() };
    await dbPut('exams', normalized);
    await enqueueSync('exams', normalized.id, 'upsert', normalized);
    set((s) => {
      const exists = s.exams.some((x) => x.id === normalized.id);
      const next = exists ? s.exams.map((x) => (x.id === normalized.id ? normalized : x)) : [...s.exams, normalized];
      return { exams: next.sort((a, b) => a.date.localeCompare(b.date)) };
    });
  },

  deleteExam: async (id) => {
    await dbDelete('exams', id);
    await enqueueSync('exams', id, 'delete', null);
    set((s) => ({ exams: s.exams.filter((x) => x.id !== id) }));
  },

  saveFlashcard: async (card) => {
    const uid = get().userId;
    if (!uid) return;
    const normalized: Flashcard = { ...card, userId: uid, updatedAt: new Date().toISOString() };
    await dbPut('flashcards', normalized);
    await enqueueSync('flashcards', normalized.id, 'upsert', normalized);
    set((s) => {
      const exists = s.flashcards.some((x) => x.id === normalized.id);
      return { flashcards: exists ? s.flashcards.map((x) => (x.id === normalized.id ? normalized : x)) : [normalized, ...s.flashcards] };
    });
  },

  deleteFlashcard: async (id) => {
    await dbDelete('flashcards', id);
    await enqueueSync('flashcards', id, 'delete', null);
    set((s) => ({ flashcards: s.flashcards.filter((x) => x.id !== id) }));
  },

  reviewFlashcard: async (id, remembered) => {
    const card = get().flashcards.find((c) => c.id === id);
    if (!card) return;
    const todayKey = toDateKey(new Date(), get().settings.timezone);
    const interval = remembered ? Math.min(30, Math.max(1, card.correctCount + 1) * 2) : 1;
    const updated: Flashcard = {
      ...card,
      reviewCount: card.reviewCount + 1,
      correctCount: card.correctCount + (remembered ? 1 : 0),
      nextReviewDate: addDaysToKey(todayKey, interval),
      updatedAt: new Date().toISOString(),
    };
    await get().saveFlashcard(updated);
    await get().awardXP(
      'flashcard_review',
      XP_RULES.FLASHCARD_REVIEW,
      `Mengulas flashcard: ${card.deck}`,
      `fc:${card.id}:${updated.reviewCount}`,
      todayKey
    );
    await get().evaluateGamification();
  },

  saveQuiz: async (quiz) => {
    const uid = get().userId;
    if (!uid) return;
    const normalized: Quiz = { ...quiz, userId: uid, updatedAt: new Date().toISOString() };
    await dbPut('quizzes', normalized);
    await enqueueSync('quizzes', normalized.id, 'upsert', normalized);
    set((s) => {
      const exists = s.quizzes.some((x) => x.id === normalized.id);
      return { quizzes: exists ? s.quizzes.map((x) => (x.id === normalized.id ? normalized : x)) : [normalized, ...s.quizzes] };
    });
  },

  deleteQuiz: async (id) => {
    await dbDelete('quizzes', id);
    await enqueueSync('quizzes', id, 'delete', null);
    set((s) => ({ quizzes: s.quizzes.filter((x) => x.id !== id) }));
  },

  recordQuizAttempt: async (attempt) => {
    const uid = get().userId;
    if (!uid) return;
    const normalized: QuizAttempt = { ...attempt, userId: uid };
    await dbPut('quizAttempts', normalized);
    await enqueueSync('quizAttempts', normalized.id, 'upsert', normalized);
    set((s) => ({ quizAttempts: [normalized, ...s.quizAttempts] }));
    const todayKey = toDateKey(new Date(), get().settings.timezone);
    await get().awardXP(
      'quiz_completed',
      XP_RULES.QUIZ_COMPLETED,
      `Menyelesaikan kuis: ${normalized.quizTitle} (${normalized.percentage}%)`,
      `quiz:${normalized.id}`,
      todayKey
    );
    await get().evaluateGamification();
  },

  useStreakFreeze: async (dateKey, reason = 'Hari istirahat terjadwal') => {
    const s = get();
    if (!s.userId) return { ok: false, message: 'Belum masuk akun.' };
    if (s.streakFreezes.some((f) => f.dateUsed === dateKey)) {
      return { ok: false, message: 'Streak Freeze sudah dipakai untuk tanggal ini.' };
    }
    const remaining = s.settings.streakFreezeAvailable - s.streakFreezes.length;
    if (remaining <= 0) {
      return { ok: false, message: 'Kuota Streak Freeze-mu sudah habis.' };
    }
    const freeze: StreakFreeze = {
      id: createId('freeze'),
      userId: s.userId,
      dateUsed: dateKey,
      reason,
      createdAt: new Date().toISOString(),
    };
    await dbPut('streakFreezes', freeze);
    await enqueueSync('streakFreezes', freeze.id, 'upsert', freeze);
    set((st) => ({ streakFreezes: [freeze, ...st.streakFreezes] }));
    get().syncWidgets();
    return { ok: true, message: `Streak Freeze aktif untuk ${dateKey}.` };
  },

  saveAIConversation: async (conv) => {
    const uid = get().userId;
    if (!uid) return;
    const normalized: AIConversation = { ...conv, userId: uid, updatedAt: new Date().toISOString() };
    await dbPut('aiConversations', normalized);
    await enqueueSync('aiConversations', normalized.id, 'upsert', normalized);
    set((s) => {
      const exists = s.aiConversations.some((x) => x.id === normalized.id);
      const next = exists ? s.aiConversations.map((x) => (x.id === normalized.id ? normalized : x)) : [normalized, ...s.aiConversations];
      return { aiConversations: next.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)) };
    });
  },

  deleteAIConversation: async (id) => {
    const msgs = get().aiMessagesByConv[id] ?? [];
    for (const m of msgs) await dbDelete('aiMessages', m.id);
    await dbDelete('aiConversations', id);
    await enqueueSync('aiConversations', id, 'delete', null);
    set((s) => {
      const copy = { ...s.aiMessagesByConv };
      delete copy[id];
      return { aiConversations: s.aiConversations.filter((c) => c.id !== id), aiMessagesByConv: copy };
    });
  },

  clearAllAIHistory: async () => {
    const convs = [...get().aiConversations];
    for (const c of convs) await get().deleteAIConversation(c.id);
  },

  saveAIMessage: async (msg) => {
    await dbPut('aiMessages', msg);
    await enqueueSync('aiMessages', msg.id, 'upsert', msg);
    set((s) => {
      const existing = s.aiMessagesByConv[msg.conversationId] ?? [];
      const has = existing.some((m) => m.id === msg.id);
      const next = has ? existing.map((m) => (m.id === msg.id ? msg : m)) : [...existing, msg];
      return { aiMessagesByConv: { ...s.aiMessagesByConv, [msg.conversationId]: next } };
    });
  },

  buildBackupPayload: () => {
    const s = get();
    return {
      schemaVersion: BACKUP_SCHEMA_VERSION,
      app: 'TUGASIN!',
      exportedAt: new Date().toISOString(),
      data: {
        tasks: s.tasks,
        subjects: s.subjects,
        calendarEvents: s.calendarEvents,
        reminders: s.reminders,
        notifications: s.notifications,
        studySessions: s.studySessions,
        studyGoals: s.studyGoals,
        folders: s.folders,
        notes: s.notes,
        materials: s.materials,
        attachments: s.attachments,
        groupProjects: s.groupProjects,
        exams: s.exams,
        flashcards: s.flashcards,
        quizzes: s.quizzes,
        quizAttempts: s.quizAttempts,
        streakFreezes: s.streakFreezes,
        xpTransactions: s.xpTransactions,
        userAchievements: s.userAchievements,
        aiConversations: s.aiConversations,
        aiMessages: Object.values(s.aiMessagesByConv).flat(),
        settings: s.settings,
      },
    };
  },

  restoreFromBackup: async (payload) => {
    const uid = get().userId;
    if (!uid) return;
    await dbClearAllUserData(uid);
    const d = payload.data;
    const putAll = async <T extends { id: string; userId?: string }>(store: Parameters<typeof dbPut>[0], list: T[] = []) => {
      for (const item of list) {
        await dbPut(store, { ...item, userId: uid } as never);
      }
    };
    await putAll('tasks', d.tasks);
    await putAll('subjects', d.subjects);
    await putAll('calendarEvents', d.calendarEvents);
    await putAll('reminders', d.reminders);
    await putAll('notifications', d.notifications);
    await putAll('studySessions', d.studySessions);
    await putAll('studyGoals', d.studyGoals);
    await putAll('folders', d.folders);
    await putAll('notes', d.notes);
    await putAll('materials', d.materials);
    await putAll('attachments', d.attachments);
    await putAll('groupProjects', d.groupProjects);
    await putAll('exams', d.exams);
    await putAll('flashcards', d.flashcards);
    await putAll('quizzes', d.quizzes);
    await putAll('quizAttempts', d.quizAttempts);
    await putAll('streakFreezes', d.streakFreezes);
    await putAll('xpTransactions', d.xpTransactions);
    await putAll('userAchievements', d.userAchievements);
    await putAll('aiConversations', d.aiConversations);
    for (const msg of d.aiMessages ?? []) {
      await dbPut('aiMessages', msg);
    }
    if (d.settings) {
      await dbPut('settings', { ...d.settings, id: uid, userId: uid });
    }
    await get().loadForUser(uid);
  },

  clearAllCurrentUserData: async () => {
    const uid = get().userId;
    if (!uid) return;
    await dbClearAllUserData(uid);
    await get().loadForUser(uid);
  },
}));
