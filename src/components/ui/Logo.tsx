import React from 'react';

export const Logo: React.FC<{
  size?: number;
  withText?: boolean;
  withTagline?: boolean;
  className?: string;
}> = ({ size = 40, withText = false, withTagline = false, className = '' }) => (
  <div className={`inline-flex items-center gap-2.5 ${className}`}>
    <img
      src={`${import.meta.env.BASE_URL}logo/tugasin-logo-square.png`}
      alt="Logo resmi TUGASIN!"
      width={size}
      height={size}
      className="shrink-0 object-contain drop-shadow-sm"
      style={{ width: size, height: size }}
    />
    {(withText || withTagline) && (
      <div className="min-w-0">
        {withText && (
          <div className="font-display text-lg font-extrabold tracking-tight text-[#182058] dark:text-[#E8ECFA] leading-none">
            Tugasin<span className="text-[#F2B34E]">!</span>
          </div>
        )}
        {withTagline && (
          <p className="mt-0.5 text-[11px] font-semibold text-[#5A648E] dark:text-[#AAB4DA] truncate">
            Urus Tugas, Atur Waktu, Raih Prestasi!
          </p>
        )}
      </div>
    )}
  </div>
);
