import React, { useMemo } from 'react';
import { BarChart3 } from 'lucide-react';
import { useDataStore } from '@/stores/useDataStore';
import { useStreak } from '@/hooks/useStreak';
import { addDaysToKey, formatDurationMinutes } from '@/utils/date';
import { Badge } from '@/components/ui/Badge';

export const ProductivityPage: React.FC = () => {
  const tasks = useDataStore((s) => s.tasks);
  const subjects = useDataStore((s) => s.subjects);
  const sessions = useDataStore((s) => s.studySessions);
  const streak = useStreak();

  const weekData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const key = addDaysToKey(streak.todayKey, i - 6);
      const mins = streak.dayMap.get(key)?.studyMinutes ?? 0;
      const label = key.slice(5);
      return { key, label, mins };
    });
  }, [streak]);

  const maxWeek = Math.max(30, ...weekData.map((d) => d.mins));

  const subjectStats = useMemo(() => {
    const map = new Map<string, number>();
    sessions.filter((s) => s.validated).forEach((s) => {
      const key = s.subjectId || '__umum__';
      map.set(key, (map.get(key) ?? 0) + s.durationMinutes);
    });
    const subLookup = new Map(subjects.map((s) => [s.id, s]));
    return Array.from(map.entries())
      .map(([id, minutes]) => ({
        id,
        name: id === '__umum__' ? 'Umum' : subLookup.get(id)?.name || 'Mapel Dihapus',
        color: id === '__umum__' ? '#9DB3F2' : subLookup.get(id)?.color || '#76B5FC',
        minutes,
      }))
      .sort((a, b) => b.minutes - a.minutes);
  }, [sessions, subjects]);

  const totalSubMins = Math.max(1, subjectStats.reduce((n, x) => n + x.minutes, 0));
  const totalTasks = tasks.filter((t) => !t.archived).length;
  const doneTasks = tasks.filter((t) => !t.archived && t.status === 'done').length;
  const completionPct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold flex items-center gap-2">
          <BarChart3 className="h-6 w-6 text-[#5B8FE0]" /> Statistik Belajar
        </h1>
        <p className="text-xs sm:text-sm text-[#5A648E] dark:text-[#AAB4DA]">Semua angka dihitung langsung dari data belajarmu yang sebenarnya.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Total Waktu Belajar', val: formatDurationMinutes(streak.totalStudyMinutes) },
          { label: 'Rata-rata Hari Aktif', val: formatDurationMinutes(streak.averageStudyMinutes) },
          { label: 'Tugas Selesai', val: `${doneTasks} / ${totalTasks}` },
          { label: 'Tingkat Tuntas', val: `${completionPct}%` },
        ].map((k) => (
          <div key={k.label} className="card-glass rounded-3xl p-4">
            <p className="text-[11px] font-bold text-[#6B759E] dark:text-[#9CA8CF]">{k.label}</p>
            <p className="mt-1 font-display text-xl font-extrabold">{k.val}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <div className="card-glass rounded-3xl p-5">
          <h2 className="font-display text-base font-extrabold mb-3">Aktivitas 7 Hari Terakhir (Menit)</h2>
          <svg viewBox="0 0 360 170" className="w-full h-44">
            {weekData.map((d, i) => {
              const h = Math.max(4, Math.round((d.mins / maxWeek) * 120));
              const x = i * 50 + 14;
              return (
                <g key={d.key}>
                  <rect x={x} y={135 - h} width="28" height={h} rx="8" fill={d.mins > 0 ? '#76B5FC' : '#DFE6FA'}>
                    <title>{`${d.key}: ${d.mins} mnt`}</title>
                  </rect>
                  <text x={x + 14} y={128 - h} textAnchor="middle" fontSize="10" fontWeight="700" fill="#4A537E">{d.mins}</text>
                  <text x={x + 14} y="154" textAnchor="middle" fontSize="10" fontWeight="700" fill="#6B759E">{d.label}</text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="card-glass rounded-3xl p-5 space-y-3">
          <h2 className="font-display text-base font-extrabold">Distribusi per Mata Pelajaran</h2>
          {subjectStats.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#6B759E] dark:text-[#9CA8CF]">Belum ada sesi belajar tercatat untuk dibandingkan.</p>
          ) : (
            subjectStats.map((st) => {
              const pct = Math.round((st.minutes / totalSubMins) * 100);
              return (
                <div key={st.id} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>{st.name}</span>
                    <span>{formatDurationMinutes(st.minutes)} ({pct}%)</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#E5ECFC] dark:bg-[#2B3459] overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: st.color }} />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="card-glass rounded-3xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-extrabold">Ringkasan Konsistensi</h3>
          <p className="text-xs text-[#6B759E] dark:text-[#9CA8CF]">
            Hari terbaik: {streak.bestStudyDay ? `${streak.bestStudyDay.date} (${streak.bestStudyDay.minutes} mnt)` : 'Belum ada data'}
          </p>
        </div>
        <Badge tone="green">Streak Terpanjang: {streak.longestStreak} hari</Badge>
      </div>
    </div>
  );
};
