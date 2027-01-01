import React from 'react';
import { motion } from 'framer-motion';
import { Logo } from '@/components/ui/Logo';

export const SplashScreen: React.FC = () => (
  <div className="fixed inset-0 z-50 flex flex-col items-center justify-center pastel-backdrop bg-[#FDFCFD] dark:bg-[#171C33] px-6 text-center">
    <motion.div
      initial={{ opacity: 0, scale: 0.88, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col items-center"
    >
      <div className="tugasin-float">
        <Logo size={116} />
      </div>
      <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[#182058] dark:text-[#E8ECFA]">
        Tugasin<span className="text-[#F2B34E]">!</span>
      </h1>
      <p className="mt-1 text-sm font-semibold text-[#5A648E] dark:text-[#AAB4DA]">
        Urus Tugas, Atur Waktu, Raih Prestasi!
      </p>
      <div className="mt-6 h-1.5 w-36 overflow-hidden rounded-full bg-[#DCE4FA] dark:bg-[#2E3860]">
        <motion.div
          className="h-full rounded-full bg-[#76B5FC]"
          initial={{ x: '-100%' }}
          animate={{ x: '100%' }}
          transition={{ duration: 1.15, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>
    </motion.div>
  </div>
);
