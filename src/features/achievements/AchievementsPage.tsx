import React from 'react';
import { Award, Trophy } from 'lucide-react';
import { useDataStore } from '@/stores/useDataStore';
import { useStreak } from '@/hooks/useStreak';
import { ACHIEVEMENT_DEFS, computeLevelFromXP, evaluateAchievementProgress, getTotalXP } from '@/lib/gamification';
import { Badge } from '@/components/ui/Badge';
import { formatIndonesianDate } from '@/utils/date';

export const AchievementsPage: React.FC = () => {
  const tasks = useDataStore((s) => s.tasks);
  const sessions = useDataStore((s) => s.studySessions);
  const quizAttempts = useDataStore((s) => s.quizAttempts);
  const flashcards = useDataStore((s) => s.flashcards);
  const xpTransactions = useDataStore((s) => s.xpTransactions);
  const userAchievements = useDataStore((s) => s.userAchievements);
  const streak = useStreak();

  const totalXp = getTotalXP(xpTransactions);
  const levelInfo = computeLevelFromXP(totalXp);
  const unlockedSet = new Set(userAchievements.map((u) => u.achievementId));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold flex items-center gap-2">
          <Trophy className="h-6 w-6 text-[#E3A64F]" /> Pencapaian & XP
        </h1>
        <p className="text-xs sm:text-sm text-[#5A648E] dark:text-[#AAB4DA]">Badge dan XP hanya terbuka dari aktivitas belajar yang benar-benar kamu selesaikan.</p>
      </div>

      <div className="card-glass rounded-3xl p-5 bg-gradient-to-r from-[#FFF8E8] via-white to-[#EEF4FF] dark:from-[#302B2B] dark:via-[#1F2644] dark:to-[#222D54]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <p className="text-xs font-bold text-[#7A84AD]">Level Saat Ini</p>
            <h2 className="font-display text-2xl font-extrabold">Level {levelInfo.level} — {levelInfo.title}</h2>
          </div>
          <Badge tone="yellow">{totalXp} Total XP</Badge>
        </div>
        <div className="h-3 rounded-full bg-[#E5ECFC] dark:bg-[#2B3459] overflow-hidden">
          <div className="h-full rounded-full bg-gradient-to-r from-[#FCCE8E] to-[#76B5FC] transition-all duration-700" style={{ width: `${levelInfo.progressPercent}%` }} />
        </div>
        <p className="mt-1.5 text-xs font-bold text-[#5A648E] dark:text-[#AAB4DA]">
          {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP menuju Level {levelInfo.level + 1}
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {ACHIEVEMENT_DEFS.map((def) => {
          const unlocked = unlockedSet.has(def.id);
          const progress = evaluateAchievementProgress(def, {
            tasks, sessions, quizAttempts, flashcards, longestStreak: streak.longestStreak,
          });
          const pct = Math.min(100, Math.round((progress / def.target) * 100));
          return (
            <div key={def.id} className={`card-glass rounded-3xl p-4 ${unlocked ? 'border-[#6CC5A7]' : ''}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Award className={`h-5 w-5 ${unlocked ? 'text-[#E3A64F]' : 'text-[#9BA5C7]'}`} />
                  <h3 className="font-display text-sm font-extrabold">{def.title}</h3>
                </div>
                <Badge tone={unlocked ? 'green' : 'gray'}>{unlocked ? 'Terbuka' : `+${def.xpReward} XP`}</Badge>
              </div>
              <p className="mt-1.5 text-xs text-[#5A648E] dark:text-[#AAB4DA]">{def.description}</p>
              <div className="mt-3 flex items-center gap-2">
                <div className="flex-1 h-2 rounded-full bg-[#E5ECFC] dark:bg-[#2B3459] overflow-hidden">
                  <div className={`h-full rounded-full ${unlocked ? 'bg-[#54C295]' : 'bg-[#9DB3F2]'}`} style={{ width: `${pct}%` }} />
                </div>
                <span className="text-[11px] font-bold">{Math.min(progress, def.target)}/{def.target}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card-glass rounded-3xl p-5">
        <h3 className="font-display text-base font-extrabold mb-3">Riwayat XP ({xpTransactions.length})</h3>
        {xpTransactions.length === 0 ? (
          <p className="text-xs text-[#6B759E] dark:text-[#9CA8CF]">Belum ada XP tercatat. Selesaikan tugas atau sesi Pomodoro pertamamu!</p>
        ) : (
          <div className="space-y-1.5 max-h-72 overflow-y-auto">
            {xpTransactions.slice(0, 30).map((tx) => (
              <div key={tx.id} className="flex items-center justify-between rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] px-3 py-2 text-xs">
                <div>
                  <p className="font-bold">{tx.description}</p>
                  <p className="text-[10px] text-[#6B759E] dark:text-[#9CA8CF]">{formatIndonesianDate(tx.dateKey)}</p>
                </div>
                <Badge tone="green">+{tx.amount} XP</Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
