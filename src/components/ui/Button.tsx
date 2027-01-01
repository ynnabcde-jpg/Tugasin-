import React from 'react';

type Variant = 'sky' | 'lavender' | 'butter' | 'peach' | 'mint' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  sky: 'bg-pastel-sky text-[#1D485C] border-[#5CA8C5] shadow-[0_4px_0_#5CA8C5] hover:brightness-105',
  lavender: 'bg-pastel-lavender text-[#3B2650] border-[#9C7DBE] shadow-[0_4px_0_#9C7DBE] hover:brightness-105',
  butter: 'bg-pastel-butter text-[#594106] border-[#DFB63F] shadow-[0_4px_0_#DFB63F] hover:brightness-105',
  peach: 'bg-pastel-peach text-[#5C2919] border-[#E08D72] shadow-[0_4px_0_#E08D72] hover:brightness-105',
  mint: 'bg-pastel-mint text-[#164A36] border-[#6EB89B] shadow-[0_4px_0_#6EB89B] hover:brightness-105',
  ghost: 'bg-white/90 text-pastel-ink border-pastel-ink/15 shadow-kawaii-sm hover:bg-pastel-cream',
  danger: 'bg-[#FFD6D6] text-[#7A2020] border-[#E39494] shadow-[0_4px_0_#E39494] hover:brightness-105',
};

const SIZE_CLASSES: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-xl',
  md: 'px-4 py-2.5 text-sm rounded-2xl',
  lg: 'px-6 py-3 text-base rounded-2xl',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'sky',
  size = 'md',
  className = '',
  children,
  ...props
}) => (
  <button
    className={`inline-flex items-center justify-center gap-2 font-display font-semibold border-2 transition-all active:translate-y-0.5 active:shadow-kawaii-press disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
    {...props}
  >
    {children}
  </button>
);
