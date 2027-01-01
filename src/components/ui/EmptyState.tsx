import React from 'react';
import { Button } from './Button';

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}> = ({ icon, title, description, actionLabel, onAction, secondaryLabel, onSecondary }) => (
  <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[#D6E0FA] dark:border-[#343F6A] bg-white/60 dark:bg-[#1B223D]/60 px-6 py-10 text-center">
    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EBF3FF] dark:bg-[#273158] text-[#5B8FE0] dark:text-[#A2D6FD]">
      {icon}
    </div>
    <h3 className="font-display text-base font-extrabold text-[#182058] dark:text-[#E8ECFA]">{title}</h3>
    <p className="mt-1 max-w-sm text-xs sm:text-sm leading-relaxed text-[#5A648E] dark:text-[#AAB4DA]">{description}</p>
    {(actionLabel || secondaryLabel) && (
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {actionLabel && onAction && <Button onClick={onAction}>{actionLabel}</Button>}
        {secondaryLabel && onSecondary && <Button variant="secondary" onClick={onSecondary}>{secondaryLabel}</Button>}
      </div>
    )}
  </div>
);
