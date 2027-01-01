import React from 'react';
import { useAppStore } from '@/store/useAppStore';
import { PASTEL_STYLES } from '@/constants/theme';
import { Sparkles, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useAppStore();
  if (!toasts.length) return null;
  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 z-[60] flex flex-col gap-2 max-w-xs w-full pointer-events-none">
      {toasts.map((t) => {
        const s = PASTEL_STYLES[t.tone];
        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center justify-between gap-2 px-4 py-3 rounded-2xl border-2 ${s.soft} ${s.border} ${s.text} shadow-kawaii animate-pop`}
          >
            <div className="flex items-center gap-2 text-sm font-bold leading-snug">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{t.message}</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {t.xpBadge && (
                <span className="px-2 py-0.5 rounded-full bg-pastel-butter text-[#5F4509] text-xs font-extrabold">
                  {t.xpBadge}
                </span>
              )}
              <button onClick={() => dismissToast(t.id)} aria-label="Tutup notifikasi">
                <X className="w-3.5 h-3.5 opacity-70" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
