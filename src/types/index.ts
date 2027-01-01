export type PastelToken = 'sky' | 'lavender' | 'butter' | 'peach' | 'mint';
export type AccentPalette = 'pastel-sky' | 'pastel-lavender' | 'pastel-butter' | 'pastel-peach';
export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'archived';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type PomodoroMode = 'focus' | 'short_break' | 'long_break';
export type ExamType = 'kuis' | 'ulangan' | 'uts' | 'uas' | 'praktik';
export type AppRoute = 'dashboard' | 'tasks' | 'schedule' | 'focus' | 'study' | 'gamification' | 'ai' | 'settings';

export interface BaseEntity {
  id: string;
  user_id: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

// 1. profiles
export interface Profile extends BaseEntity {
  display_name: string;
  username?: string | null;
  avatar_url?: string | null;
  school_name: string;
  grade_level: string;
  timezone: string;
  bio: string;
  level: number;
  total_xp: number;
  coins: number;
}

// 2. user_preferences
export interface UserPreferences extends BaseEntity {
  accent_palette: AccentPalette;
  pomodoro_focus_min: number;
  pomodoro_short_break_min: number;
  pomodoro_long_break_min: number;
  daily_xp_goal: number;
  sound_enabled: boolean;
  reminders_enabled: boolean;
  reduce_motion: boolean;
  widget_sync_enabled: boolean;
}

// 3. academic_terms
export interface AcademicTerm extends BaseEntity {
  name: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

// 4. subjects
export interface Subject extends BaseEntity {
  term_id?: string | null;
  name: string;
  code: string;
  teacher_name: string;
  room: string;
  color_token: PastelToken;
  icon: string;
  target_hours_weekly: number;
}

// 5. schedules
export interface ScheduleEntry extends BaseEntity {
  subject_id: string;
  day_of_week: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  start_time: string;
  end_time: string;
  room: string;
  notes: string;
}

// 6. tasks
export interface Task extends BaseEntity {
  subject_id?: string | null;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_date?: string | null;
  estimated_minutes: number;
  xp_reward: number;
  completed_at?: string | null;
  sort_order: number;
}

// 7. subtasks
export interface Subtask extends BaseEntity {
  task_id: string;
  title: string;
  is_done: boolean;
  sort_order: number;
}

// 8. task_tags
export interface TaskTag extends BaseEntity {
  name: string;
  color_token: PastelToken;
}

// 9. task_tag_links
export interface TaskTagLink extends BaseEntity {
  task_id: string;
  tag_id: string;
}

// 10. exams
export interface Exam extends BaseEntity {
  subject_id?: string | null;
  title: string;
  exam_type: ExamType;
  exam_date: string;
  room: string;
  syllabus: string;
  readiness_score: number;
}

// 11. note_folders
export interface NoteFolder extends BaseEntity {
  name: string;
  color_token: PastelToken;
}

// 12. study_notes
export interface StudyNote extends BaseEntity {
  subject_id?: string | null;
  folder_id?: string | null;
  title: string;
  content_md: string;
  summary_ai: string;
  is_pinned: boolean;
}

// 13. flashcard_decks
export interface FlashcardDeck extends BaseEntity {
  subject_id?: string | null;
  title: string;
  description: string;
  color_token: PastelToken;
}

// 14. flashcards (SM-2)
export interface Flashcard extends BaseEntity {
  deck_id: string;
  front_text: string;
  back_text: string;
  hint: string;
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  next_review_at: string;
}

// 15. flashcard_reviews
export interface FlashcardReview extends BaseEntity {
  flashcard_id: string;
  rating: 1 | 2 | 3 | 4;
  reviewed_at: string;
}

// 16. quizzes
export interface Quiz extends BaseEntity {
  subject_id?: string | null;
  title: string;
  source_note_id?: string | null;
  difficulty: 'easy' | 'normal' | 'hard';
}

// 17. quiz_questions
export interface QuizQuestion extends BaseEntity {
  quiz_id: string;
  question_text: string;
  options_json: string[];
  correct_index: number;
  explanation: string;
  sort_order: number;
}

// 18. quiz_attempts
export interface QuizAttempt extends BaseEntity {
  quiz_id: string;
  score: number;
  total_questions: number;
  xp_earned: number;
  completed_at: string;
}

// 19. pomodoro_sessions
export interface PomodoroSession extends BaseEntity {
  task_id?: string | null;
  subject_id?: string | null;
  mode: PomodoroMode;
  duration_minutes: number;
  completed: boolean;
  xp_earned: number;
  started_at: string;
  ended_at?: string | null;
}

// 20. streaks
export interface Streak extends BaseEntity {
  current_streak: number;
  longest_streak: number;
  freeze_count: number;
  last_active_date?: string | null;
}

// 21. streak_logs
export interface StreakLog extends BaseEntity {
  activity_date: string;
  xp_total: number;
  tasks_done: number;
  focus_minutes: number;
  used_freeze: boolean;
}

// 22. xp_transactions
export interface XpTransaction extends BaseEntity {
  source_type: 'task' | 'pomodoro' | 'flashcard' | 'quiz' | 'quest' | 'achievement' | 'streak_bonus' | 'shop' | 'manual';
  source_id?: string | null;
  xp_delta: number;
  coin_delta: number;
  description: string;
}

// 23. achievements
export interface Achievement {
  id: string;
  code: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  target_value: number;
  xp_reward: number;
  coin_reward: number;
  created_at: string;
  updated_at: string;
}

// 24. user_achievements
export interface UserAchievement extends BaseEntity {
  achievement_id: string;
  progress_value: number;
  unlocked_at?: string | null;
}

// 25. daily_quests
export interface DailyQuest extends BaseEntity {
  quest_date: string;
  quest_code: string;
  title: string;
  target_value: number;
  current_value: number;
  xp_reward: number;
  coin_reward: number;
  claimed_at?: string | null;
}

// 26. reward_items
export interface RewardItem {
  id: string;
  code: string;
  name: string;
  description: string;
  item_type: 'streak_freeze' | 'theme' | 'mascot_accessory' | 'badge_frame';
  coin_cost: number;
  icon: string;
  created_at: string;
  updated_at: string;
}

// 27. user_inventory
export interface UserInventoryItem extends BaseEntity {
  reward_item_id: string;
  quantity: number;
  is_equipped: boolean;
}

// 28. ai_conversations
export interface AiMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  created_at: string;
}

export interface AiConversation extends BaseEntity {
  title: string;
  subject_id?: string | null;
  messages_json: AiMessage[];
  model_used: string;
}

// 29. sync_queue
export interface SyncQueueItem extends BaseEntity {
  entity_name: EntityName;
  entity_id: string;
  operation: 'upsert' | 'delete';
  payload_json: Record<string, unknown>;
  client_timestamp: string;
  synced_at?: string | null;
  status: 'pending' | 'synced' | 'conflict' | 'error';
  error_message?: string;
}

export type EntityName =
  | 'profiles'
  | 'user_preferences'
  | 'academic_terms'
  | 'subjects'
  | 'schedules'
  | 'tasks'
  | 'subtasks'
  | 'task_tags'
  | 'task_tag_links'
  | 'exams'
  | 'note_folders'
  | 'study_notes'
  | 'flashcard_decks'
  | 'flashcards'
  | 'flashcard_reviews'
  | 'quizzes'
  | 'quiz_questions'
  | 'quiz_attempts'
  | 'pomodoro_sessions'
  | 'streaks'
  | 'streak_logs'
  | 'xp_transactions'
  | 'achievements'
  | 'user_achievements'
  | 'daily_quests'
  | 'reward_items'
  | 'user_inventory'
  | 'ai_conversations'
  | 'sync_queue';

export interface WidgetSnapshotPayload {
  updatedAt: string;
  displayName: string;
  level: number;
  levelTitle: string;
  xpInLevel: number;
  xpForNextLevel: number;
  streakDays: number;
  freezeCount: number;
  focusMinutesToday: number;
  dailyXpToday: number;
  dailyXpGoal: number;
  topTasks: Array<{
    id: string;
    title: string;
    subject: string;
    colorToken: PastelToken;
    isDone: boolean;
    dueLabel: string;
  }>;
}

export interface ToastNotice {
  id: string;
  message: string;
  tone: 'sky' | 'lavender' | 'butter' | 'peach' | 'mint';
  xpBadge?: string;
}
