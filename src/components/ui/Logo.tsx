import React from 'react';

const LOGO_URL =
  'https://cdn.phototourl.com/anon/2027-01-01-b8d50ccd-4b83-4a4f-809b-a20361865ebd.png';
const FALLBACK_LOGO_URL = `${import.meta.env.BASE_URL}logo/tugasin-logo-square.png`;
const LOGO_ASPECT = 1536 / 1024;

export const Logo: React.FC<{
  size?: number;
  withText?: boolean;
  withTagline?: boolean;
  className?: string;
}> = ({ size = 40, withText = false, withTagline = false, className = '' }) => {
  const imgHeight = size;
  const imgWidth = Math.round(size * LOGO_ASPECT);
  const titleFontSize = Math.min(22, Math.max(16, Math.round(size * 0.54)));

  return (
    <div className={`inline-flex items-center ${withTagline ? 'gap-2.5' : 'gap-2'} ${className}`}>
      <img
        src={LOGO_URL}
        alt="Logo resmi TUGASIN!"
        width={imgWidth}
        height={imgHeight}
        referrerPolicy="no-referrer"
        decoding="async"
        className="shrink-0 object-contain drop-shadow-sm select-none"
        style={{
          height: imgHeight,
          width: 'auto',
          maxWidth: withText ? Math.round(size * 1.9) : '100%',
        }}
        onError={(e) => {
          const img = e.currentTarget;
          if (img.dataset.fallback) return;
          img.dataset.fallback = '1';
          img.src = FALLBACK_LOGO_URL;
          img.style.width = `${size}px`;
        }}
      />
      {(withText || withTagline) && (
        <div className="min-w-0">
          {withText && (
            <div
              className="font-display font-extrabold tracking-tight text-[#182058] dark:text-[#E8ECFA] leading-none"
              style={{ fontSize: titleFontSize }}
            >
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
};
