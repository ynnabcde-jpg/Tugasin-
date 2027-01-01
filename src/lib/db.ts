import { openDB, type IDBPDatabase } from 'idb';
import type { EntityName } from '@/types';

export const DB_NAME = 'tugasin_local_db';
export const DB_VERSION = 1;

export const ALL_STORES: EntityName[] = [
  'profiles',
  'user_preferences',
  'academic_terms',
  'subjects',
  'schedules',
  'tasks',
  'subtasks',
  'task_tags',
  'task_tag_links',
  'exams',
  'note_folders',
  'study_notes',
  'flashcard_decks',
  'flashcards',
  'flashcard_reviews',
  'quizzes',
  'quiz_questions',
  'quiz_attempts',
  'pomodoro_sessions',
  'streaks',
  'streak_logs',
  'xp_transactions',
  'achievements',
  'user_achievements',
  'daily_quests',
  'reward_items',
  'user_inventory',
  'ai_conversations',
  'sync_queue',
];

let dbPromise: Promise<IDBPDatabase> | null = null;

export function getDb(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        for (const store of ALL_STORES) {
          if (!db.objectStoreNames.contains(store)) {
            const os = db.createObjectStore(store, { keyPath: 'id' });
            if (store === 'tasks') os.createIndex('by_status', 'status');
            if (store === 'subtasks') os.createIndex('by_task', 'task_id');
            if (store === 'flashcards') os.createIndex('by_deck', 'deck_id');
            if (store === 'sync_queue') os.createIndex('by_status', 'status');
          }
        }
      },
    });
  }
  return dbPromise;
}

export async function dbGetAll<T>(store: EntityName): Promise<T[]> {
  const db = await getDb();
  return db.getAll(store);
}

export async function dbPut<T extends { id: string }>(store: EntityName, record: T): Promise<void> {
  const db = await getDb();
  await db.put(store, record);
}

export async function dbPutMany<T extends { id: string }>(store: EntityName, records: T[]): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(store, 'readwrite');
  for (const r of records) tx.store.put(r);
  await tx.done;
}

export async function dbDelete(store: EntityName, id: string): Promise<void> {
  const db = await getDb();
  await db.delete(store, id);
}

export async function dbClearAll(): Promise<void> {
  const db = await getDb();
  for (const store of ALL_STORES) {
    await db.clear(store);
  }
}

export async function exportDatabaseSnapshot(): Promise<Record<string, unknown[]>> {
  const db = await getDb();
  const snapshot: Record<string, unknown[]> = {};
  for (const store of ALL_STORES) {
    snapshot[store] = await db.getAll(store);
  }
  return snapshot;
}

export async function importDatabaseSnapshot(snapshot: Record<string, unknown[]>): Promise<void> {
  const db = await getDb();
  for (const store of ALL_STORES) {
    const items = snapshot[store];
    if (Array.isArray(items)) {
      const tx = db.transaction(store, 'readwrite');
      await tx.store.clear();
      for (const item of items) {
        if (item && typeof item === 'object' && 'id' in item) {
          tx.store.put(item);
        }
      }
      await tx.done;
    }
  }
}
