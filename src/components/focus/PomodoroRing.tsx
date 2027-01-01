import React from 'react';
import type { PomodoroMode } from '@/types';

interface PomodoroRingProps {
  secondsLeft: number;
  totalSeconds: number;
  mode: PomodoroMode;
}

const MODE_COLORS: Record<PomodoroMode, { stroke: string; label: string }> = {
  focus: { stroke: '#FFB399', label: 'Waktu Fokus' },
  short_break: { stroke: '#9DE0C5', label: 'Istirahat Singkat' },
  long_break: { stroke: '#7EC8E3', label: 'Istirahat Panjang' },
};

export const PomodoroRing: React.FC<PomodoroRingProps> = ({ secondsLeft, totalSeconds, mode }) => {
  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const pct = totalSeconds > 0 ? Math.max(0, Math.min(1, secondsLeft / totalSeconds)) : 0;
  const offset = circumference * (1 - pct);
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const meta = MODE_COLORS[mode];

  return (
    <div className="relative w-64 h-64 flex items-center justify-center mx-auto">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 240 240">
        <circle cx="120" cy="120" r={radius} fill="#FFFDF8" stroke="#ECE6F2" strokeWidth="18" />
        <circle
          cx="120"
          cy="120"
          r={radius}
          fill="none"
          stroke={meta.stroke}
          strokeWidth="18"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.45s linear' }}
        />
      </svg>
      <div className="absolute text-center">
        <p className="text-xs font-extrabold uppercase tracking-wider text-pastel-ink-soft">{meta.label}</p>
        <p className="font-display text-5xl font-bold text-pastel-ink tracking-tight mt-1">
          {mins}:{secs}
        </p>
      </div>
    </div>
  );
};
