import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'warm';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  className = '',
  disabled,
  ...rest
}) => {
  const variants: Record<string, string> = {
    primary: 'bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[#182058] shadow-kawaii border border-[#182058]/10',
    secondary: 'bg-white dark:bg-[#273054] text-[#182058] dark:text-[#E8ECFA] border border-[#CFD9F8] dark:border-[#3E4C7D] hover:bg-[#F3F6FF] dark:hover:bg-[#313B66]',
    ghost: 'bg-transparent text-[#3B4470] dark:text-[#C5CEEC] hover:bg-[#EBF2FF] dark:hover:bg-[#273054]',
    danger: 'bg-[#FDE2E1] dark:bg-[#532B34] text-[#9A2A35] dark:text-[#FFB8BF] border border-[#F5B9BC] dark:border-[#7B3D4B] hover:bg-[#FBD0CE]',
    warm: 'bg-[#FCCE8E] hover:bg-[#F9C070] text-[#182058] shadow-kawaii border border-[#182058]/10',
  };
  const sizes: Record<string, string> = {
    sm: 'px-3 py-1.5 text-xs rounded-xl gap-1.5',
    md: 'px-4 py-2.5 text-sm rounded-2xl gap-2',
    lg: 'px-5 py-3 text-base rounded-2xl gap-2.5',
  };
  return (
    <button
      disabled={disabled || loading}
      className={`tugasin-press inline-flex items-center justify-center font-bold transition-colors disabled:opacity-50 disabled:pointer-events-none ${variants[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      {children}
    </button>
  );
};
