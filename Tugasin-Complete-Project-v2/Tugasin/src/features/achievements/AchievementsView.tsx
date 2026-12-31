import React from 'react';
import { useAppStore } from '../../stores/useAppStore';
import { calculateLevelFromXP } from '../../utils/taskHelpers';
export const AchievementsView: React.FC = () => {
  const { xp } = useAppStore();
  const { level, currentXP, nextLevelXP } = calculateLevelFromXP(xp);
  return (<div className="soft-card p-6"><h1 className="text-2xl font-extrabold">Level {level}</h1><p className="text-sm text-slate-500 mt-1">{xp} XP ({currentXP}/{nextLevelXP})</p></div>);
};
