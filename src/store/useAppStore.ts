import { create } from 'zustand';
import type {
  AiConversation,
  AiMessage,
  AppRoute,
  DailyQuest,
  Exam,
  Flashcard,
  FlashcardDeck,
  PomodoroMode,
  PomodoroSession,
  Profile,
  Quiz,
  QuizQuestion,
  ScheduleEntry,
  Streak,
  StreakLog,
  StudyNote,
  Subject,
  Subtask,
  SyncQueueItem,
  Task,
  TaskPriority,
  TaskStatus,
  ToastNotice,
  UserAchievement,
  UserInventoryItem,
  UserPreferences,
  WidgetSnapshotPayload,
  XpTransaction,
} from '@/types';
import {
  ACHIEVEMENT_CATALOG,
  REWARD_CATALOG,
  XP_RULES,
  computeLevelFromTotalXp,
} from '@/constants/gamification';
import { LOCAL_USER_ID, buildSeedData } from '@/constants/seeds';
import { dbClearAll, dbGetAll, dbPut, dbPutMany } from '@/lib/db';
import { enqueueMutation, flushSyncOutbox } from '@/lib/syncEngine';
import { consumePendingWidgetToggles, syncWidgetSnapshot } from '@/lib/nativeBridge';
import { playChime } from '@/lib/audio';
import { formatDueLabel, sm2Review, todayDateKey, uid } from '@/lib/utils';

interface AppState {
  hydrated: boolean;
  route: AppRoute;
  isOnline: boolean;
  syncStatus: 'local-only' | 'offline' | 'syncing' | 'synced' | 'error';
  syncMessage: string;
  pendingSyncCount: number;
  toasts: ToastNotice[];

  // 29-entity reactive state
  profile: Profile | null;
  preferences: UserPreferences | null;
  subjects: Subject[];
  schedules: ScheduleEntry[];
  tasks: Task[];
  subtasks: Subtask[];
  exams: Exam[];
  studyNotes: StudyNote[];
  flashcardDecks: FlashcardDeck[];
  flashcards: Flashcard[];
  quizzes: Quiz[];
  quizQuestions: QuizQuestion[];
  pomodoroSessions: PomodoroSession[];
  streak: Streak | null;
  streakLogs: StreakLog[];
  xpTransactions: XpTransaction[];
  userAchievements: UserAchievement[];
  dailyQuests: DailyQuest[];
  inventory: UserInventoryItem[];
  aiConversations: AiConversation[];

  // Actions
  hydrate: () => Promise<void>;
  setRoute: (route: AppRoute) => void;
  setOnline: (online: boolean) => void;
  pushToast: (message: string, tone?: ToastNotice['tone'], xpBadge?: string) => void;
  dismissToast: (id: string) => void;

  // Task actions
  addTask: (input: { title: string; description?: string; subject_id?: string | null; priority: TaskPriority; due_date?: string | null; estimated_minutes?: number }) => Promise<void>;
  toggleTaskDone: (taskId: string) => Promise<void>;
  setTaskStatus: (taskId: string, status: TaskStatus) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  addSubtask: (taskId: string, title: string) => Promise<void>;
  toggleSubtask: (subtaskId: string) => Promise<void>;

  // Subject & Schedule actions
  addSubject: (name: string, color_token: Subject['color_token'], room?: string, teacher?: string) => Promise<void>;
  addSchedule: (entry: Omit<ScheduleEntry, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => Promise<void>;

  // Pomodoro & XP
  completePomodoro: (mode: PomodoroMode, minutes: number, taskId?: string | null, subjectId?: string | null) => Promise<void>;
  awardXp: (xp: number, coins: number, sourceType: XpTransaction['source_type'], description: string, sourceId?: string | null) => Promise<void>;
  claimQuest: (questId: string) => Promise<void>;
  buyRewardItem: (rewardId: string) => Promise<void>;

  // Study Notes & Flashcards
  addNote: (title: string, content_md: string, subject_id?: string | null) => Promise<void>;
  deleteNote: (noteId: string) => Promise<void>;
  addFlashcard: (deckId: string, front: string, back: string, hint?: string) => Promise<void>;
  reviewFlashcard: (cardId: string, rating: 1 | 2 | 3 | 4) => Promise<void>;
  recordQuizAttempt: (quizId: string, score: number, total: number) => Promise<void>;

  // AI Conversations
  appendAiTurn: (convId: string | null, userText: string, assistantText: string, model: string) => Promise<string>;

  // Preferences, Profile & Sync
  updateProfile: (patch: Partial<Pick<Profile, 'display_name' | 'school_name' | 'grade_level' | 'bio'>>) => Promise<void>;
  updatePreferences: (patch: Partial<UserPreferences>) => Promise<void>;
  triggerSync: () => Promise<void>;
  resetDemoData: () => Promise<void>;
  syncNativeWidgets: () => Promise<void>;
}

const PRIORITY_XP: Record<TaskPriority, number> = {
  low: XP_RULES.TASK_LOW,
  medium: XP_RULES.TASK_MEDIUM,
  high: XP_RULES.TASK_HIGH,
  urgent: XP_RULES.TASK_URGENT,
};

export const useAppStore = create<AppState>((set, get) => ({
  hydrated: false,
  route: 'dashboard',
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  syncStatus: 'local-only',
  syncMessage: 'Tersimpan lokal di IndexedDB',
  pendingSyncCount: 0,
  toasts: [],

  profile: null,
  preferences: null,
  subjects: [],
  schedules: [],
  tasks: [],
  subtasks: [],
  exams: [],
  studyNotes: [],
  flashcardDecks: [],
  flashcards: [],
  quizzes: [],
  quizQuestions: [],
  pomodoroSessions: [],
  streak: null,
  streakLogs: [],
  xpTransactions: [],
  userAchievements: [],
  dailyQuests: [],
  inventory: [],
  aiConversations: [],

  hydrate: async () => {
    const existingProfiles = await dbGetAll<Profile>('profiles');
    if (existingProfiles.length === 0) {
      const seed = buildSeedData();
      await dbPut('profiles', seed.profile);
      await dbPut('user_preferences', seed.preferences);
      await dbPutMany('academic_terms', seed.terms);
      await dbPutMany('subjects', seed.subjects);
      await dbPutMany('schedules', seed.schedules);
      await dbPutMany('tasks', seed.tasks);
      await dbPutMany('subtasks', seed.subtasks);
      await dbPutMany('task_tags', seed.taskTags);
      await dbPutMany('exams', seed.exams);
      await dbPutMany('note_folders', seed.noteFolders);
      await dbPutMany('study_notes', seed.studyNotes);
      await dbPutMany('flashcard_decks', seed.flashcardDecks);
      await dbPutMany('flashcards', seed.flashcards);
      await dbPutMany('quizzes', seed.quizzes);
      await dbPutMany('quiz_questions', seed.quizQuestions);
      await dbPutMany('pomodoro_sessions', seed.pomodoroSessions);
      await dbPut('streaks', seed.streak);
      await dbPutMany('streak_logs', seed.streakLogs);
      await dbPutMany('xp_transactions', seed.xpTransactions);
      await dbPutMany('achievements', ACHIEVEMENT_CATALOG);
      await dbPutMany('reward_items', REWARD_CATALOG);
      await dbPutMany('daily_quests', seed.dailyQuests);
    }

    const [
      profiles,
      prefs,
      subjects,
      schedules,
      tasks,
      subtasks,
      exams,
      studyNotes,
      flashcardDecks,
      flashcards,
      quizzes,
      quizQuestions,
      pomodoroSessions,
      streaks,
      streakLogs,
      xpTransactions,
      userAchievements,
      dailyQuests,
      inventory,
      aiConversations,
      syncQueue,
    ] = await Promise.all([
      dbGetAll<Profile>('profiles'),
      dbGetAll<UserPreferences>('user_preferences'),
      dbGetAll<Subject>('subjects'),
      dbGetAll<ScheduleEntry>('schedules'),
      dbGetAll<Task>('tasks'),
      dbGetAll<Subtask>('subtasks'),
      dbGetAll<Exam>('exams'),
      dbGetAll<StudyNote>('study_notes'),
      dbGetAll<FlashcardDeck>('flashcard_decks'),
      dbGetAll<Flashcard>('flashcards'),
      dbGetAll<Quiz>('quizzes'),
      dbGetAll<QuizQuestion>('quiz_questions'),
      dbGetAll<PomodoroSession>('pomodoro_sessions'),
      dbGetAll<Streak>('streaks'),
      dbGetAll<StreakLog>('streak_logs'),
      dbGetAll<XpTransaction>('xp_transactions'),
      dbGetAll<UserAchievement>('user_achievements'),
      dbGetAll<DailyQuest>('daily_quests'),
      dbGetAll<UserInventoryItem>('user_inventory'),
      dbGetAll<AiConversation>('ai_conversations'),
      dbGetAll<SyncQueueItem>('sync_queue'),
    ]);

    const today = todayDateKey();
    let todaysQuests = dailyQuests.filter((q) => q.quest_date === today);
    if (todaysQuests.length === 0) {
      const now = new Date().toISOString();
      todaysQuests = [
        { id: `dq-${today}-1`, user_id: LOCAL_USER_ID, quest_date: today, quest_code: 'finish_1_task', title: 'Selesaikan 1 Tugas', target_value: 1, current_value: 0, xp_reward: 40, coin_reward: 15, claimed_at: null, created_at: now, updated_at: now },
        { id: `dq-${today}-2`, user_id: LOCAL_USER_ID, quest_date: today, quest_code: 'focus_25_min', title: 'Fokus 25 Menit', target_value: 25, current_value: 0, xp_reward: 35, coin_reward: 15, claimed_at: null, created_at: now, updated_at: now },
        { id: `dq-${today}-3`, user_id: LOCAL_USER_ID, quest_date: today, quest_code: 'review_3_cards', title: 'Ulas 3 Flashcard', target_value: 3, current_value: 0, xp_reward: 30, coin_reward: 10, claimed_at: null, created_at: now, updated_at: now },
      ];
      await dbPutMany('daily_quests', todaysQuests);
    }

    set({
      hydrated: true,
      profile: profiles[0] || null,
      preferences: prefs[0] || null,
      subjects: subjects.filter((s) => !s.deleted_at),
      schedules: schedules.filter((s) => !s.deleted_at),
      tasks: tasks.filter((t) => !t.deleted_at),
      subtasks: subtasks.filter((s) => !s.deleted_at),
      exams: exams.filter((e) => !e.deleted_at),
      studyNotes: studyNotes.filter((n) => !n.deleted_at),
      flashcardDecks: flashcardDecks.filter((d) => !d.deleted_at),
      flashcards: flashcards.filter((f) => !f.deleted_at),
      quizzes: quizzes.filter((q) => !q.deleted_at),
      quizQuestions,
      pomodoroSessions,
      streak: streaks[0] || null,
      streakLogs,
      xpTransactions: xpTransactions.sort((a, b) => b.created_at.localeCompare(a.created_at)),
      userAchievements,
      dailyQuests: todaysQuests,
      inventory,
      aiConversations: aiConversations.filter((c) => !c.deleted_at),
      pendingSyncCount: syncQueue.filter((q) => q.status === 'pending' || q.status === 'error').length,
    });

    // Apply any toggles performed from Android Jetpack Glance widget
    const widgetToggles = await consumePendingWidgetToggles();
    for (const tid of widgetToggles) {
      await get().toggleTaskDone(tid);
    }
    await get().syncNativeWidgets();
  },

  setRoute: (route) => set({ route }),
  setOnline: (isOnline) => set({ isOnline }),

  pushToast: (message, tone = 'sky', xpBadge) => {
    const id = uid('toast');
    set((s) => ({ toasts: [...s.toasts.slice(-3), { id, message, tone, xpBadge }] }));
    setTimeout(() => get().dismissToast(id), 3400);
  },

  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  addTask: async (input) => {
    const now = new Date().toISOString();
    const task: Task = {
      id: uid('task'),
      user_id: LOCAL_USER_ID,
      subject_id: input.subject_id || null,
      title: input.title.trim(),
      description: input.description?.trim() || '',
      status: 'todo',
      priority: input.priority,
      due_date: input.due_date || null,
      estimated_minutes: input.estimated_minutes || 30,
      xp_reward: PRIORITY_XP[input.priority],
      completed_at: null,
      sort_order: get().tasks.length + 1,
      created_at: now,
      updated_at: now,
    };
    await dbPut('tasks', task);
    await enqueueMutation('tasks', task.id, 'upsert', { ...task });
    set((s) => ({ tasks: [task, ...s.tasks], pendingSyncCount: s.pendingSyncCount + 1 }));
    playChime('click', get().preferences?.sound_enabled ?? true);
    get().pushToast(`Tugas "${task.title}" ditambahkan!`, 'sky');
    await get().syncNativeWidgets();
  },

  toggleTaskDone: async (taskId) => {
    const task = get().tasks.find((t) => t.id === taskId);
    if (!task) return;
    const markingDone = task.status !== 'done';
    const now = new Date().toISOString();
    const updated: Task = {
      ...task,
      status: markingDone ? 'done' : 'todo',
      completed_at: markingDone ? now : null,
      updated_at: now,
    };
    await dbPut('tasks', updated);
    await enqueueMutation('tasks', updated.id, 'upsert', { ...updated });
    set((s) => ({
      tasks: s.tasks.map((t) => (t.id === taskId ? updated : t)),
      pendingSyncCount: s.pendingSyncCount + 1,
    }));

    if (markingDone) {
      await get().awardXp(updated.xp_reward, Math.max(8, Math.round(updated.xp_reward / 3)), 'task', `Selesai: ${updated.title}`, updated.id);
      const q = get().dailyQuests.find((dq) => dq.quest_code === 'finish_1_task');
      if (q && q.current_value < q.target_value) {
        const uq = { ...q, current_value: q.current_value + 1, updated_at: now };
        await dbPut('daily_quests', uq);
        set((s) => ({ dailyQuests: s.dailyQuests.map((d) => (d.id === uq.id ? uq : d)) }));
      }
      playChime('success', get().preferences?.sound_enabled ?? true);
    }
    await get().syncNativeWidgets();
  },

  setTaskStatus: async (taskId, status) => {
    if (status === 'done') return get().toggleTaskDone(taskId);
    const task = get().tasks.find((t) => t.id === taskId);
    if (!task) return;
    const updated = { ...task, status, updated_at: new Date().toISOString() };
    await dbPut('tasks', updated);
    await enqueueMutation('tasks', updated.id, 'upsert', { ...updated });
    set((s) => ({ tasks: s.tasks.map((t) => (t.id === taskId ? updated : t)), pendingSyncCount: s.pendingSyncCount + 1 }));
    await get().syncNativeWidgets();
  },

  deleteTask: async (taskId) => {
    const task = get().tasks.find((t) => t.id === taskId);
    if (!task) return;
    const now = new Date().toISOString();
    const deleted = { ...task, deleted_at: now, updated_at: now };
    await dbPut('tasks', deleted);
    await enqueueMutation('tasks', taskId, 'delete', { id: taskId });
    set((s) => ({ tasks: s.tasks.filter((t) => t.id !== taskId), pendingSyncCount: s.pendingSyncCount + 1 }));
    get().pushToast('Tugas dihapus', 'peach');
    await get().syncNativeWidgets();
  },

  addSubtask: async (taskId, title) => {
    const now = new Date().toISOString();
    const sub: Subtask = {
      id: uid('sub'),
      user_id: LOCAL_USER_ID,
      task_id: taskId,
      title: title.trim(),
      is_done: false,
      sort_order: get().subtasks.filter((s) => s.task_id === taskId).length + 1,
      created_at: now,
      updated_at: now,
    };
    await dbPut('subtasks', sub);
    set((s) => ({ subtasks: [...s.subtasks, sub] }));
  },

  toggleSubtask: async (subtaskId) => {
    const sub = get().subtasks.find((s) => s.id === subtaskId);
    if (!sub) return;
    const updated = { ...sub, is_done: !sub.is_done, updated_at: new Date().toISOString() };
    await dbPut('subtasks', updated);
    set((s) => ({ subtasks: s.subtasks.map((x) => (x.id === subtaskId ? updated : x)) }));
    if (updated.is_done) {
      await get().awardXp(XP_RULES.SUBTASK_DONE, 3, 'task', `Subtugas: ${updated.title}`, updated.id);
    }
  },

  addSubject: async (name, color_token, room = '', teacher_name = '') => {
    const now = new Date().toISOString();
    const subj: Subject = {
      id: uid('subj'),
      user_id: LOCAL_USER_ID,
      term_id: 'term-2027-g',
      name: name.trim(),
      code: name.slice(0, 3).toUpperCase(),
      teacher_name,
      room,
      color_token,
      icon: 'book',
      target_hours_weekly: 3,
      created_at: now,
      updated_at: now,
    };
    await dbPut('subjects', subj);
    set((s) => ({ subjects: [...s.subjects, subj] }));
    get().pushToast(`Mapel "${subj.name}" ditambahkan!`, color_token);
  },

  addSchedule: async (entry) => {
    const now = new Date().toISOString();
    const sch: ScheduleEntry = { ...entry, id: uid('sch'), user_id: LOCAL_USER_ID, created_at: now, updated_at: now };
    await dbPut('schedules', sch);
    set((s) => ({ schedules: [...s.schedules, sch] }));
    get().pushToast('Jadwal kelas disimpan!', 'lavender');
  },

  completePomodoro: async (mode, minutes, taskId, subjectId) => {
    const now = new Date().toISOString();
    const xp = mode === 'focus' ? Math.max(15, Math.round((minutes / 5) * XP_RULES.POMODORO_PER_5_MIN)) : 0;
    const session: PomodoroSession = {
      id: uid('pom'),
      user_id: LOCAL_USER_ID,
      task_id: taskId || null,
      subject_id: subjectId || null,
      mode,
      duration_minutes: minutes,
      completed: true,
      xp_earned: xp,
      started_at: new Date(Date.now() - minutes * 60000).toISOString(),
      ended_at: now,
      created_at: now,
      updated_at: now,
    };
    await dbPut('pomodoro_sessions', session);
    set((s) => ({ pomodoroSessions: [session, ...s.pomodoroSessions] }));

    if (mode === 'focus') {
      await get().awardXp(xp, Math.round(xp / 2.5), 'pomodoro', `Pomodoro Fokus ${minutes} menit`, session.id);
      const q = get().dailyQuests.find((dq) => dq.quest_code === 'focus_25_min');
      if (q) {
        const uq = { ...q, current_value: Math.min(q.target_value, q.current_value + minutes), updated_at: now };
        await dbPut('daily_quests', uq);
        set((s) => ({ dailyQuests: s.dailyQuests.map((d) => (d.id === uq.id ? uq : d)) }));
      }
      playChime('timer', get().preferences?.sound_enabled ?? true);
    }
    await get().syncNativeWidgets();
  },

  awardXp: async (xp, coins, sourceType, description, sourceId) => {
    const profile = get().profile;
    if (!profile) return;
    const now = new Date().toISOString();
    const today = todayDateKey();

    const tx: XpTransaction = {
      id: uid('xp'),
      user_id: LOCAL_USER_ID,
      source_type: sourceType,
      source_id: sourceId || null,
      xp_delta: xp,
      coin_delta: coins,
      description,
      created_at: now,
      updated_at: now,
    };
    await dbPut('xp_transactions', tx);

    const newTotalXp = Math.max(0, profile.total_xp + xp);
    const levelInfo = computeLevelFromTotalXp(newTotalXp);
    const leveledUp = levelInfo.level > profile.level;
    const updatedProfile: Profile = {
      ...profile,
      total_xp: newTotalXp,
      level: levelInfo.level,
      coins: Math.max(0, profile.coins + coins),
      updated_at: now,
    };
    await dbPut('profiles', updatedProfile);

    // Update streak & today's log if positive XP earned
    let updatedStreak = get().streak;
    let updatedLogs = [...get().streakLogs];
    if (xp > 0) {
      const existingLog = updatedLogs.find((l) => l.activity_date === today);
      if (existingLog) {
        const nextLog = {
          ...existingLog,
          xp_total: existingLog.xp_total + xp,
          tasks_done: existingLog.tasks_done + (sourceType === 'task' ? 1 : 0),
          updated_at: now,
        };
        await dbPut('streak_logs', nextLog);
        updatedLogs = updatedLogs.map((l) => (l.id === nextLog.id ? nextLog : l));
      } else {
        const newLog: StreakLog = {
          id: `slog-${today}`,
          user_id: LOCAL_USER_ID,
          activity_date: today,
          xp_total: xp,
          tasks_done: sourceType === 'task' ? 1 : 0,
          focus_minutes: 0,
          used_freeze: false,
          created_at: now,
          updated_at: now,
        };
        await dbPut('streak_logs', newLog);
        updatedLogs = [...updatedLogs, newLog];
      }

      if (updatedStreak && updatedStreak.last_active_date !== today) {
        const nextStreakVal = updatedStreak.current_streak + 1;
        updatedStreak = {
          ...updatedStreak,
          current_streak: nextStreakVal,
          longest_streak: Math.max(updatedStreak.longest_streak, nextStreakVal),
          last_active_date: today,
          updated_at: now,
        };
        await dbPut('streaks', updatedStreak);
      }
    }

    set((s) => ({
      profile: updatedProfile,
      streak: updatedStreak,
      streakLogs: updatedLogs,
      xpTransactions: [tx, ...s.xpTransactions],
    }));

    if (xp > 0) {
      playChime('xp', get().preferences?.sound_enabled ?? true);
      get().pushToast(
        leveledUp ? `Naik ke Level ${levelInfo.level} (${levelInfo.title})!` : description,
        leveledUp ? 'butter' : 'mint',
        `+${xp} XP`
      );
    }
  },

  claimQuest: async (questId) => {
    const q = get().dailyQuests.find((dq) => dq.id === questId);
    if (!q || q.claimed_at || q.current_value < q.target_value) return;
    const now = new Date().toISOString();
    const updated = { ...q, claimed_at: now, updated_at: now };
    await dbPut('daily_quests', updated);
    set((s) => ({ dailyQuests: s.dailyQuests.map((d) => (d.id === questId ? updated : d)) }));
    await get().awardXp(q.xp_reward, q.coin_reward, 'quest', `Klaim Misi: ${q.title}`, q.id);
  },

  buyRewardItem: async (rewardId) => {
    const item = REWARD_CATALOG.find((r) => r.id === rewardId);
    const profile = get().profile;
    if (!item || !profile || profile.coins < item.coin_cost) {
      get().pushToast('Koin belum cukup, yuk selesaikan tugas!', 'peach');
      return;
    }
    const now = new Date().toISOString();
    const existing = get().inventory.find((i) => i.reward_item_id === rewardId);
    const nextInv: UserInventoryItem = existing
      ? { ...existing, quantity: existing.quantity + 1, is_equipped: true, updated_at: now }
      : { id: uid('inv'), user_id: LOCAL_USER_ID, reward_item_id: rewardId, quantity: 1, is_equipped: true, created_at: now, updated_at: now };
    await dbPut('user_inventory', nextInv);

    if (item.item_type === 'streak_freeze' && get().streak) {
      const s = { ...get().streak!, freeze_count: get().streak!.freeze_count + 1, updated_at: now };
      await dbPut('streaks', s);
      set({ streak: s });
    }

    await get().awardXp(0, -item.coin_cost, 'shop', `Beli: ${item.name}`, rewardId);
    set((s) => ({
      inventory: existing ? s.inventory.map((i) => (i.id === nextInv.id ? nextInv : i)) : [...s.inventory, nextInv],
    }));
    get().pushToast(`"${item.name}" berhasil dibeli!`, 'lavender');
  },

  addNote: async (title, content_md, subject_id) => {
    const now = new Date().toISOString();
    const note: StudyNote = {
      id: uid('note'),
      user_id: LOCAL_USER_ID,
      subject_id: subject_id || null,
      folder_id: 'fld-1',
      title: title.trim(),
      content_md,
      summary_ai: content_md.slice(0, 120),
      is_pinned: false,
      created_at: now,
      updated_at: now,
    };
    await dbPut('study_notes', note);
    set((s) => ({ studyNotes: [note, ...s.studyNotes] }));
    await get().awardXp(15, 5, 'manual', `Buat catatan: ${note.title}`, note.id);
  },

  deleteNote: async (noteId) => {
    const note = get().studyNotes.find((n) => n.id === noteId);
    if (!note) return;
    await dbPut('study_notes', { ...note, deleted_at: new Date().toISOString(), updated_at: new Date().toISOString() });
    set((s) => ({ studyNotes: s.studyNotes.filter((n) => n.id !== noteId) }));
  },

  addFlashcard: async (deckId, front_text, back_text, hint = '') => {
    const now = new Date().toISOString();
    const card: Flashcard = {
      id: uid('fc'),
      user_id: LOCAL_USER_ID,
      deck_id: deckId,
      front_text: front_text.trim(),
      back_text: back_text.trim(),
      hint: hint.trim(),
      ease_factor: 2.5,
      interval_days: 0,
      repetitions: 0,
      next_review_at: now,
      created_at: now,
      updated_at: now,
    };
    await dbPut('flashcards', card);
    set((s) => ({ flashcards: [...s.flashcards, card] }));
    get().pushToast('Flashcard ditambahkan!', 'lavender');
  },

  reviewFlashcard: async (cardId, rating) => {
    const card = get().flashcards.find((c) => c.id === cardId);
    if (!card) return;
    const now = new Date().toISOString();
    const sm2 = sm2Review(card, rating);
    const updated: Flashcard = { ...card, ...sm2, updated_at: now };
    await dbPut('flashcards', updated);
    await dbPut('flashcard_reviews', { id: uid('fcr'), user_id: LOCAL_USER_ID, flashcard_id: cardId, rating, reviewed_at: now, created_at: now, updated_at: now });
    set((s) => ({ flashcards: s.flashcards.map((c) => (c.id === cardId ? updated : c)) }));

    const q = get().dailyQuests.find((dq) => dq.quest_code === 'review_3_cards');
    if (q && q.current_value < q.target_value) {
      const uq = { ...q, current_value: q.current_value + 1, updated_at: now };
      await dbPut('daily_quests', uq);
      set((s) => ({ dailyQuests: s.dailyQuests.map((d) => (d.id === uq.id ? uq : d)) }));
    }
    await get().awardXp(XP_RULES.FLASHCARD_REVIEW, 2, 'flashcard', 'Ulas flashcard SM-2', cardId);
  },

  recordQuizAttempt: async (quizId, score, total) => {
    const now = new Date().toISOString();
    const xp = score * XP_RULES.QUIZ_CORRECT_BONUS;
    await dbPut('quiz_attempts', {
      id: uid('qa'),
      user_id: LOCAL_USER_ID,
      quiz_id: quizId,
      score,
      total_questions: total,
      xp_earned: xp,
      completed_at: now,
      created_at: now,
      updated_at: now,
    });
    await get().awardXp(xp, Math.max(5, score * 4), 'quiz', `Kuis selesai (${score}/${total})`, quizId);
  },

  appendAiTurn: async (convId, userText, assistantText, model) => {
    const now = new Date().toISOString();
    const userMsg: AiMessage = { id: uid('m'), role: 'user', content: userText, created_at: now };
    const botMsg: AiMessage = { id: uid('m'), role: 'assistant', content: assistantText, created_at: now };
    const existing = convId ? get().aiConversations.find((c) => c.id === convId) : null;
    if (existing) {
      const updated: AiConversation = {
        ...existing,
        messages_json: [...existing.messages_json, userMsg, botMsg],
        model_used: model,
        updated_at: now,
      };
      await dbPut('ai_conversations', updated);
      set((s) => ({ aiConversations: s.aiConversations.map((c) => (c.id === updated.id ? updated : c)) }));
      return updated.id;
    }
    const created: AiConversation = {
      id: uid('aic'),
      user_id: LOCAL_USER_ID,
      title: userText.slice(0, 36),
      messages_json: [userMsg, botMsg],
      model_used: model,
      created_at: now,
      updated_at: now,
    };
    await dbPut('ai_conversations', created);
    set((s) => ({ aiConversations: [created, ...s.aiConversations] }));
    return created.id;
  },

  updateProfile: async (patch) => {
    const cur = get().profile;
    if (!cur) return;
    const next = { ...cur, ...patch, updated_at: new Date().toISOString() };
    await dbPut('profiles', next);
    set({ profile: next });
    get().pushToast('Profil tersimpan!', 'sky');
    await get().syncNativeWidgets();
  },

  updatePreferences: async (patch) => {
    const cur = get().preferences;
    if (!cur) return;
    const next = { ...cur, ...patch, updated_at: new Date().toISOString() };
    await dbPut('user_preferences', next);
    set({ preferences: next });
    get().pushToast('Preferensi diperbarui!', 'lavender');
  },

  triggerSync: async () => {
    set({ syncStatus: 'syncing', syncMessage: 'Menyinkronkan...' });
    const res = await flushSyncOutbox();
    const q = await dbGetAll<SyncQueueItem>('sync_queue');
    set({
      syncStatus: res.mode === 'offline' ? 'offline' : res.mode === 'synced' ? 'synced' : res.mode === 'error' ? 'error' : 'local-only',
      syncMessage: res.message,
      pendingSyncCount: q.filter((x) => x.status === 'pending' || x.status === 'error').length,
    });
    get().pushToast(res.message, res.mode === 'error' ? 'peach' : 'sky');
  },

  resetDemoData: async () => {
    await dbClearAll();
    set({ hydrated: false });
    await get().hydrate();
    get().pushToast('Data demo berhasil direset!', 'butter');
  },

  syncNativeWidgets: async () => {
    const { profile, streak, tasks, subjects, pomodoroSessions, xpTransactions, preferences } = get();
    if (!profile) return;
    const lvl = computeLevelFromTotalXp(profile.total_xp);
    const today = todayDateKey();
    const focusMinutesToday = pomodoroSessions
      .filter((p) => p.mode === 'focus' && p.started_at.slice(0, 10) === today)
      .reduce((acc, p) => acc + p.duration_minutes, 0);
    const dailyXpToday = xpTransactions
      .filter((x) => x.xp_delta > 0 && x.created_at.slice(0, 10) === today)
      .reduce((acc, x) => acc + x.xp_delta, 0);

    const payload: WidgetSnapshotPayload = {
      updatedAt: new Date().toISOString(),
      displayName: profile.display_name,
      level: lvl.level,
      levelTitle: lvl.title,
      xpInLevel: lvl.xpInLevel,
      xpForNextLevel: lvl.xpForNextLevel,
      streakDays: streak?.current_streak || 0,
      freezeCount: streak?.freeze_count || 0,
      focusMinutesToday,
      dailyXpToday,
      dailyXpGoal: preferences?.daily_xp_goal || 120,
      topTasks: tasks
        .filter((t) => t.status !== 'archived')
        .slice(0, 4)
        .map((t) => {
          const subj = subjects.find((s) => s.id === t.subject_id);
          return {
            id: t.id,
            title: t.title,
            subject: subj?.name || 'Umum',
            colorToken: subj?.color_token || 'sky',
            isDone: t.status === 'done',
            dueLabel: formatDueLabel(t.due_date),
          };
        }),
    };
    await syncWidgetSnapshot(payload);
  },
}));
