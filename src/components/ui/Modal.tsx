import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { modalVariants } from '@/lib/motion';

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, maxWidthClass = 'max-w-lg', children }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#182058]/35 backdrop-blur-[3px]"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            variants={modalVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className={`relative z-10 w-full ${maxWidthClass} max-h-[90vh] flex flex-col rounded-3xl border border-[#DCE3FA] dark:border-[#3A4674] bg-[#FDFCFD] dark:bg-[#1F2644] shadow-soft-lg overflow-hidden`}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#E7ECFC] dark:border-[#303B66] px-5 py-4">
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#182058] dark:text-[#E8ECFA]">{title}</h2>
                {subtitle && <p className="mt-0.5 text-xs text-[#5A648E] dark:text-[#AAB4DA]">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup jendela"
                className="rounded-xl p-1.5 text-[#5A648E] hover:bg-[#EBF1FF] dark:text-[#AAB4DA] dark:hover:bg-[#2C3660] transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
