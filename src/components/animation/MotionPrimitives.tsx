import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  MOTION_DURATION,
  MOTION_EASE,
  cardEntranceVariants,
  pageVariants,
  staggerContainerVariants,
} from '@/lib/motion';
import { useUIStore } from '@/stores/useUIStore';

export const PageTransition: React.FC<{ routeKey: string; children: React.ReactNode }> = ({
  routeKey,
  children,
}) => (
  <motion.div
    key={routeKey}
    variants={pageVariants}
    initial="initial"
    animate="animate"
    exit="exit"
    className="w-full"
  >
    {children}
  </motion.div>
);

export const StaggerContainer: React.FC<{ className?: string; children: React.ReactNode }> = ({
  className = '',
  children,
}) => (
  <motion.div
    variants={staggerContainerVariants}
    initial="initial"
    animate="animate"
    className={className}
  >
    {children}
  </motion.div>
);

export const BentoCard: React.FC<{
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
  hoverable?: boolean;
}> = ({ className = '', children, onClick, hoverable = false }) => (
  <motion.div
    variants={cardEntranceVariants}
    whileHover={hoverable ? { y: -3, transition: { duration: MOTION_DURATION.card, ease: MOTION_EASE.natural } } : undefined}
    whileTap={onClick ? { scale: 0.985, transition: { duration: 0.16 } } : undefined}
    onClick={onClick}
    className={`card-glass rounded-3xl p-4 sm:p-5 ${onClick ? 'cursor-pointer' : ''} ${className}`}
  >
    {children}
  </motion.div>
);

export const CountUpNumber: React.FC<{ value: number; suffix?: string; className?: string }> = ({
  value,
  suffix = '',
  className = '',
}) => {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const start = display;
    const diff = value - start;
    if (diff === 0) return;
    const duration = 520;
    const startTs = performance.now();
    let raf = 0;
    const step = (ts: number) => {
      const t = Math.min(1, (ts - startTs) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(start + diff * eased));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <span className={className}>
      {display}
      {suffix}
    </span>
  );
};

export const AnimatedProgressRing: React.FC<{
  progress: number; // 0..1
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  children?: React.ReactNode;
}> = ({
  progress,
  size = 112,
  strokeWidth = 10,
  color = 'var(--color-primary)',
  trackColor = 'rgba(157, 179, 242, 0.28)',
  children,
}) => {
  const clamped = Math.max(0, Math.min(1, progress));
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  const dashOffset = c * (1 - clamped);

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={trackColor} strokeWidth={strokeWidth} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: MOTION_DURATION.progress, ease: MOTION_EASE.natural }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
};

export const CelebrationBurst: React.FC = () => {
  const trigger = useUIStore((s) => s.celebrationTrigger);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (trigger === 0) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 1200);
    return () => clearTimeout(t);
  }, [trigger]);

  const dots = [
    { x: -72, y: -42, color: '#FCCE8E' },
    { x: -42, y: -76, color: '#76B5FC' },
    { x: 0, y: -86, color: '#CDCFF6' },
    { x: 46, y: -72, color: '#6CC5A7' },
    { x: 76, y: -38, color: '#F2A98E' },
    { x: 58, y: 20, color: '#9DB3F2' },
    { x: -58, y: 18, color: '#FCCE8E' },
  ];

  return (
    <AnimatePresence>
      {visible && (
        <div className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center">
          <div className="relative">
            {dots.map((d, i) => (
              <motion.span
                key={`${trigger}-${i}`}
                initial={{ opacity: 0, scale: 0.4, x: 0, y: 0 }}
                animate={{ opacity: [0, 1, 0], scale: [0.5, 1.2, 0.7], x: d.x, y: d.y }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: MOTION_EASE.natural }}
                className="absolute h-3 w-3 rounded-full"
                style={{ backgroundColor: d.color }}
              />
            ))}
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
