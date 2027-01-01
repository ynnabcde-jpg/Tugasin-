import React, { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const PwaInstallBanner: React.FC = () => {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!deferred || dismissed) return null;

  const install = async () => {
    await deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
  };

  return (
    <div className="mx-4 md:mx-6 mt-4 p-4 rounded-3xl border-2 border-pastel-sky bg-pastel-sky-light flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <img src="/icons/icon-192.svg" alt="" className="w-10 h-10 rounded-xl" />
        <div>
          <p className="font-display font-bold text-sm text-[#1F536B]">Pasang TUGASIN! di Layar Utama</p>
          <p className="text-xs font-semibold text-[#245A73]/80">Lebih cepat dibuka & tetap jalan walau tanpa kuota!</p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Button size="sm" variant="sky" onClick={install}>
          <Download className="w-3.5 h-3.5" /> Pasang
        </Button>
        <button onClick={() => setDismissed(true)} className="p-1.5 rounded-full hover:bg-white/60">
          <X className="w-4 h-4 text-[#1F536B]" />
        </button>
      </div>
    </div>
  );
};
