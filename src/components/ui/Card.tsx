import React from 'react';
import type { PastelToken } from '@/types';
import { PASTEL_STYLES } from '@/constants/theme';

interface CardProps {
  tone?: PastelToken | 'white';
  className?: string;
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ tone = 'white', className = '', children }) => {
  const bg = tone === 'white' ? 'bg-white/95 border-pastel-ink/10' : `${PASTEL_STYLES[tone].soft} ${PASTEL_STYLES[tone].border}`;
  return (
    <div className={`border-2 rounded-3xl shadow-kawaii p-5 ${bg} ${className}`}>
      {children}
    </div>
  );
};
