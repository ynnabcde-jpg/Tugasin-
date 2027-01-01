import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  AIConversation,
  AIMessage,
  AttachmentMeta,
  CalendarEvent,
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
  SyncQueueItem,
  Task,
  UserAchievement,
  UserProfile,
  UserSettings,
  XPTransaction,
} from '@/types/models';

export const DB_NAME = 'tugasin-local-db';
export const DB_VERSION = 1;

interface TugasinDB extends DBSchema {
  profiles: { key: string; value: UserProfile };
  tasks: { key: string; value: Task; indexes: { 'by-user': string } };
  subjects: { key: string; value: Subject; indexes: { 'by-user': string } };
  calendarEvents: { key: string; value: CalendarEvent; indexes: { 'by-user': string } };
  reminders: { key: string; value: Reminder; indexes: { 'by-user': string } };
  notifications: { key: string; value: NotificationItem; indexes: { 'by-user': string } };
  studySessions: { key: string; value: StudySession; indexes: { 'by-user': string } };
  studyGoals: { key: string; value: StudyGoal; indexes: { 'by-user': string } };
  folders: { key: string; value: Folder; indexes: { 'by-user': string } };
  notes: { key: string; value: Note; indexes: { 'by-user': string } };
  materials: { key: string; value: LearningMaterial; indexes: { 'by-user': string } };
  attachments: { key: string; value: AttachmentMeta; indexes: { 'by-user': string } };
  attachmentBlobs: { key: string; value: { id: string; blob: Blob; mimeType: string } };
  groupProjects: { key: string; value: GroupProject; indexes: { 'by-user': string } };
  exams: { key: string; value: ExamSchedule; indexes: { 'by-user': string } };
  flashcards: { key: string; value: Flashcard; indexes: { 'by-user': string } };
  quizzes: { key: string; value: Quiz; indexes: { 'by-user': string } };
  quizAttempts: { key: string; value: QuizAttempt; indexes: { 'by-user': string } };
  streakFreezes: { key: string; value: StreakFreeze; indexes: { 'by-user': string } };
  xpTransactions: { key: string; value: XPTransaction; indexes: { 'by-user': string } };
  userAchievements: { key: string; value: UserAchievement; indexes: { 'by-user': string } };
  aiConversations: { key: string; value: AIConversation; indexes: { 'by-user': string } };
  aiMessages: { key: string; value: AIMessage; indexes: { 'by-conversation': string } };
  settings: { key: string; value: UserSettings };
  syncQueue: { key: string; value: SyncQueueItem };
}

export type UserScopedStoreName =
  | 'tasks'
  | 'subjects'
  | 'calendarEvents'
  | 'reminders'
  | 'notifications'
  | 'studySessions'
  | 'studyGoals'
  | 'folders'
  | 'notes'
  | 'materials'
  | 'attachments'
  | 'groupProjects'
  | 'exams'
  | 'flashcards'
  | 'quizzes'
  | 'quizAttempts'
  | 'streakFreezes'
  | 'xpTransactions'
  | 'userAchievements'
  | 'aiConversations';

const USER_SCOPED_STORES: UserScopedStoreName[] = [
  'tasks',
  'subjects',
  'calendarEvents',
  'reminders',
  'notifications',
  'studySessions',
  'studyGoals',
  'folders',
  'notes',
  'materials',
  'attachments',
  'groupProjects',
  'exams',
  'flashcards',
  'quizzes',
  'quizAttempts',
  'streakFreezes',
  'xpTransactions',
  'userAchievements',
  'aiConversations',
];

let dbPromise: Promise<IDBPDatabase<TugasinDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<TugasinDB>> {
  if (!dbPromise) {
    dbPromise = openDB<TugasinDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('profiles')) db.createObjectStore('profiles', { keyPath: 'id' });
        for (const name of USER_SCOPED_STORES) {
          if (!db.objectStoreNames.contains(name)) {
            const store = db.createObjectStore(name, { keyPath: 'id' });
            store.createIndex('by-user', 'userId');
          }
        }
        if (!db.objectStoreNames.contains('attachmentBlobs')) {
          db.createObjectStore('attachmentBlobs', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('aiMessages')) {
          const msgStore = db.createObjectStore('aiMessages', { keyPath: 'id' });
          msgStore.createIndex('by-conversation', 'conversationId');
        }
        if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('syncQueue')) db.createObjectStore('syncQueue', { keyPath: 'id' });
      },
    });
  }
  return dbPromise;
}

export async function dbPut<K extends keyof TugasinDB>(storeName: K, value: TugasinDB[K]['value']): Promise<void> {
  const db = await getDB();
  await db.put(storeName as never, value as never);
}

export async function dbDelete<K extends keyof TugasinDB>(storeName: K, key: string): Promise<void> {
  const db = await getDB();
  await db.delete(storeName as never, key as never);
}

export async function dbGet<K extends keyof TugasinDB>(
  storeName: K,
  key: string
): Promise<TugasinDB[K]['value'] | undefined> {
  const db = await getDB();
  return db.get(storeName as never, key as never) as Promise<TugasinDB[K]['value'] | undefined>;
}

export async function dbGetByUser<K extends UserScopedStoreName>(
  storeName: K,
  userId: string
): Promise<TugasinDB[K]['value'][]> {
  const db = await getDB();
  return db.getAllFromIndex(storeName as never, 'by-user', userId as never) as Promise<TugasinDB[K]['value'][]>;
}

export async function dbGetMessagesByConversation(conversationId: string): Promise<AIMessage[]> {
  const db = await getDB();
  return db.getAllFromIndex('aiMessages', 'by-conversation', conversationId);
}

export async function dbClearAllUserData(userId: string): Promise<void> {
  const db = await getDB();
  for (const storeName of USER_SCOPED_STORES) {
    const rows = (await db.getAllFromIndex(storeName as never, 'by-user', userId as never)) as { id: string }[];
    if (storeName === 'aiConversations') {
      for (const conv of rows) {
        const msgs = await db.getAllFromIndex('aiMessages', 'by-conversation', conv.id);
        for (const m of msgs) await db.delete('aiMessages', m.id);
      }
    }
    if (storeName === 'attachments') {
      for (const att of rows) await db.delete('attachmentBlobs', att.id);
    }
    for (const row of rows) {
      await db.delete(storeName as never, row.id as never);
    }
  }
  await db.delete('settings', userId);
  await db.delete('profiles', userId);
}

export async function dbGetSyncQueue(): Promise<SyncQueueItem[]> {
  const db = await getDB();
  return db.getAll('syncQueue');
}

export async function dbPutSyncQueue(item: SyncQueueItem): Promise<void> {
  const db = await getDB();
  await db.put('syncQueue', item);
}

export async function dbDeleteSyncQueue(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('syncQueue', id);
}
