import React from 'react';
import { Cloud, CloudOff, Coins, Flame, RefreshCw } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { computeLevelFromTotalXp } from '@/constants/gamification';

export const TopBar: React.FC = () => {
  const { profile, streak, isOnline, syncStatus, pendingSyncCount, triggerSync } = useAppStore();
  const lvl = computeLevelFromTotalXp(profile?.total_xp || 0);

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 px-4 md:px-6 py-3 bg-pastel-cream/85 backdrop-blur-md border-b-2 border-pastel-ink/5">
      <div className="flex items-center gap-3 min-w-0">
        <div className="md:hidden flex items-center gap-2">
          <img src="/icons/icon-192.svg" alt="TUGASIN!" className="w-9 h-9 rounded-xl" />
          <span className="font-display font-bold text-lg text-pastel-ink">TUGASIN!</span>
        </div>
        <div className="hidden md:flex items-center gap-3 min-w-[230px]">
          <div className="w-10 h-10 rounded-2xl bg-pastel-lavender-light border-2 border-pastel-lavender flex items-center justify-center font-display font-bold text-[#52396E]">
            L{lvl.level}
          </div>
          <div className="flex-1">
            <div className="flex justify-between text-xs font-extrabold text-pastel-ink-soft mb-1">
              <span>{lvl.title}</span>
              <span>{lvl.xpInLevel}/{lvl.xpForNextLevel} XP</span>
            </div>
            <div className="h-2.5 rounded-full bg-pastel-lavender-light overflow-hidden border border-pastel-lavender/60">
              <div
                className="h-full rounded-full bg-gradient-to-r from-pastel-sky via-pastel-lavender to-pastel-peach transition-all duration-300"
                style={{ width: `${lvl.progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-pastel-peach-light border-2 border-pastel-peach/70 text-xs font-extrabold text-[#733A29]">
          <Flame className="w-4 h-4 fill-pastel-peach-deep text-pastel-peach-deep" />
          <span>{streak?.current_streak || 0}</span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-pastel-butter-light border-2 border-pastel-butter text-xs font-extrabold text-[#6B500D]">
          <Coins className="w-4 h-4 text-[#D9A726]" />
          <span>{profile?.coins || 0}</span>
        </div>
        <button
          onClick={() => triggerSync()}
          title={isOnline ? 'Sinkronkan sekarang' : 'Sedang offline'}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border-2 text-xs font-extrabold transition ${
            !isOnline
              ? 'bg-pastel-peach-light border-pastel-peach text-[#733A29]'
              : syncStatus === 'synced'
                ? 'bg-pastel-mint-light border-pastel-mint text-[#1F5D46]'
                : 'bg-pastel-sky-light border-pastel-sky text-[#245A73]'
          }`}
        >
          {syncStatus === 'syncing' ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : isOnline ? (
            <Cloud className="w-3.5 h-3.5" />
          ) : (
            <CloudOff className="w-3.5 h-3.5" />
          )}
          <span className="hidden sm:inline">
            {!isOnline ? 'Offline' : pendingSyncCount > 0 ? `Antrean (${pendingSyncCount})` : 'Lokal Aman'}
          </span>
        </button>
      </div>
    </header>
  );
};
