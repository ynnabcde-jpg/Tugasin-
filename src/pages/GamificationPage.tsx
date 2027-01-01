import React from 'react';
import { Coins, Flame, ShoppingBag, Snowflake, Trophy, Zap } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ACHIEVEMENT_CATALOG, REWARD_CATALOG, computeLevelFromTotalXp } from '@/constants/gamification';

export const GamificationPage: React.FC = () => {
  const { profile, streak, streakLogs, xpTransactions, tasks, pomodoroSessions, inventory, buyRewardItem } = useAppStore();
  const lvl = computeLevelFromTotalXp(profile?.total_xp || 0);
  const doneTasks = tasks.filter((t) => t.status === 'done').length;
  const focusMin = pomodoroSessions.filter((p) => p.mode === 'focus').reduce((a, b) => a + b.duration_minutes, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card tone="lavender" className="space-y-2">
          <div className="flex items-center gap-2 text-[#4A3264]">
            <Trophy className="w-5 h-5" />
            <span className="font-display font-bold text-base">Level & XP</span>
          </div>
          <p className="font-display text-3xl font-bold text-pastel-ink">Lv. {lvl.level} • {lvl.title}</p>
          <div className="h-3 rounded-full bg-white/80 overflow-hidden border border-pastel-lavender">
            <div className="h-full bg-pastel-lavender transition-all" style={{ width: `${lvl.progressPct}%` }} />
          </div>
          <p className="text-xs font-bold text-[#52396E]">{lvl.xpInLevel} / {lvl.xpForNextLevel} XP • Total {profile?.total_xp || 0} XP</p>
        </Card>

        <Card tone="peach" className="space-y-2">
          <div className="flex items-center gap-2 text-[#733A29]">
            <Flame className="w-5 h-5" />
            <span className="font-display font-bold text-base">Pelacak Streak</span>
          </div>
          <p className="font-display text-3xl font-bold text-pastel-ink">{streak?.current_streak || 0} Hari</p>
          <p className="text-xs font-bold text-[#733A29]/80 flex items-center gap-1.5">
            <Snowflake className="w-3.5 h-3.5" /> Freeze tersimpan: {streak?.freeze_count || 0} • Rekor: {streak?.longest_streak || 0} hr
          </p>
        </Card>

        <Card tone="butter" className="space-y-2">
          <div className="flex items-center gap-2 text-[#6B500D]">
            <Coins className="w-5 h-5" />
            <span className="font-display font-bold text-base">Dompet Koin Kawaii</span>
          </div>
          <p className="font-display text-3xl font-bold text-pastel-ink">{profile?.coins || 0} Koin</p>
          <p className="text-xs font-bold text-[#6B500D]/80">Tukar dengan Streak Freeze & aksesoris Tugi!</p>
        </Card>
      </div>

      {/* Heatmap 7-day strip */}
      <Card className="space-y-3">
        <h3 className="font-display font-bold text-lg">Aktivitas Streak Terakhir</h3>
        <div className="flex gap-2 flex-wrap">
          {streakLogs.slice(-14).map((l) => (
            <div key={l.id} className="px-3 py-2 rounded-2xl bg-pastel-mint-light border-2 border-pastel-mint text-center min-w-[72px]">
              <p className="text-[10px] font-bold text-[#1F5D46]">{l.activity_date.slice(5)}</p>
              <p className="font-display font-bold text-sm text-[#164A36]">+{l.xp_total}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Achievements */}
      <Card className="space-y-4">
        <h3 className="font-display font-bold text-lg">Pencapaian & Badge</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ACHIEVEMENT_CATALOG.map((ach) => {
            const current =
              ach.category === 'tasks'
                ? doneTasks
                : ach.category === 'streak'
                  ? streak?.longest_streak || 0
                  : ach.category === 'focus'
                    ? focusMin
                    : 1;
            const unlocked = current >= ach.target_value;
            return (
              <div
                key={ach.id}
                className={`p-4 rounded-2xl border-2 ${
                  unlocked ? 'bg-pastel-mint-light border-pastel-mint' : 'bg-pastel-cream border-pastel-ink/10 opacity-80'
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="font-display font-bold text-sm text-pastel-ink">{ach.title}</span>
                  <Badge tone={unlocked ? 'mint' : 'sky'}>{unlocked ? 'Terbuka' : 'Proses'}</Badge>
                </div>
                <p className="text-xs font-semibold text-pastel-ink-soft">{ach.description}</p>
                <p className="text-[11px] font-extrabold text-[#8B6408] mt-2">+{ach.xp_reward} XP • +{ach.coin_reward} Koin</p>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Kawaii Shop */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-[#52396E]" />
          <h3 className="font-display font-bold text-lg">Toko Reward Pastel</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {REWARD_CATALOG.map((item) => {
            const owned = inventory.find((i) => i.reward_item_id === item.id);
            return (
              <div key={item.id} className="p-4 rounded-2xl bg-pastel-lavender-light/55 border-2 border-pastel-lavender/60 flex flex-col gap-2">
                <p className="font-display font-bold text-sm text-pastel-ink">{item.name}</p>
                <p className="text-xs font-semibold text-pastel-ink-soft flex-1">{item.description}</p>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-extrabold text-[#8B6408]">{item.coin_cost} Koin</span>
                  <Button size="sm" variant="butter" onClick={() => buyRewardItem(item.id)}>
                    {owned ? `Miliki (${owned.quantity})` : 'Beli'}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* XP Ledger */}
      <Card className="space-y-2">
        <div className="flex items-center gap-2 mb-2">
          <Zap className="w-4 h-4 text-[#D9A726]" />
          <h3 className="font-display font-bold text-base">Catatan Transaksi XP Terbaru</h3>
        </div>
        {xpTransactions.slice(0, 8).map((tx) => (
          <div key={tx.id} className="flex justify-between items-center text-xs font-bold py-2 border-b border-pastel-ink/5 last:border-0">
            <span className="text-pastel-ink">{tx.description}</span>
            <span className={tx.xp_delta >= 0 ? 'text-[#1F5D46]' : 'text-[#733A29]'}>
              {tx.xp_delta !== 0 ? `${tx.xp_delta > 0 ? '+' : ''}${tx.xp_delta} XP` : ''} {tx.coin_delta !== 0 ? `${tx.coin_delta > 0 ? '+' : ''}${tx.coin_delta} Koin` : ''}
            </span>
          </div>
        ))}
      </Card>
    </div>
  );
};
