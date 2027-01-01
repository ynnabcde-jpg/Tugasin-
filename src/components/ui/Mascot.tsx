import React from 'react';

interface MascotProps {
  mood?: 'happy' | 'focus' | 'cheer' | 'sleepy';
  size?: number;
  className?: string;
}

/** Tugi — Maskot Playful Kawaii TUGASIN! */
export const Mascot: React.FC<MascotProps> = ({ mood = 'happy', size = 84, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    className={`animate-floaty select-none ${className}`}
    role="img"
    aria-label="Maskot Tugi"
  >
    <circle cx="34" cy="36" r="13" fill="#FFE082" stroke="#3B3447" strokeWidth="4" />
    <circle cx="86" cy="36" r="13" fill="#FFB399" stroke="#3B3447" strokeWidth="4" />
    <ellipse cx="60" cy="68" rx="42" ry="36" fill="#FFFDF8" stroke="#3B3447" strokeWidth="4.5" />
    {mood === 'sleepy' ? (
      <>
        <path d="M40 66 Q47 71 54 66" fill="none" stroke="#3B3447" strokeWidth="4" strokeLinecap="round" />
        <path d="M66 66 Q73 71 80 66" fill="none" stroke="#3B3447" strokeWidth="4" strokeLinecap="round" />
      </>
    ) : (
      <>
        <circle cx="46" cy="66" r="5.5" fill="#3B3447" />
        <circle cx="74" cy="66" r="5.5" fill="#3B3447" />
        <circle cx="48" cy="64" r="1.8" fill="#FFFFFF" />
        <circle cx="76" cy="64" r="1.8" fill="#FFFFFF" />
      </>
    )}
    <ellipse cx="34" cy="76" rx="7" ry="4" fill="#FFB399" opacity="0.7" />
    <ellipse cx="86" cy="76" rx="7" ry="4" fill="#FFB399" opacity="0.7" />
    {mood === 'cheer' ? (
      <path d="M50 76 Q60 89 70 76 Z" fill="#FFB399" stroke="#3B3447" strokeWidth="3.5" strokeLinejoin="round" />
    ) : mood === 'focus' ? (
      <line x1="53" y1="79" x2="67" y2="79" stroke="#3B3447" strokeWidth="4" strokeLinecap="round" />
    ) : (
      <path d="M51 76 Q60 84 69 76" fill="none" stroke="#3B3447" strokeWidth="3.8" strokeLinecap="round" />
    )}
    {mood === 'focus' && (
      <g>
        <rect x="36" y="57" width="20" height="16" rx="6" fill="rgba(126,200,227,0.3)" stroke="#3B3447" strokeWidth="3" />
        <rect x="64" y="57" width="20" height="16" rx="6" fill="rgba(126,200,227,0.3)" stroke="#3B3447" strokeWidth="3" />
        <line x1="56" y1="65" x2="64" y2="65" stroke="#3B3447" strokeWidth="3" />
      </g>
    )}
    <path d="M60 16 L64 25 L74 26 L67 33 L69 42 L60 37 L51 42 L53 33 L46 26 L56 25 Z" fill="#FFE082" stroke="#3B3447" strokeWidth="3" strokeLinejoin="round" />
  </svg>
);
