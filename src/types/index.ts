export type Priority = 'low' | 'normal' | 'high' | 'urgent';
export type TaskStatus = 'not_started' | 'in_progress' | 'waiting' | 'done';
export type ComputedTaskStatus = TaskStatus | 'overdue';
export type TaskType = 'PR' | 'Project' | 'Presentation' | 'Paper' | 'Practicum' | 'Exam' | 'Quiz' | 'Group Assignment' | 'Individual Assignment' | 'Other';
export type SubmissionStatus = 'not_started' | 'in_progress' | 'ready' | 'submitted' | 'revision' | 'graded';
export interface Subtask { id: string; title: string; completed: boolean; }
export interface Task {
  id: string; title: string; description: string; subjectId: string; teacher: string;
  createdAt: string; updatedAt: string; deadlineDate: string; deadlineTime: string;
  priority: Priority; status: TaskStatus; type: TaskType; submissionStatus: SubmissionStatus;
  estimatedMinutes: number; progress: number; subtasks: Subtask[]; notes: string; tags: string[];
  referenceUrl?: string; archived?: boolean;
}
export interface Subject { id: string; name: string; teacher: string; room: string; color: string; icon: string; description: string; scheduleDay: string; scheduleTime: string; }
export interface CalendarEvent { id: string; title: string; date: string; time: string; category: 'deadline' | 'schedule' | 'exam' | 'presentation' | 'school' | 'holiday' | 'personal'; description?: string; subjectId?: string; }
export interface Note { id: string; title: string; content: string; subjectId: string; folder: string; tags: string[]; pinned: boolean; favorite: boolean; archived: boolean; updatedAt: string; }
export interface LearningMaterial { id: string; title: string; topic: string; subjectId: string; category: string; content: string; tags: string[]; createdAt: string; }
export interface Flashcard { id: string; subjectId: string; question: string; answer: string; mastered: boolean; }
export interface StudySession { id: string; subjectId: string; durationMinutes: number; completedAt: string; mode: 'focus' | 'short_break' | 'long_break'; }
export interface ExamSchedule { id: string; title: string; subjectId: string; date: string; time: string; topics: string[]; readiness: number; notes: string; }
export interface GroupProject { id: string; name: string; subjectId: string; description: string; deadline: string; members: { id: string; name: string; role: string; progress: number }[]; notes: string; }
export interface AppNotification { id: string; title: string; message: string; createdAt: string; read: boolean; type: 'reminder' | 'deadline' | 'system' | 'achievement'; }
export interface AIMessage { id: string; role: 'user' | 'assistant'; content: string; timestamp: string; tool?: string; }
export interface AIConversation { id: string; title: string; messages: AIMessage[]; updatedAt: string; }
export interface UserSettings { theme: 'light' | 'dark' | 'system'; language: 'id' | 'en'; accentColor: string; dailyStudyGoalMinutes: number; pomodoroFocus: number; pomodoroShortBreak: number; pomodoroLongBreak: number; notificationsEnabled: boolean; aiModel: string; userName: string; }
export type PageId = 'dashboard' | 'tasks' | 'calendar' | 'subjects' | 'planner' | 'notes' | 'materials' | 'groups' | 'exams' | 'analytics' | 'achievements' | 'ai' | 'notifications' | 'settings';
