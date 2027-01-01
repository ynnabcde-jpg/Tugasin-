import type { Transition, Variants } from 'framer-motion';

/**
 * Centralized Motion Configuration untuk TUGASIN!
 * Durasi mengikuti panduan Smooth, Soft, Playful & Natural Motion Design.
 */
export const MOTION_DURATION = {
  buttonPress: 0.22,
  buttonHover: 0.24,
  card: 0.30,
  dropdown: 0.28,
  tooltip: 0.22,
  modalEnter: 0.36,
  modalExit: 0.26,
  page: 0.40,
  sidebar: 0.38,
  sheet: 0.42,
  toast: 0.34,
  tab: 0.28,
  progress: 0.72,
  achievement: 0.80,
  dashboard: 0.56,
  scrollReveal: 0.52,
} as const;

export const MOTION_EASE = {
  natural: [0.22, 1, 0.36, 1] as const,
  enter: [0.16, 1, 0.3, 1] as const,
  exit: [0.4, 0, 1, 1] as const,
};

export const MOTION_SPRING = {
  gentle: { type: 'spring', stiffness: 260, damping: 24, mass: 0.9 } satisfies Transition,
  interactive: { type: 'spring', stiffness: 320, damping: 26, mass: 0.8 } satisfies Transition,
  sheet: { type: 'spring', stiffness: 240, damping: 28, mass: 1 } satisfies Transition,
};

export const pageVariants: Variants = {
  initial: { opacity: 0, y: 12 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: MOTION_DURATION.page, ease: MOTION_EASE.enter },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: MOTION_DURATION.modalExit, ease: MOTION_EASE.exit },
  },
};

export const staggerContainerVariants: Variants = {
  initial: {},
  animate: {
    transition: { staggerChildren: 0.05, delayChildren: 0.04 },
  },
};

export const cardEntranceVariants: Variants = {
  initial: { opacity: 0, y: 14, scale: 0.985 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: MOTION_DURATION.card + 0.1, ease: MOTION_EASE.enter },
  },
};

export const modalVariants: Variants = {
  initial: { opacity: 0, scale: 0.95, y: 16 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: MOTION_DURATION.modalEnter, ease: MOTION_EASE.enter },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: 12,
    transition: { duration: MOTION_DURATION.modalExit, ease: MOTION_EASE.exit },
  },
};

export const sheetVariants: Variants = {
  initial: { y: '100%' },
  animate: { y: 0, transition: MOTION_SPRING.sheet },
  exit: { y: '100%', transition: { duration: MOTION_DURATION.modalExit, ease: MOTION_EASE.exit } },
};
