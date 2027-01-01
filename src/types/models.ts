import type { FestiveModeSelection } from '../features/festive/types';
export type AppRoute =
  | 'dashboard'
  | 'tasks'
  | 'calendar'
  | 'subjects'
  | 'planner'
  | 'pomodoro'
  | 'notes'
  | 'materials'
  | 'groups'
  | 'exams'
  | 'flashcards'
  | 'quiz'
  | 'calculator'
  | 'analytics'
  | 'achievements'
  | 'streak'
  | 'ai'
  | 'notifications'
  | 'profile'
  | 'settings';

export type TaskPriority = 'low' | 'normal' | 'high' | 'urgent';
export type TaskStatus = 'not_started' | 'in_progress' | 'waiting' | 'done' | 'overdue';
export type TaskType =
  | 'pr'
  | 'project'
  | 'presentation'
  | 'paper'
  | 'practicum'
  | 'exam'
  | 'quiz'
  | 'group'
  | 'individual'
  | 'other';

export type SubmissionStatus =
  | 'not_started'
  | 'in_progress'
  | 'ready'
  | 'submitted'
  | 'revision'
  | 'graded';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

export interface TaskLink {
  id: string;
  label: string;
  url: string;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  subjectId: string | null;
  teacher: string;
  createdDate: string; // YYYY-MM-DD
  deadline: string | null; // YYYY-MM-DD
  dueTime: string | null; // HH:MM
  priority: TaskPriority;
  status: TaskStatus;
  type: TaskType;
  attachmentIds: string[];
  notes: string;
  estimatedMinutes: number;
  progress: number; // 0-100
  subtasks: Subtask[];
  tags: string[];
  links: TaskLink[];
  archived: boolean;
  submissionStatus: SubmissionStatus;
  submittedAt: string | null;
  grade: string;
  createdAt: string;
  updatedAt: string;
}

export interface ScheduleSlot {
  id: string;
  dayOfWeek: number; // 1=Sen ... 7=Min
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  room: string;
}

export interface Subject {
  id: string;
  userId: string;
  name: string;
  icon: string;
  color: string;
  teacher: string;
  classroom: string;
  description: string;
  schedules: ScheduleSlot[];
  createdAt: string;
  updatedAt: string;
}

export type CalendarEventType =
  | 'task_deadline'
  | 'class'
  | 'exam'
  | 'presentation'
  | 'school_event'
  | 'holiday'
  | 'personal';

export type ReminderPreset = '5m' | '15m' | '30m' | '1h' | '1d' | 'custom' | 'none';

export interface CalendarEvent {
  id: string;
  userId: string;
  title: string;
  description: string;
  type: CalendarEventType;
  date: string; // YYYY-MM-DD
  startTime: string | null;
  endTime: string | null;
  subjectId: string | null;
  taskId: string | null;
  color: string;
  reminder: ReminderPreset;
  customReminderMinutes: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface Reminder {
  id: string;
  userId: string;
  title: string;
  message: string;
  kind: 'task' | 'class' | 'exam' | 'goal' | 'event' | 'streak' | 'achievement';
  triggerAt: string; // ISO
  targetRoute: AppRoute;
  targetId: string | null;
  fired: boolean;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  body: string;
  kind: 'task' | 'class' | 'exam' | 'goal' | 'event' | 'streak' | 'achievement' | 'system';
  read: boolean;
  targetRoute: AppRoute | null;
  targetId: string | null;
  createdAt: string;
}

export interface StudySession {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD in user timezone
  timezone: string;
  subjectId: string | null;
  taskId: string | null;
  source: 'pomodoro' | 'manual' | 'flashcard' | 'quiz' | 'task_completion';
  durationMinutes: number;
  pomodoroCount: number;
  startedAt: string;
  endedAt: string;
  validated: boolean;
  notes: string;
  idempotencyKey: string;
  createdAt: string;
}

export interface StudyGoal {
  id: string;
  userId: string;
  period: 'daily' | 'weekly';
  targetMinutes: number;
  subjectId: string | null;
  title: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Folder {
  id: string;
  userId: string;
  name: string;
  scope: 'notes' | 'materials';
  color: string;
  createdAt: string;
}

export interface Note {
  id: string;
  userId: string;
  title: string;
  content: string;
  folderId: string | null;
  subjectId: string | null;
  taskId: string | null;
  dateKey: string | null; // Terhubung ke Journal / Streak Calendar
  isJournal: boolean;
  journalLearned: string;
  journalDifficulties: string;
  journalNextGoals: string;
  tags: string[];
  pinned: boolean;
  favorite: boolean;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LearningMaterial {
  id: string;
  userId: string;
  title: string;
  description: string;
  subjectId: string | null;
  folderId: string | null;
  topic: string;
  category: string;
  tags: string[];
  url: string;
  attachmentIds: string[];
  aiSummary: string;
  createdAt: string;
  updatedAt: string;
}

export interface AttachmentMeta {
  id: string;
  userId: string;
  name: string;
  mimeType: string;
  size: number;
  extension: string;
  linkedType: 'task' | 'material' | 'note' | 'general';
  linkedId: string | null;
  storageLocation: 'indexeddb' | 'supabase';
  remotePath: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface GroupMember {
  id: string;
  name: string;
  role: string;
  progress: number;
}

export interface GroupTaskItem {
  id: string;
  title: string;
  assigneeId: string | null;
  deadline: string | null;
  done: boolean;
}

export interface GroupProject {
  id: string;
  userId: string;
  name: string;
  subjectId: string | null;
  description: string;
  deadline: string | null;
  members: GroupMember[];
  tasks: GroupTaskItem[];
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExamChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface ExamSchedule {
  id: string;
  userId: string;
  title: string;
  subjectId: string | null;
  date: string; // YYYY-MM-DD
  time: string | null;
  room: string;
  materialIds: string[];
  studyGoalMinutes: number;
  checklist: ExamChecklistItem[];
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Flashcard {
  id: string;
  userId: string;
  deck: string;
  subjectId: string | null;
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  reviewCount: number;
  correctCount: number;
  nextReviewDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface QuizQuestion {
  id: string;
  type: 'multiple_choice' | 'true_false';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  userId: string;
  title: string;
  subjectId: string | null;
  questions: QuizQuestion[];
  createdAt: string;
  updatedAt: string;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  quizId: string;
  quizTitle: string;
  answers: number[];
  score: number;
  total: number;
  percentage: number;
  completedAt: string;
}

export type StreakDayStatus = 'active' | 'partial' | 'missed' | 'future' | 'today' | 'rest';

export interface DailyActivitySummary {
  date: string;
  status: StreakDayStatus;
  studyMinutes: number;
  pomodoroSessions: number;
  tasksCompleted: number;
  flashcardsReviewed: number;
  quizzesCompleted: number;
  xpEarned: number;
  progressRatio: number; // 0..1
  journalCount: number;
  hasFreeze: boolean;
}

export interface StreakFreeze {
  id: string;
  userId: string;
  dateUsed: string; // YYYY-MM-DD
  reason: string;
  createdAt: string;
}

export interface StreakHistoryPeriod {
  startDate: string;
  endDate: string;
  length: number;
  active: boolean;
}

export interface StreakMilestoneDef {
  days: number;
  id: string;
  title: string;
  description: string;
  xpReward: number;
  icon: string;
}

export interface XPTransaction {
  id: string;
  userId: string;
  source:
    | 'task_completed'
    | 'study_session'
    | 'pomodoro'
    | 'flashcard_review'
    | 'quiz_completed'
    | 'daily_goal'
    | 'streak_milestone'
    | 'achievement';
  amount: number;
  description: string;
  dateKey: string;
  idempotencyKey: string;
  createdAt: string;
}

export type AchievementCategory =
  | 'consistency'
  | 'tasks'
  | 'duration'
  | 'pomodoro'
  | 'quiz'
  | 'flashcards'
  | 'milestones';

export interface AchievementDef {
  id: string;
  category: AchievementCategory;
  title: string;
  description: string;
  xpReward: number;
  target: number;
  icon: string;
}

export interface UserAchievement {
  id: string;
  userId: string;
  achievementId: string;
  unlockedAt: string;
}

export interface AIMessageAttachment {
  id: string;
  kind: 'image' | 'file';
  name: string;
  mimeType: string;
  size: number;
  dataUrl?: string;
  textContent?: string;
}

export interface AIMessage {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  toolUsed: string | null;
  model: string | null;
  createdAt: string;
  error?: boolean;
  attachments?: AIMessageAttachment[];
}

export interface AIConversation {
  id: string;
  userId: string;
  title: string;
  subjectId: string | null;
  language: 'id' | 'en';
  draft: string;
  createdAt: string;
  updatedAt: string;
}

export type SyncState = 'online' | 'offline' | 'syncing' | 'synced' | 'sync_failed';

export interface SyncQueueItem {
  id: string;
  entity: string;
  recordId: string;
  operation: 'upsert' | 'delete';
  payload: unknown;
  createdAt: string;
  retries: number;
  lastError: string | null;
}

export type AccentTheme = 'blue' | 'lavender' | 'peach' | 'mint';
export type ThemeMode = FestiveModeSelection | 'light' | 'dark' | 'system';
export type FontSizeOption = 'small' | 'medium' | 'large';
export type MotionIntensity = 'soft' | 'normal' | 'playful';

export interface DashboardWidgetConfig {
  id: string;
  label: string;
  visible: boolean;
  order: number;
}

export interface UserSettings {
  id: string;
  userId: string;
  language: 'id' | 'en';
  dateFormat: 'dd/mm/yyyy' | 'dd MMM yyyy' | 'yyyy-mm-dd';
  timeFormat: '24h' | '12h';
  timezone: string;
  theme: ThemeMode;
  accentColor: AccentTheme;
  fontSize: FontSizeOption;
  motionEnabled: boolean;
  reducedMotion: boolean;
  respectSystemMotion: boolean;
  motionIntensity: MotionIntensity;
  streakDailyTargetMinutes: number;
  streakStartDate: string | null; // YYYY-MM-DD — mulai evaluasi agar tidak menandai masa lalu sebelum akun dibuat sebagai "missed"
  streakFreezeAvailable: number;
  restDays: number[]; // 1..7 (e.g. Sunday=7)
  pomodoroFocusMinutes: number;
  pomodoroShortBreakMinutes: number;
  pomodoroLongBreakMinutes: number;
  notifyReminders: boolean;
  notifyStreak: boolean;
  notifyAchievements: boolean;
  browserNotificationsEnabled: boolean;
  defaultReminderPreset: ReminderPreset;
  aiProxyUrl: string;
  aiModel: string;
  aiTemperature: number;
  aiMaxTokens: number;
  aiStreaming: boolean;
  aiLanguage: 'id' | 'en';
  dashboardWidgets: DashboardWidgetConfig[];
  updatedAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  school: string;
  grade: string;
  mode: 'supabase' | 'guest';
  createdAt: string;
  updatedAt: string;
}

export interface BackupPayload {
  schemaVersion: number;
  app: 'TUGASIN!';
  exportedAt: string;
  data: {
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
    aiMessages: AIMessage[];
    settings: UserSettings | null;
  };
}
