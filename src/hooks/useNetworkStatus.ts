import { useEffect, useState } from 'react';
import { useDataStore } from '@/stores/useDataStore';

export function useNetworkStatus(): boolean {
  const [online, setOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const setOnlineFlag = useDataStore((s) => s.setOnlineFlag);

  useEffect(() => {
    const onOnline = () => {
      setOnline(true);
      setOnlineFlag(true);
    };
    const onOffline = () => {
      setOnline(false);
      setOnlineFlag(false);
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [setOnlineFlag]);

  return online;
}
