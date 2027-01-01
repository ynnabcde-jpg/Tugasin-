import type { PastelToken } from '@/types';

export const PASTEL_STYLES: Record<
  PastelToken,
  {
    bg: string;
    soft: string;
    border: string;
    text: string;
    pill: string;
    hex: string;
    softHex: string;
    label: string;
  }
> = {
  sky: {
    bg: 'bg-pastel-sky',
    soft: 'bg-pastel-sky-light',
    border: 'border-pastel-sky/70',
    text: 'text-[#245A73]',
    pill: 'bg-pastel-sky/35 text-[#1F536B]',
    hex: '#7EC8E3',
    softHex: '#E2F4FC',
    label: 'Sky Blue',
  },
  lavender: {
    bg: 'bg-pastel-lavender',
    soft: 'bg-pastel-lavender-light',
    border: 'border-pastel-lavender/70',
    text: 'text-[#52396E]',
    pill: 'bg-pastel-lavender/35 text-[#4A3264]',
    hex: '#BFA2DB',
    softHex: '#F1E8FA',
    label: 'Lavender',
  },
  butter: {
    bg: 'bg-pastel-butter',
    soft: 'bg-pastel-butter-light',
    border: 'border-pastel-butter/90',
    text: 'text-[#6B500D]',
    pill: 'bg-pastel-butter/55 text-[#5F4509]',
    hex: '#FFE082',
    softHex: '#FFF8DB',
    label: 'Butter Yellow',
  },
  peach: {
    bg: 'bg-pastel-peach',
    soft: 'bg-pastel-peach-light',
    border: 'border-pastel-peach/80',
    text: 'text-[#733A29]',
    pill: 'bg-pastel-peach/45 text-[#6D3524]',
    hex: '#FFB399',
    softHex: '#FFEDE6',
    label: 'Peach',
  },
  mint: {
    bg: 'bg-pastel-mint',
    soft: 'bg-pastel-mint-light',
    border: 'border-pastel-mint/80',
    text: 'text-[#1F5D46]',
    pill: 'bg-pastel-mint/45 text-[#1D5942]',
    hex: '#9DE0C5',
    softHex: '#E6F9F1',
    label: 'Mint',
  },
};

export const DAY_NAMES_ID: Record<number, string> = {
  1: 'Senin',
  2: 'Selasa',
  3: 'Rabu',
  4: 'Kamis',
  5: 'Jumat',
  6: 'Sabtu',
  7: 'Minggu',
};
