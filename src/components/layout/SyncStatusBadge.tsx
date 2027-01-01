import React from 'react';
import { Cloud, CloudOff, RefreshCw, AlertTriangle, Check } from 'lucide-react';
import { useDataStore } from '@/stores/useDataStore';
import { isSupabaseConfigured } from '@/lib/supabase';

export const SyncStatusBadge: React.FC = () => {
  const syncState = useDataStore((s) => s.syncState);
  const syncNow = useDataStore((s) => s.syncNow);

  if (!isSupabaseConfigured) {
    return (
      <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#EEF2FF] dark:bg-[#2A3359] px-2.5 py-1 text-[11px] font-bold text-[#4A537E] dark:text-[#C5CEEC]">
        <Cloud className="h-3.5 w-3.5" /> Lokal
      </span>
    );
  }
  const map = {
    online: { label: 'Online', cls: 'bg-[#E3F6EE] text-[#1C6B4D]', icon: <Cloud className="h-3.5 w-3.5" /> },
    offline: { label: 'Offline', cls: 'bg-[#FFF3DC] text-[#8B590F]', icon: <CloudOff className="h-3.5 w-3.5" /> },
    syncing: { label: 'Menyimpan...', cls: 'bg-[#E5F2FF] text-[#1D4E89]', icon: <RefreshCw className="h-3.5 w-3.5 animate-spin" /> },
    synced: { label: 'Tersinkron', cls: 'bg-[#E3F6EE] text-[#1C6B4D]', icon: <Check className="h-3.5 w-3.5" /> },
    sync_failed: { label: 'Gagal Sync', cls: 'bg-[#FDE6E8] text-[#9A2A35]', icon: <AlertTriangle className="h-3.5 w-3.5" /> },
  }[syncState];

  return (
    <button
      type="button"
      onClick={() => void syncNow()}
      className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${map.cls}`}
      title="Status sinkronisasi cloud"
    >
      {map.icon} {map.label}
    </button>
  );
};
