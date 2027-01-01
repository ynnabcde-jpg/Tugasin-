import React from 'react';
import type { FestiveThemeId } from './types';

export const SparkleSvg: React.FC<{ className?: string; color?: string; size?: number }> = ({
  className = '',
  color = '#f5c451',
  size = 22,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 2L14.3 9.2L21.5 11.5L14.3 13.8L12 21L9.7 13.8L2.5 11.5L9.7 9.2L12 2Z"
      fill={color}
    />
    <circle cx="19" cy="5" r="1.4" fill={color} opacity="0.7" />
  </svg>
);

export const CloudSvg: React.FC<{ className?: string; fill?: string; width?: number }> = ({
  className = '',
  fill = '#ffffff',
  width = 110,
}) => (
  <svg width={width} height={Math.round(width * 0.45)} viewBox="0 0 110 50" fill="none" className={className} aria-hidden="true">
    <path
      d="M18 44H90C99 44 106 37 106 29C106 21.5 100 15.5 92.5 15C89.5 6.8 81.6 1 72 1C64 1 57 5.2 53.2 11.6C50.6 10.3 47.6 9.6 44.5 9.6C34 9.6 25.5 17.6 24.6 27.8C18.5 28.6 14 33.8 14 39.8C14 42.1 15.8 44 18 44Z"
      fill={fill}
      fillOpacity="0.82"
    />
  </svg>
);

export const BalloonSvg: React.FC<{ className?: string; color?: string; size?: number }> = ({
  className = '',
  color = '#f9a8d4',
  size = 42,
}) => (
  <svg width={size} height={Math.round(size * 1.4)} viewBox="0 0 42 58" fill="none" className={className} aria-hidden="true">
    <path d="M21 38C21 44 18 47 21 56" stroke={color} strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
    <ellipse cx="21" cy="20" rx="16" ry="18" fill={color} />
    <ellipse cx="15" cy="13" rx="4.2" ry="6.5" transform="rotate(-20 15 13)" fill="#ffffff" opacity="0.45" />
    <polygon points="18,37 24,37 21,41" fill={color} />
  </svg>
);

export const FireworkSvg: React.FC<{ className?: string; color1?: string; color2?: string; size?: number }> = ({
  className = '',
  color1 = '#f5c451',
  color2 = '#b49cff',
  size = 76,
}) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
    {Array.from({ length: 12 }).map((_, i) => {
      const angle = (i * 30 * Math.PI) / 180;
      const x1 = 40 + Math.cos(angle) * 10;
      const y1 = 40 + Math.sin(angle) * 10;
      const x2 = 40 + Math.cos(angle) * (i % 2 === 0 ? 33 : 24);
      const y2 = 40 + Math.sin(angle) * (i % 2 === 0 ? 33 : 24);
      return (
        <line
          key={i}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={i % 2 === 0 ? color1 : color2}
          strokeWidth={i % 2 === 0 ? 3.2 : 2.2}
          strokeLinecap="round"
        />
      );
    })}
    <circle cx="40" cy="40" r="4.5" fill={color1} />
  </svg>
);

export const LanternRedSvg: React.FC<{ className?: string; size?: number }> = ({ className = '', size = 48 }) => (
  <svg width={size} height={Math.round(size * 1.45)} viewBox="0 0 48 70" fill="none" className={className} aria-hidden="true">
    <line x1="24" y1="0" x2="24" y2="11" stroke="#c89220" strokeWidth="2.2" />
    <rect x="16" y="10" width="16" height="5" rx="2" fill="#e8b23a" />
    <ellipse cx="24" cy="30" rx="19" ry="17" fill="#e14d57" />
    <ellipse cx="24" cy="30" rx="12" ry="17" stroke="#f6c758" strokeWidth="1.2" opacity="0.7" />
    <ellipse cx="17" cy="24" rx="4" ry="7" fill="#ff8f96" opacity="0.35" />
    <circle cx="24" cy="30" r="5" fill="#f7c95d" opacity="0.3" />
    <rect x="16" y="45" width="16" height="5" rx="2" fill="#e8b23a" />
    <line x1="24" y1="50" x2="24" y2="66" stroke="#e8b23a" strokeWidth="2.6" strokeLinecap="round" />
    <circle cx="24" cy="54" r="3" fill="#e14d57" />
  </svg>
);

export const KawaiiDragonSvg: React.FC<{ className?: string; width?: number }> = ({ className = '', width = 94 }) => (
  <svg width={width} height={Math.round(width * 0.62)} viewBox="0 0 110 68" fill="none" className={className} aria-hidden="true">
    <path d="M18 40C28 24 46 50 60 32C70 20 82 22 88 28" stroke="#e14d57" strokeWidth="14" strokeLinecap="round" />
    <path d="M18 40C28 24 46 50 60 32C70 20 82 22 88 28" stroke="#f7c95d" strokeWidth="4" strokeDasharray="4 6" strokeLinecap="round" />
    <circle cx="86" cy="28" r="14" fill="#e14d57" />
    <path d="M77 16L74 7L82 13" fill="#e8b23a" />
    <path d="M90 15L96 7L96 17" fill="#e8b23a" />
    <circle cx="82" cy="27" r="2.2" fill="#2c1415" />
    <circle cx="91" cy="27" r="2.2" fill="#2c1415" />
    <circle cx="79" cy="31" r="2.8" fill="#ffb3b8" opacity="0.8" />
    <circle cx="94" cy="31" r="2.8" fill="#ffb3b8" opacity="0.8" />
    <path d="M84 32Q86.5 35 89 32" stroke="#fff4d6" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M10 38L18 40L12 46" fill="#e8b23a" />
  </svg>
);

export const GoldCoinSvg: React.FC<{ className?: string; size?: number }> = ({ className = '', size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
    <circle cx="14" cy="14" r="12" fill="#f5c451" stroke="#cf961d" strokeWidth="2" />
    <rect x="10" y="10" width="8" height="8" rx="1.2" fill="#fff3c4" stroke="#cf961d" strokeWidth="1.4" />
  </svg>
);

export const AngpaoSvg: React.FC<{ className?: string; size?: number }> = ({ className = '', size = 38 }) => (
  <svg width={size} height={Math.round(size * 1.25)} viewBox="0 0 40 50" fill="none" className={className} aria-hidden="true">
    <rect x="4" y="4" width="32" height="42" rx="6" fill="#e14d57" stroke="#c83742" strokeWidth="1.5" />
    <path d="M4 12Q20 26 36 12" fill="#cc3843" stroke="#f5c451" strokeWidth="1.8" />
    <circle cx="20" cy="22" r="6" fill="#f5c451" />
    <rect x="17.5" y="19.5" width="5" height="5" rx="0.8" fill="#e14d57" />
  </svg>
);

export const CrescentMoonSvg: React.FC<{ className?: string; size?: number; color?: string }> = ({
  className = '',
  size = 56,
  color = '#f3c65e',
}) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <circle cx="32" cy="32" r="26" fill={color} opacity="0.16" />
    <path
      d="M42.8 14.5C34.5 14 26.8 19.6 25 28.2C23.1 37.2 28.8 46.1 37.8 48C41.8 48.8 45.8 48.2 49.2 46.4C44.9 51.3 38.2 54.1 31.1 53C19.6 51.1 11.8 40.3 13.7 28.8C15.5 17.6 25.9 9.9 37.1 11.3C39.2 11.6 41.1 12.6 42.8 14.5Z"
      fill={color}
    />
    <path d="M47 18L48.3 21.8L52 23L48.3 24.2L47 28L45.7 24.2L42 23L45.7 21.8L47 18Z" fill="#fff4c4" />
  </svg>
);

export const FanousLanternSvg: React.FC<{ className?: string; size?: number; color?: string; glow?: string }> = ({
  className = '',
  size = 44,
  color = '#9f85f7',
  glow = '#f3c65e',
}) => (
  <svg width={size} height={Math.round(size * 1.55)} viewBox="0 0 44 68" fill="none" className={className} aria-hidden="true">
    <line x1="22" y1="0" x2="22" y2="10" stroke={glow} strokeWidth="2" />
    <circle cx="22" cy="11" r="2.8" fill={glow} />
    <path d="M12 24C12 16 17 13 22 13C27 13 32 16 32 24H12Z" fill={color} />
    <path d="M10 24H34L30 48H14L10 24Z" fill="#fef3c7" stroke={color} strokeWidth="2.4" />
    <ellipse cx="22" cy="36" rx="6" ry="9" fill={glow} opacity="0.65" />
    <path d="M15 24V48M29 24V48" stroke={color} strokeWidth="1.4" opacity="0.65" />
    <path d="M12 48H32L28 54H16L12 48Z" fill={color} />
    <circle cx="22" cy="57" r="2.5" fill={glow} />
  </svg>
);

export const MosqueSilhouetteSvg: React.FC<{ className?: string; width?: number; color?: string; windowColor?: string }> = ({
  className = '',
  width = 190,
  color = '#9f85f7',
  windowColor = '#f6d475',
}) => (
  <svg width={width} height={Math.round(width * 0.42)} viewBox="0 0 220 92" fill="none" className={className} aria-hidden="true">
    <rect x="0" y="84" width="220" height="8" rx="4" fill={color} opacity="0.35" />
    <rect x="26" y="34" width="12" height="50" rx="2" fill={color} opacity="0.52" />
    <path d="M24 34L32 16L40 34H24Z" fill={color} opacity="0.55" />
    <rect x="182" y="34" width="12" height="50" rx="2" fill={color} opacity="0.52" />
    <path d="M180 34L188 16L196 34H180Z" fill={color} opacity="0.55" />
    <path d="M62 84V52C62 32 82 20 110 10C138 20 158 32 158 52V84H62Z" fill={color} opacity="0.48" />
    <path d="M40 84V62C40 50 54 44 68 44V84H40Z" fill={color} opacity="0.42" />
    <path d="M152 84V44C166 44 180 50 180 62V84H152Z" fill={color} opacity="0.42" />
    <path d="M98 84V66C98 59 103 54 110 54C117 54 122 59 122 66V84H98Z" fill={windowColor} opacity="0.6" />
    <rect x="78" y="60" width="8" height="12" rx="4" fill={windowColor} opacity="0.5" />
    <rect x="134" y="60" width="8" height="12" rx="4" fill={windowColor} opacity="0.5" />
  </svg>
);

export const KetupatSvg: React.FC<{ className?: string; size?: number }> = ({ className = '', size = 46 }) => (
  <svg width={size} height={Math.round(size * 1.4)} viewBox="0 0 48 68" fill="none" className={className} aria-hidden="true">
    <line x1="24" y1="0" x2="24" y2="12" stroke="#53a77d" strokeWidth="2.2" />
    <g transform="translate(24 34) rotate(45)">
      <rect x="-15" y="-15" width="30" height="30" rx="3" fill="#68c996" stroke="#2d865d" strokeWidth="1.6" />
      <path d="M-15 -5H15M-15 5H15M-5 -15V15M5 -15V15" stroke="#d5f7e4" strokeWidth="2.2" />
    </g>
    <path d="M19 52L14 66M29 52L34 66" stroke="#e4b343" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);

export const LotusSvg: React.FC<{ className?: string; size?: number }> = ({ className = '', size = 56 }) => (
  <svg width={size} height={Math.round(size * 0.72)} viewBox="0 0 64 46" fill="none" className={className} aria-hidden="true">
    <ellipse cx="32" cy="40" rx="22" ry="4" fill="#dcae3f" opacity="0.22" />
    <path d="M32 6C24 16 24 28 32 36C40 28 40 16 32 6Z" fill="#fbcfe8" stroke="#ec7ba8" strokeWidth="1.2" />
    <path d="M18 14C15 24 20 33 32 36C27 27 25 19 18 14Z" fill="#f9d8c4" stroke="#f09c6d" strokeWidth="1.1" />
    <path d="M46 14C49 24 44 33 32 36C37 27 39 19 46 14Z" fill="#f9d8c4" stroke="#f09c6d" strokeWidth="1.1" />
    <path d="M6 25C10 34 20 37 32 36C23 30 15 26 6 25Z" fill="#ede4ff" stroke="#a994f4" strokeWidth="1.1" />
    <path d="M58 25C54 34 44 37 32 36C41 30 49 26 58 25Z" fill="#ede4ff" stroke="#a994f4" strokeWidth="1.1" />
    <circle cx="32" cy="29" r="3.4" fill="#f5c451" />
  </svg>
);

export const BalineseOrnamentSvg: React.FC<{ className?: string; width?: number }> = ({ className = '', width = 96 }) => (
  <svg width={width} height={Math.round(width * 0.6)} viewBox="0 0 110 66" fill="none" className={className} aria-hidden="true">
    <path d="M22 60V24L38 8V60H22Z" fill="#6e987c" opacity="0.34" />
    <path d="M88 60V24L72 8V60H88Z" fill="#6e987c" opacity="0.34" />
    <path d="M14 60H96" stroke="#9c856b" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
    <circle cx="55" cy="34" r="10" fill="#d4b996" opacity="0.45" />
    <path d="M55 18L59 30L71 34L59 38L55 50L51 38L39 34L51 30L55 18Z" fill="#6e987c" opacity="0.55" />
  </svg>
);

export const IndonesiaFlagSvg: React.FC<{ className?: string; size?: number }> = ({ className = '', size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 60 60" fill="none" className={className} aria-hidden="true">
    <rect x="10" y="6" width="3.5" height="48" rx="1.7" fill="#c79e61" />
    <circle cx="11.75" cy="6" r="2.8" fill="#e8b23a" />
    <path d="M13.5 10C24 6 36 14 52 10V23C36 27 24 19 13.5 23V10Z" fill="#dc4c55" />
    <path d="M13.5 23C24 19 36 27 52 23V36C36 40 24 32 13.5 36V23Z" fill="#ffffff" stroke="#f0d5d7" strokeWidth="1" />
  </svg>
);

export const KawaiiGhostSvg: React.FC<{ className?: string; size?: number }> = ({ className = '', size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 56 56" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 48V26C12 15.5 19.2 8 28 8C36.8 8 44 15.5 44 26V48C44 48 40 43 36 46C32 49 28 43 24 46C20 49 12 48 12 48Z"
      fill="#ffffff"
      stroke="#cbbbf5"
      strokeWidth="2"
    />
    <circle cx="22.5" cy="25" r="2.8" fill="#3b2c59" />
    <circle cx="33.5" cy="25" r="2.8" fill="#3b2c59" />
    <circle cx="18" cy="30" r="3" fill="#f9a8d4" opacity="0.7" />
    <circle cx="38" cy="30" r="3" fill="#f9a8d4" opacity="0.7" />
    <path d="M25 31Q28 34.5 31 31" stroke="#3b2c59" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const PumpkinSvg: React.FC<{ className?: string; size?: number }> = ({ className = '', size = 46 }) => (
  <svg width={size} height={size} viewBox="0 0 56 52" fill="none" className={className} aria-hidden="true">
    <path d="M27 12C27 7 31 5 33 6" stroke="#6aa678" strokeWidth="4" strokeLinecap="round" />
    <ellipse cx="28" cy="30" rx="22" ry="17" fill="#f08642" />
    <ellipse cx="28" cy="30" rx="12" ry="17" fill="#f8a160" />
    <circle cx="21" cy="28" r="2.8" fill="#412416" />
    <circle cx="35" cy="28" r="2.8" fill="#412416" />
    <path d="M21 35Q28 41 35 35" stroke="#412416" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

export const CuteBatSvg: React.FC<{ className?: string; width?: number }> = ({ className = '', width = 46 }) => (
  <svg width={width} height={Math.round(width * 0.56)} viewBox="0 0 60 34" fill="none" className={className} aria-hidden="true">
    <path d="M4 16C11 6 19 8 24 18C20 19 14 24 10 24C8 20 5 19 4 16Z" fill="#7d5cc6" />
    <path d="M56 16C49 6 41 8 36 18C40 19 46 24 50 24C52 20 55 19 56 16Z" fill="#7d5cc6" />
    <circle cx="30" cy="18" r="9" fill="#6b4bb5" />
    <path d="M23 11L25 4L29 10M37 11L35 4L31 10" fill="#6b4bb5" />
    <circle cx="27" cy="17" r="1.8" fill="#fde68a" />
    <circle cx="33" cy="17" r="1.8" fill="#fde68a" />
  </svg>
);

export const ChristmasTreeSvg: React.FC<{ className?: string; size?: number }> = ({ className = '', size = 56 }) => (
  <svg width={size} height={Math.round(size * 1.15)} viewBox="0 0 56 64" fill="none" className={className} aria-hidden="true">
    <rect x="23" y="50" width="10" height="10" rx="2" fill="#9c6b4e" />
    <path d="M28 10L48 34H8L28 10Z" fill="#52b38f" />
    <path d="M28 20L52 50H4L28 20Z" fill="#6cc8a2" />
    <path d="M28 3L30 8.5L35.5 10L30 11.5L28 17L26 11.5L20.5 10L26 8.5L28 3Z" fill="#f5c451" />
    <circle cx="22" cy="30" r="2.8" fill="#df626a" />
    <circle cx="35" cy="36" r="2.8" fill="#f5c451" />
    <circle cx="19" cy="43" r="2.8" fill="#a78bfa" />
    <circle cx="38" cy="45" r="2.8" fill="#df626a" />
    <circle cx="29" cy="25" r="2.2" fill="#fff8d6" />
  </svg>
);

export const GiftBoxSvg: React.FC<{ className?: string; size?: number; boxColor?: string; ribbonColor?: string }> = ({
  className = '',
  size = 42,
  boxColor = '#df626a',
  ribbonColor = '#f5c451',
}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <rect x="8" y="18" width="32" height="24" rx="4" fill={boxColor} />
    <rect x="5" y="13" width="38" height="8" rx="3" fill={boxColor} stroke="#ffffff" strokeWidth="1" />
    <rect x="21" y="13" width="6" height="29" fill={ribbonColor} />
    <path d="M24 13C19 5 11 7 15 13H24ZM24 13C29 5 37 7 33 13H24Z" fill={ribbonColor} />
  </svg>
);

export const HeartSvg: React.FC<{ className?: string; size?: number; color?: string }> = ({
  className = '',
  size = 32,
  color = '#ea75a3',
}) => (
  <svg width={size} height={size} viewBox="0 0 36 34" fill="none" className={className} aria-hidden="true">
    <path
      d="M18 31C18 31 4 22 4 11.8C4 6.9 7.8 3 12.6 3C15.4 3 17 4.4 18 6C19 4.4 20.6 3 23.4 3C28.2 3 32 6.9 32 11.8C32 22 18 31 18 31Z"
      fill={color}
    />
    <ellipse cx="11.5" cy="10.5" rx="3" ry="1.8" transform="rotate(-25 11.5 10.5)" fill="#fff" opacity="0.5" />
  </svg>
);

export const OpenBookSvg: React.FC<{ className?: string; size?: number; color?: string }> = ({
  className = '',
  size = 54,
  color = '#4f94f0',
}) => (
  <svg width={size} height={Math.round(size * 0.72)} viewBox="0 0 64 46" fill="none" className={className} aria-hidden="true">
    <path d="M32 12C24 6 12 8 6 12V38C14 34 24 34 32 40V12Z" fill="#ffffff" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M32 12C40 6 52 8 58 12V38C50 34 40 34 32 40V12Z" fill="#eef6ff" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
    <line x1="13" y1="20" x2="25" y2="20" stroke={color} strokeWidth="2" strokeLinecap="round" opacity="0.45" />
    <line x1="13" y1="26" x2="24" y2="26" stroke={color} strokeWidth="2" strokeLinecap="round" opacity="0.45" />
    <line x1="39" y1="20" x2="51" y2="20" stroke="#e8b83d" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
    <line x1="39" y1="26" x2="49" y2="26" stroke="#e8b83d" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
  </svg>
);

export const PencilSvg: React.FC<{ className?: string; size?: number }> = ({ className = '', size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <g transform="rotate(-35 20 20)">
      <rect x="14" y="6" width="12" height="22" rx="2" fill="#f5c451" />
      <rect x="14" y="4" width="12" height="5" rx="2" fill="#f9a8d4" />
      <polygon points="14,28 26,28 20,37" fill="#fbe0c3" />
      <polygon points="18,34 22,34 20,37" fill="#334155" />
    </g>
  </svg>
);

export const BatikFlowerSvg: React.FC<{ className?: string; size?: number; color?: string }> = ({
  className = '',
  size = 46,
  color = '#dc7fa4',
}) => (
  <svg width={size} height={size} viewBox="0 0 52 52" fill="none" className={className} aria-hidden="true">
    <ellipse cx="26" cy="14" rx="7" ry="11" fill={color} opacity="0.75" />
    <ellipse cx="26" cy="38" rx="7" ry="11" fill={color} opacity="0.75" />
    <ellipse cx="14" cy="26" rx="11" ry="7" fill="#d8aa49" opacity="0.65" />
    <ellipse cx="38" cy="26" rx="11" ry="7" fill="#d8aa49" opacity="0.65" />
    <circle cx="26" cy="26" r="6" fill="#fff8e6" stroke={color} strokeWidth="2" />
  </svg>
);

export const LeafSproutSvg: React.FC<{ className?: string; size?: number }> = ({ className = '', size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <path d="M24 40V22" stroke="#2f855a" strokeWidth="3" strokeLinecap="round" />
    <path d="M24 25C13 24 8 15 10 9C17 9 25 14 24 25Z" fill="#52c496" />
    <path d="M24 22C34 22 40 14 38 7C31 7 24 12 24 22Z" fill="#7bd3a8" />
    <circle cx="24" cy="40" r="3" fill="#86b89a" opacity="0.5" />
  </svg>
);

export const FestiveThemeIllustration: React.FC<{
  themeId: 'default' | FestiveThemeId;
  size?: number;
  className?: string;
}> = ({ themeId, size = 56, className = '' }) => {
  switch (themeId) {
    case 'new-year':
      return <FireworkSvg size={size} className={className} />;
    case 'chinese-new-year':
      return <LanternRedSvg size={Math.round(size * 0.78)} className={className} />;
    case 'ramadan':
      return <CrescentMoonSvg size={size} className={className} />;
    case 'eid-al-fitr':
      return <KetupatSvg size={Math.round(size * 0.8)} className={className} />;
    case 'nyepi':
      return <BalineseOrnamentSvg width={Math.round(size * 1.2)} className={className} />;
    case 'vesak':
      return <LotusSvg size={size} className={className} />;
    case 'independence-day':
      return <IndonesiaFlagSvg size={size} className={className} />;
    case 'halloween':
      return <KawaiiGhostSvg size={size} className={className} />;
    case 'christmas':
      return <ChristmasTreeSvg size={Math.round(size * 0.9)} className={className} />;
    case 'valentine':
      return <HeartSvg size={Math.round(size * 0.85)} className={className} />;
    case 'teacher-day':
      return <OpenBookSvg size={size} className={className} />;
    case 'kartini-day':
      return <BatikFlowerSvg size={size} className={className} />;
    case 'earth-nature':
      return <LeafSproutSvg size={size} className={className} />;
    case 'education-spirit':
      return <PencilSvg size={Math.round(size * 0.92)} className={className} />;
    case 'holiday-sparkle':
      return <GiftBoxSvg size={Math.round(size * 0.9)} boxColor="#8b5cf6" ribbonColor="#f5c451" className={className} />;
    default:
      return <SparkleSvg size={Math.round(size * 0.82)} color="#60a5fa" className={className} />;
  }
};
