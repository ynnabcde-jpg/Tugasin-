import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, Sparkles, X } from 'lucide-react';
import { useUIStore } from '@/stores/useUIStore';
import { MOTION_EASE } from '@/lib/motion';

export const ToastContainer: React.FC = () => {
  const toasts = useUIStore((s) => s.toasts);
  const dismissToast = useUIStore((s) => s.dismissToast);

  return (
    <div className="pointer-events-none fixed bottom-20 right-3 left-3 sm:left-auto sm:bottom-5 sm:right-5 z-[90] flex flex-col gap-2 items-stretch sm:items-end">
      <AnimatePresence>
        {toasts.map((t) => {
          const colors: Record<string, string> = {
            success: 'border-[#9ADAC2] bg-[#F2FBF7] dark:bg-[#1D3C34] dark:border-[#3A7D66]',
            info: 'border-[#A2D6FD] bg-[#F2F8FF] dark:bg-[#223458] dark:border-[#4978B2]',
            warning: 'border-[#FCCE8E] bg-[#FFF8EB] dark:bg-[#443522] dark:border-[#9E7539]',
            error: 'border-[#F4B4B8] bg-[#FFF4F4] dark:bg-[#4B262F] dark:border-[#8D4150]',
            achievement: 'border-[#FCCE8E] bg-gradient-to-r from-[#FFF8E6] to-[#F3F2FF] dark:from-[#3B3328] dark:to-[#2B2E59]',
          };
          const icon =
            t.variant === 'success' ? <CheckCircle2 className="h-5 w-5 text-[#21835E] shrink-0" /> :
            t.variant === 'error' ? <AlertCircle className="h-5 w-5 text-[#C03846] shrink-0" /> :
            t.variant === 'achievement' ? <Sparkles className="h-5 w-5 text-[#D89428] shrink-0" /> :
            <Info className="h-5 w-5 text-[#3B82D6] shrink-0" />;

          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.3, ease: MOTION_EASE.enter }}
              className={`pointer-events-auto flex w-full sm:w-80 items-start gap-2.5 rounded-2xl border-2 px-3.5 py-3 shadow-soft ${colors[t.variant]}`}
            >
              {icon}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold text-[#182058] dark:text-[#E8ECFA]">{t.title}</p>
                {t.description && <p className="mt-0.5 text-[11px] text-[#4A537E] dark:text-[#C5CEEC]">{t.description}</p>}
              </div>
              <button
                type="button"
                aria-label="Tutup notifikasi"
                onClick={() => dismissToast(t.id)}
                className="text-[#6B759E] hover:text-[#182058] dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
