import React, { useMemo, useState } from 'react';
import { Search, CheckSquare, BookOpen, NotebookPen, FolderOpen, CalendarDays } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { useDataStore } from '@/stores/useDataStore';
import { useUIStore } from '@/stores/useUIStore';

export const GlobalSearchModal: React.FC = () => {
  const open = useUIStore((s) => s.searchOpen);
  const setOpen = useUIStore((s) => s.setSearchOpen);
  const setRoute = useUIStore((s) => s.setRoute);
  const tasks = useDataStore((s) => s.tasks);
  const subjects = useDataStore((s) => s.subjects);
  const notes = useDataStore((s) => s.notes);
  const materials = useDataStore((s) => s.materials);
  const events = useDataStore((s) => s.calendarEvents);
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const items: { id: string; kind: string; title: string; subtitle: string; route: () => void; icon: React.ReactNode }[] = [];
    tasks.filter((t) => t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q))
      .slice(0, 6)
      .forEach((t) => items.push({
        id: t.id, kind: 'Tugas', title: t.title, subtitle: t.deadline || 'Tanpa deadline',
        icon: <CheckSquare className="h-4 w-4 text-[#5B8FE0]" />,
        route: () => { setRoute('tasks', t.id); setOpen(false); },
      }));
    subjects.filter((s) => s.name.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((s) => items.push({
        id: s.id, kind: 'Mapel', title: s.name, subtitle: s.teacher || 'Mata pelajaran',
        icon: <BookOpen className="h-4 w-4 text-[#6CC5A7]" />,
        route: () => { setRoute('subjects', s.id); setOpen(false); },
      }));
    notes.filter((n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((n) => items.push({
        id: n.id, kind: 'Catatan', title: n.title || 'Catatan tanpa judul', subtitle: n.isJournal ? 'Jurnal harian' : 'Catatan belajar',
        icon: <NotebookPen className="h-4 w-4 text-[#9DB3F2]" />,
        route: () => { setRoute('notes'); setOpen(false); },
      }));
    materials.filter((m) => m.title.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((m) => items.push({
        id: m.id, kind: 'Materi', title: m.title, subtitle: m.topic || m.category || 'Materi',
        icon: <FolderOpen className="h-4 w-4 text-[#E3A64F]" />,
        route: () => { setRoute('materials'); setOpen(false); },
      }));
    events.filter((e) => e.title.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((e) => items.push({
        id: e.id, kind: 'Kalender', title: e.title, subtitle: e.date,
        icon: <CalendarDays className="h-4 w-4 text-[#F2A98E]" />,
        route: () => { setRoute('calendar'); setOpen(false); },
      }));
    return items;
  }, [query, tasks, subjects, notes, materials, events, setRoute, setOpen]);

  return (
    <Modal open={open} onClose={() => setOpen(false)} title="Cari Cepat" subtitle="Cari tugas, mapel, catatan, materi, atau jadwal.">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#8E98BD]" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ketik judul tugas, mapel, atau catatan..."
          className="w-full rounded-2xl border border-[#D4DDF8] dark:border-[#3A4674] bg-white dark:bg-[#1A203A] py-2.5 pl-10 pr-4 text-sm focus:border-[var(--color-primary)] focus:outline-none"
        />
      </div>
      <div className="mt-4 space-y-1.5">
        {!query.trim() ? (
          <p className="py-6 text-center text-xs text-[#6B759E] dark:text-[#96A2CC]">Mulai ketik kata kunci untuk mencari di seluruh ruang belajarmu.</p>
        ) : results.length === 0 ? (
          <p className="py-6 text-center text-xs text-[#6B759E] dark:text-[#96A2CC]">Belum ketemu hasil untuk "{query}".</p>
        ) : (
          results.map((r) => (
            <button
              key={`${r.kind}-${r.id}`}
              type="button"
              onClick={r.route}
              className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left hover:bg-[#EFF4FF] dark:hover:bg-[#2A3359] transition"
            >
              {r.icon}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-[#182058] dark:text-[#E8ECFA]">{r.title}</p>
                <p className="truncate text-[11px] text-[#6B759E] dark:text-[#96A2CC]">{r.kind} • {r.subtitle}</p>
              </div>
            </button>
          ))
        )}
      </div>
    </Modal>
  );
};
