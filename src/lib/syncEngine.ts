import type { EntityName, SyncQueueItem } from '@/types';
import { dbGetAll, dbPut } from '@/lib/db';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { LOCAL_USER_ID } from '@/constants/seeds';
import { uid } from '@/lib/utils';

export async function enqueueMutation(
  entityName: EntityName,
  entityId: string,
  operation: 'upsert' | 'delete',
  payload: Record<string, unknown>
): Promise<SyncQueueItem> {
  const now = new Date().toISOString();
  const item: SyncQueueItem = {
    id: uid('sync'),
    user_id: LOCAL_USER_ID,
    entity_name: entityName,
    entity_id: entityId,
    operation,
    payload_json: payload,
    client_timestamp: now,
    status: 'pending',
    created_at: now,
    updated_at: now,
  };
  await dbPut('sync_queue', item);
  return item;
}

export interface SyncResult {
  mode: 'local-only' | 'offline' | 'synced' | 'error';
  pushed: number;
  failed: number;
  message: string;
}

/**
 * Flush local IndexedDB outbox queue to Supabase using Last-Write-Wins (updated_at).
 * Safely stays in local-only mode when Supabase env vars are not configured.
 */
export async function flushSyncOutbox(): Promise<SyncResult> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      mode: 'local-only',
      pushed: 0,
      failed: 0,
      message: 'Mode lokal aktif (IndexedDB). Isi .env Supabase untuk cloud sync.',
    };
  }
  if (!navigator.onLine) {
    return {
      mode: 'offline',
      pushed: 0,
      failed: 0,
      message: 'Sedang offline. Perubahan masuk antrean sinkronisasi.',
    };
  }

  const { data: sessionData } = await supabase.auth.getSession();
  const authUser = sessionData?.session?.user;
  if (!authUser) {
    return {
      mode: 'local-only',
      pushed: 0,
      failed: 0,
      message: 'Belum masuk akun Supabase. Data tetap aman di perangkat.',
    };
  }

  const allQueue = await dbGetAll<SyncQueueItem>('sync_queue');
  const pending = allQueue
    .filter((item) => item.status === 'pending' || item.status === 'error')
    .sort((a, b) => a.client_timestamp.localeCompare(b.client_timestamp));

  let pushed = 0;
  let failed = 0;

  for (const item of pending) {
    if (item.entity_name === 'sync_queue' || item.entity_name === 'achievements' || item.entity_name === 'reward_items') {
      item.status = 'synced';
      item.synced_at = new Date().toISOString();
      await dbPut('sync_queue', item);
      continue;
    }

    try {
      const table = item.entity_name;
      const body: Record<string, unknown> = { ...item.payload_json, user_id: authUser.id };
      if (table === 'profiles') body.id = authUser.id;

      if (item.operation === 'delete') {
        const { error } = await supabase
          .from(table)
          .update({ deleted_at: new Date().toISOString() })
          .eq('id', item.entity_id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from(table).upsert(body, { onConflict: 'id' });
        if (error) throw error;
      }

      item.status = 'synced';
      item.synced_at = new Date().toISOString();
      item.error_message = '';
      await dbPut('sync_queue', item);
      pushed += 1;
    } catch (err) {
      item.status = 'error';
      item.error_message = err instanceof Error ? err.message : 'Gagal sinkronisasi';
      await dbPut('sync_queue', item);
      failed += 1;
    }
  }

  return {
    mode: failed > 0 ? 'error' : 'synced',
    pushed,
    failed,
    message: failed > 0 ? `${pushed} terkirim, ${failed} menunggu ulang.` : `Sinkronisasi selesai (${pushed} item).`,
  };
}
