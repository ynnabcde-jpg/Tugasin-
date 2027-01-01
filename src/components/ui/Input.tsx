import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input: React.FC<InputProps> = ({ label, error, hint, className = '', id, ...rest }) => {
  const inputId = id || (label ? `inp-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}` : undefined);
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-bold text-[#3B4470] dark:text-[#C5CEEC]">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full rounded-2xl border border-[#D4DDF8] dark:border-[#3A4674] bg-white/95 dark:bg-[#1A203A] px-3.5 py-2.5 text-sm text-[#182058] dark:text-[#E8ECFA] placeholder:text-[#8E98BD] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/25 transition ${className}`}
        {...rest}
      />
      {error ? (
        <p className="text-xs font-semibold text-[#B93844] dark:text-[#FF9DA7]">{error}</p>
      ) : hint ? (
        <p className="text-[11px] text-[#6B759E] dark:text-[#96A2CC]">{hint}</p>
      ) : null}
    </div>
  );
};

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea: React.FC<TextareaProps> = ({ label, error, className = '', id, ...rest }) => {
  const areaId = id || (label ? `tx-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}` : undefined);
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={areaId} className="block text-xs font-bold text-[#3B4470] dark:text-[#C5CEEC]">
          {label}
        </label>
      )}
      <textarea
        id={areaId}
        className={`w-full rounded-2xl border border-[#D4DDF8] dark:border-[#3A4674] bg-white/95 dark:bg-[#1A203A] px-3.5 py-2.5 text-sm text-[#182058] dark:text-[#E8ECFA] placeholder:text-[#8E98BD] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/25 transition ${className}`}
        {...rest}
      />
      {error && <p className="text-xs font-semibold text-[#B93844] dark:text-[#FF9DA7]">{error}</p>}
    </div>
  );
};

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
}

export const Select: React.FC<SelectProps> = ({ label, className = '', children, id, ...rest }) => {
  const selId = id || (label ? `sel-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}` : undefined);
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={selId} className="block text-xs font-bold text-[#3B4470] dark:text-[#C5CEEC]">
          {label}
        </label>
      )}
      <select
        id={selId}
        className={`w-full rounded-2xl border border-[#D4DDF8] dark:border-[#3A4674] bg-white/95 dark:bg-[#1A203A] px-3.5 py-2.5 text-sm text-[#182058] dark:text-[#E8ECFA] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/25 transition ${className}`}
        {...rest}
      >
        {children}
      </select>
    </div>
  );
};
