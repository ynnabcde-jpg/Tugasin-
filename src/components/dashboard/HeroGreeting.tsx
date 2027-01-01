import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { Mascot } from '@/components/ui/Mascot';
import { Button } from '@/components/ui/Button';

export const HeroGreeting: React.FC = () => {
  const { profile, tasks, streak, setRoute } = useAppStore();
  const pending = tasks.filter((t) => t.status !== 'done' && t.status !== 'archived').length;

  return (
    <section className="rounded-4xl border-2 border-pastel-sky/70 bg-gradient-to-br from-pastel-sky-light via-pastel-lavender-light to-pastel-peach-light p-6 md:p-7 shadow-kawaii flex flex-col sm:flex-row items-center justify-between gap-5">
      <div className="space-y-2.5 text-center sm:text-left">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 border border-pastel-ink/10 text-xs font-extrabold text-pastel-ink">
          <Sparkles className="w-3.5 h-3.5 text-[#D9A726]" />
          Streak {streak?.current_streak || 0} hari aktif
        </span>
        <h2 className="text-2xl md:text-3xl font-bold text-pastel-ink">
          Hai, {profile?.display_name || 'Sobat'}!
        </h2>
        <p className="text-sm md:text-base font-semibold text-pastel-ink-soft max-w-lg">
          {pending > 0
            ? `Ada ${pending} tugas menunggu. Yuk selesaikan satu dulu biar XP dan streak terus naik!`
            : 'Semua tugas beres! Saatnya santai atau review flashcard sebentar.'}
        </p>
        <div className="flex flex-wrap gap-2.5 justify-center sm:justify-start pt-1">
          <Button variant="sky" onClick={() => setRoute('tasks')}>
            Lihat Tugas <ArrowRight className="w-4 h-4" />
          </Button>
          <Button variant="lavender" onClick={() => setRoute('focus')}>
            Mulai Pomodoro
          </Button>
        </div>
      </div>
      <Mascot mood={pending > 0 ? 'happy' : 'cheer'} size={108} className="shrink-0" />
    </section>
  );
};
