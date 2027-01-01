import type { BackupPayload, CalendarEvent, SyncQueueItem, Task } from '@/types/models';
import { createId } from '@/utils/id';
import { csvEscape } from '@/utils/sanitize';
import { dbDeleteSyncQueue, dbGetSyncQueue, dbPutSyncQueue } from './db';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';

export const BACKUP_SCHEMA_VERSION = 1;

const ENTITY_TO_TABLE: Record<string, string> = {
  tasks: 'tasks',
  subjects: 'subjects',
  calendarEvents: 'calendar_events',
  reminders: 'reminders',
  notifications: 'notifications',
  studySessions: 'study_sessions',
  studyGoals: 'study_goals',
  folders: 'folders',
  notes: 'notes',
  materials: 'learning_materials',
  attachments: 'attachments',
  groupProjects: 'group_projects',
  exams: 'exam_schedules',
  flashcards: 'flashcards',
  quizzes: 'quizzes',
  quizAttempts: 'quiz_attempts',
  streakFreezes: 'streak_freezes',
  xpTransactions: 'xp_transactions',
  userAchievements: 'user_achievements',
  aiConversations: 'ai_conversations',
  aiMessages: 'ai_messages',
  settings: 'user_settings',
};

export async function enqueueSync(
  entity: string,
  recordId: string,
  operation: 'upsert' | 'delete',
  payload: unknown
): Promise<void> {
  if (!isSupabaseConfigured) return; // Guest/local mode tetap aman tanpa menumpuk antrean gagal
  const item: SyncQueueItem = {
    id: `${entity}:${recordId}`,
    entity,
    recordId,
    operation,
    payload,
    createdAt: new Date().toISOString(),
    retries: 0,
    lastError: null,
  };
  await dbPutSyncQueue(item);
  // Minta Background Sync jika didukung browser
  try {
    const reg = await navigator.serviceWorker?.ready;
    if (reg && 'sync' in reg) {
      await (reg as ServiceWorkerRegistration & { sync: { register: (tag: string) => Promise<void> } }).sync.register(
        'tugasin-sync-queue'
      );
    }
  } catch {
    // Background Sync tidak didukung di semua browser; sinkronisasi tetap jalan saat online
  }
}

export async function flushSyncQueue(userId: string): Promise<{ processed: number; failed: number; error: string | null }> {
  const client = getSupabaseClient();
  if (!client || !navigator.onLine) {
    return { processed: 0, failed: 0, error: null };
  }
  const { data: sessionData } = await client.auth.getSession();
  if (!sessionData.session || sessionData.session.user.id !== userId) {
    return { processed: 0, failed: 0, error: null };
  }

  const queue = await dbGetSyncQueue();
  let processed = 0;
  let failed = 0;
  let lastError: string | null = null;

  for (const item of queue) {
    const table = ENTITY_TO_TABLE[item.entity];
    if (!table) {
      await dbDeleteSyncQueue(item.id);
      continue;
    }
    try {
      if (item.operation === 'delete') {
        const { error } = await client.from(table).delete().eq('id', item.recordId).eq('user_id', userId);
        if (error) throw error;
      } else {
        // Last-Write-Wins berbasis updated_at / payload jsonb terstruktur
        const { error } = await client.from(table).upsert({
          id: item.recordId,
          user_id: userId,
          data: item.payload,
          updated_at: new Date().toISOString(),
        });
        if (error) throw error;
      }
      await dbDeleteSyncQueue(item.id);
      processed += 1;
    } catch (err) {
      failed += 1;
      lastError = err instanceof Error ? err.message : 'Gagal menyinkronkan data.';
      await dbPutSyncQueue({ ...item, retries: item.retries + 1, lastError });
    }
  }
  return { processed, failed, error: lastError };
}

export function validateBackupPayload(raw: unknown): { valid: boolean; error?: string; payload?: BackupPayload } {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'File backup tidak valid. Pastikan formatnya JSON hasil ekspor TUGASIN!.' };
  }
  const obj = raw as Partial<BackupPayload>;
  if (obj.app !== 'TUGASIN!' || typeof obj.schemaVersion !== 'number' || !obj.data || typeof obj.data !== 'object') {
    return { valid: false, error: 'Struktur backup tidak dikenali sebagai file TUGASIN!.' };
  }
  if (obj.schemaVersion > BACKUP_SCHEMA_VERSION) {
    return { valid: false, error: 'Versi file backup lebih baru daripada aplikasi ini. Perbarui aplikasi dulu, ya.' };
  }
  const requiredArrays: (keyof BackupPayload['data'])[] = [
    'tasks', 'subjects', 'calendarEvents', 'studySessions', 'notes',
  ];
  for (const key of requiredArrays) {
    if (!Array.isArray(obj.data[key])) {
      return { valid: false, error: `Bagian "${String(key)}" hilang atau rusak dalam file backup.` };
    }
  }
  return { valid: true, payload: obj as BackupPayload };
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportTasksToCsv(tasks: Task[], subjectMap: Map<string, string>): string {
  const headers = [
    'Judul', 'Mata Pelajaran', 'Jenis', 'Prioritas', 'Status', 'Status Pengumpulan',
    'Deadline', 'Jam', 'Progres (%)', 'Estimasi (mnt)', 'Guru', 'Tag', 'Catatan',
  ];
  const rows = tasks.map((t) => [
    t.title,
    (t.subjectId && subjectMap.get(t.subjectId)) || '',
    t.type,
    t.priority,
    t.status,
    t.submissionStatus,
    t.deadline || '',
    t.dueTime || '',
    t.progress,
    t.estimatedMinutes,
    t.teacher,
    t.tags.join('; '),
    t.notes,
  ].map(csvEscape).join(','));
  return [headers.map(csvEscape).join(','), ...rows].join('\r\n');
}

export function exportCalendarToIcs(events: CalendarEvent[], tasks: Task[]): string {
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, '\\$&');
  const fmtDate = (d: string) => d.replace(/-/g, '');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TUGASIN!//Academic Calendar//ID',
    'CALSCALE:GREGORIAN',
  ];
  for (const ev of events) {
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${ev.id || createId('ev')}@tugasin.app`);
    lines.push(`DTSTART;VALUE=DATE:${fmtDate(ev.date)}`);
    lines.push(`SUMMARY:${esc(ev.title)}`);
    if (ev.description) lines.push(`DESCRIPTION:${esc(ev.description)}`);
    lines.push('END:VEVENT');
  }
  for (const t of tasks) {
    if (!t.deadline) continue;
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:task-${t.id}@tugasin.app`);
    lines.push(`DTSTART;VALUE=DATE:${fmtDate(t.deadline)}`);
    lines.push(`SUMMARY:${esc(`[Tugas] ${t.title}`)}`);
    if (t.description) lines.push(`DESCRIPTION:${esc(t.description)}`);
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
