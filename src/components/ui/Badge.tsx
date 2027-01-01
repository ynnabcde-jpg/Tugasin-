import React from 'react';
import type { PastelToken } from '@/types';
import { PASTEL_STYLES } from '@/constants/theme';

interface BadgeProps {
  tone?: PastelToken;
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ tone = 'sky', children, className = '' }) => (
  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold ${PASTEL_STYLES[tone].pill} ${className}`}>
    {children}
  </span>
);
