import React, { useEffect, useMemo, useState } from 'react';
import {
  Archive, CheckSquare, Copy, Edit3, Grid, KanbanSquare, List, Plus,
  RotateCcw, Search, Trash2, CalendarDays,
} from 'lucide-react';
import { useDataStore } from '@/stores/useDataStore';
import { useUIStore } from '@/stores/useUIStore';
import type { Task, TaskPriority, TaskStatus } from '@/types/models';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatIndonesianDate, getDaysRemainingLabel, toDateKey } from '@/utils/date';
import { TaskModal } from './TaskModal';

type ViewMode = 'list' | 'grid' | 'kanban' | 'calendar';

const PRIORITY_BADGE: Record<TaskPriority, { label: string; tone: 'gray' | 'blue' | 'yellow' | 'red' }> = {
  low: { label: 'Rendah', tone: 'gray' },
  normal: { label: 'Normal', tone: 'blue' },
  high: { label: 'Tinggi', tone: 'yellow' },
  urgent: { label: 'Mendesak', tone: 'red' },
};

const STATUS_LABEL: Record<TaskStatus, string> = {
  not_started: 'Belum Mulai',
  in_progress: 'Dikerjakan',
  waiting: 'Menunggu',
  done: 'Selesai',
  overdue: 'Terlewat',
};

export const TasksPage: React.FC = () => {
  const tasks = useDataStore((s) => s.tasks);
  const subjects = useDataStore((s) => s.subjects);
  const settings = useDataStore((s) => s.settings);
  const toggleTaskComplete = useDataStore((s) => s.toggleTaskComplete);
  const duplicateTask = useDataStore((s) => s.duplicateTask);
  const deleteTask = useDataStore((s) => s.deleteTask);
  const saveTask = useDataStore((s) => s.saveTask);
  const bulkUpdateTasks = useDataStore((s) => s.bulkUpdateTasks);
  const routeParam = useUIStore((s) => s.routeParam);
  const openConfirm = useUIStore((s) => s.openConfirm);
  const pushToast = useUIStore((s) => s.pushToast);

  const [view, setView] = useState<ViewMode>('list');
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterSubject, setFilterSubject] = useState<string>('all');
  const [showArchived, setShowArchived] = useState(false);
  const [sortBy, setSortBy] = useState<'deadline' | 'priority' | 'updated'>('deadline');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);

  useEffect(() => {
    if (routeParam) {
      const target = tasks.find((t) => t.id === routeParam);
      if (target) {
        setEditing(target);
        setModalOpen(true);
      }
    }
  }, [routeParam, tasks]);

  const subjectMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);
  const todayKey = toDateKey(new Date(), settings.timezone);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const prioRank: Record<TaskPriority, number> = { urgent: 0, high: 1, normal: 2, low: 3 };
    return tasks
      .filter((t) => Boolean(t.archived) === showArchived)
      .filter((t) => (filterStatus === 'all' ? true : t.status === filterStatus))
      .filter((t) => (filterSubject === 'all' ? true : t.subjectId === filterSubject))
      .filter((t) => !q || t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q) || t.tags.some((tg) => tg.toLowerCase().includes(q)))
      .sort((a, b) => {
        if (sortBy === 'priority') return prioRank[a.priority] - prioRank[b.priority];
        if (sortBy === 'updated') return b.updatedAt.localeCompare(a.updatedAt);
        return (a.deadline || '9999-12-31').localeCompare(b.deadline || '9999-12-31');
      });
  }, [tasks, search, filterStatus, filterSubject, showArchived, sortBy]);

  const openNew = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const confirmDelete = (task: Task) => {
    openConfirm({
      title: 'Hapus Tugas?',
      message: `Tugas "${task.title}" akan dihapus permanen dari perangkat.`,
      confirmLabel: 'Hapus',
      danger: true,
      onConfirm: async () => {
        await deleteTask(task.id);
        pushToast({ title: 'Tugas dihapus', variant: 'info' });
      },
    });
  };

  const kanbanCols: { id: TaskStatus; title: string }[] = [
    { id: 'not_started', title: 'Belum Mulai' },
    { id: 'in_progress', title: 'Dikerjakan' },
    { id: 'waiting', title: 'Menunggu' },
    { id: 'done', title: 'Selesai' },
  ];

  const handleDropToStatus = async (targetStatus: TaskStatus) => {
    if (!draggedTaskId) return;
    const t = tasks.find((x) => x.id === draggedTaskId);
    if (t) {
      await saveTask({
        ...t,
        status: targetStatus,
        progress: targetStatus === 'done' ? 100 : t.progress,
        submittedAt: targetStatus === 'done' ? new Date().toISOString() : t.submittedAt,
      });
      pushToast({ title: 'Status tugas dipindah', description: `${t.title} → ${STATUS_LABEL[targetStatus]}`, variant: 'success' });
    }
    setDraggedTaskId(null);
  };

  const groupedByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    filtered.forEach((t) => {
      const k = t.deadline || 'Tanpa Deadline';
      map.set(k, [...(map.get(k) || []), t]);
    });
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filtered]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold flex items-center gap-2">
            <CheckSquare className="h-6 w-6 text-[#5B8FE0]" /> Manajemen Tugas
          </h1>
          <p className="text-xs sm:text-sm text-[#5A648E] dark:text-[#AAB4DA]">
            {filtered.length} tugas {showArchived ? 'di arsip' : 'ditampilkan'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" icon={<Archive className="h-4 w-4" />} onClick={() => setShowArchived((v) => !v)}>
            {showArchived ? 'Lihat Aktif' : 'Arsip'}
          </Button>
          <Button icon={<Plus className="h-4 w-4" />} onClick={openNew}>Tambah Tugas</Button>
        </div>
      </div>

      {/* Filters & View Switch */}
      <div className="card-glass rounded-3xl p-3.5 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#8E98BD]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul atau tag..."
            className="w-full rounded-2xl border border-[#D4DDF8] dark:border-[#3A4674] bg-white dark:bg-[#1A203A] py-2 pl-9 pr-3 text-xs focus:border-[var(--color-primary)] focus:outline-none"
          />
        </div>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="rounded-2xl border border-[#D4DDF8] dark:border-[#3A4674] bg-white dark:bg-[#1A203A] px-3 py-2 text-xs font-bold">
          <option value="all">Semua Status</option>
          {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)} className="rounded-2xl border border-[#D4DDF8] dark:border-[#3A4674] bg-white dark:bg-[#1A203A] px-3 py-2 text-xs font-bold">
          <option value="all">Semua Mapel</option>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as 'deadline' | 'priority' | 'updated')} className="rounded-2xl border border-[#D4DDF8] dark:border-[#3A4674] bg-white dark:bg-[#1A203A] px-3 py-2 text-xs font-bold">
          <option value="deadline">Urut Deadline</option>
          <option value="priority">Urut Prioritas</option>
          <option value="updated">Terakhir Diubah</option>
        </select>
        <div className="flex rounded-2xl bg-[#EEF2FF] dark:bg-[#273054] p-1 gap-0.5">
          {([
            ['list', List, 'Daftar'],
            ['grid', Grid, 'Kartu'],
            ['kanban', KanbanSquare, 'Kanban'],
            ['calendar', CalendarDays, 'Tanggal'],
          ] as const).map(([mode, Icon, label]) => (
            <button
              key={mode}
              type="button"
              onClick={() => setView(mode)}
              title={label}
              aria-label={`Tampilan ${label}`}
              className={`rounded-xl p-1.5 transition ${view === mode ? 'bg-white dark:bg-[#1A203A] shadow-sm text-[#182058] dark:text-white' : 'text-[#6B759E]'}`}
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </div>
      </div>

      {/* Bulk action bar */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-[#EBF4FF] dark:bg-[#233963] px-4 py-2 text-xs font-bold">
          <span>{selectedIds.length} tugas dipilih</span>
          <Button size="sm" onClick={async () => { await bulkUpdateTasks(selectedIds, { status: 'done', progress: 100 }); setSelectedIds([]); }}>
            Tandai Selesai
          </Button>
          <Button size="sm" variant="secondary" onClick={async () => { await bulkUpdateTasks(selectedIds, { archived: !showArchived }); setSelectedIds([]); }}>
            {showArchived ? 'Pulihkan' : 'Arsipkan'}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setSelectedIds([])}>Batal</Button>
        </div>
      )}

      {/* Content */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="h-7 w-7" />}
          title={showArchived ? 'Arsip tugas masih kosong' : 'Belum ada tugas di sini'}
          description="Catat tugas sekolah, PR, proyek, atau jadwal presentasi pertamamu supaya deadline tetap terkendali."
          actionLabel="Tambah Tugas Pertama"
          onAction={openNew}
        />
      ) : view === 'kanban' ? (
        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {kanbanCols.map((col) => {
            const items = filtered.filter((t) => (col.id === 'in_progress' && t.status === 'overdue' ? true : t.status === col.id));
            return (
              <div
                key={col.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => void handleDropToStatus(col.id)}
                className="rounded-3xl border border-[#DCE4FA] dark:border-[#343F6A] bg-[#F5F8FF]/80 dark:bg-[#1D2542]/80 p-3 min-h-[240px]"
              >
                <div className="flex items-center justify-between mb-3 px-1">
                  <span className="text-xs font-extrabold">{col.title}</span>
                  <Badge tone="gray">{items.length}</Badge>
                </div>
                <div className="space-y-2.5">
                  {items.map((t) => {
                    const sub = t.subjectId ? subjectMap.get(t.subjectId) : null;
                    return (
                      <div
                        key={t.id}
                        draggable
                        onDragStart={() => setDraggedTaskId(t.id)}
                        className="card-glass rounded-2xl p-3 cursor-grab active:cursor-grabbing space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-extrabold leading-snug">{t.title}</p>
                          <Badge tone={PRIORITY_BADGE[t.priority].tone}>{PRIORITY_BADGE[t.priority].label}</Badge>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-[#6B759E] dark:text-[#9CA8CF]">
                          <span>{sub?.name || 'Umum'}</span>
                          <span>{t.deadline ? getDaysRemainingLabel(t.deadline, todayKey) : 'Fleksibel'}</span>
                        </div>
                        <div className="flex justify-end gap-1">
                          <button type="button" onClick={() => { setEditing(t); setModalOpen(true); }} className="p-1 rounded-lg hover:bg-[#EFF4FF] dark:hover:bg-[#2E3860]"><Edit3 className="h-3.5 w-3.5" /></button>
                          <button type="button" onClick={() => confirmDelete(t)} className="p-1 rounded-lg text-[#B93844] hover:bg-[#FDE6E8]"><Trash2 className="h-3.5 w-3.5" /></button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : view === 'calendar' ? (
        <div className="space-y-4">
          {groupedByDate.map(([dateKey, items]) => (
            <div key={dateKey} className="card-glass rounded-3xl p-4">
              <h3 className="font-display text-sm font-extrabold mb-3">
                {dateKey === 'Tanpa Deadline' ? dateKey : formatIndonesianDate(dateKey, { withWeekday: true })}
              </h3>
              <div className="space-y-2">
                {items.map((t) => (
                  <div key={t.id} className="flex items-center gap-3 rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] px-3 py-2">
                    <input type="checkbox" checked={t.status === 'done'} onChange={() => void toggleTaskComplete(t.id)} className="accent-[#49BA8D]" />
                    <span className={`flex-1 text-xs font-bold ${t.status === 'done' ? 'line-through opacity-60' : ''}`}>{t.title}</span>
                    <Badge tone={PRIORITY_BADGE[t.priority].tone}>{PRIORITY_BADGE[t.priority].label}</Badge>
                    <button type="button" onClick={() => { setEditing(t); setModalOpen(true); }} className="p-1"><Edit3 className="h-3.5 w-3.5" /></button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className={view === 'grid' ? 'grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5' : 'space-y-2.5'}>
          {filtered.map((t) => {
            const sub = t.subjectId ? subjectMap.get(t.subjectId) : null;
            const checked = selectedIds.includes(t.id);
            return (
              <div key={t.id} className="card-glass rounded-3xl p-4 flex flex-col gap-2.5">
                <div className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => setSelectedIds((ids) => (checked ? ids.filter((x) => x !== t.id) : [...ids, t.id]))}
                    aria-label={`Pilih tugas ${t.title}`}
                    className="mt-1 accent-[var(--color-primary)]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className={`text-sm font-extrabold ${t.status === 'done' ? 'line-through opacity-60' : ''}`}>{t.title}</h3>
                      <Badge tone={PRIORITY_BADGE[t.priority].tone}>{PRIORITY_BADGE[t.priority].label}</Badge>
                      <Badge tone={t.status === 'done' ? 'green' : t.status === 'overdue' ? 'red' : 'gray'}>{STATUS_LABEL[t.status]}</Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-[#6B759E] dark:text-[#9CA8CF]">
                      {sub?.name || 'Umum'} • {t.deadline ? `${formatIndonesianDate(t.deadline)} (${getDaysRemainingLabel(t.deadline, todayKey)})` : 'Tanpa deadline'}
                      {t.grade ? ` • Nilai: ${t.grade}` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded-full bg-[#E5ECFC] dark:bg-[#2B3459] overflow-hidden">
                    <div className="h-full rounded-full bg-[#76B5FC]" style={{ width: `${t.progress}%` }} />
                  </div>
                  <span className="text-[11px] font-bold text-[#5A648E] dark:text-[#AAB4DA]">{t.progress}%</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <Button size="sm" variant={t.status === 'done' ? 'secondary' : 'warm'} onClick={() => void toggleTaskComplete(t.id)}>
                    {t.status === 'done' ? 'Buka Lagi' : 'Tandai Selesai'}
                  </Button>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => { setEditing(t); setModalOpen(true); }} title="Edit" className="rounded-xl p-1.5 hover:bg-[#EFF4FF] dark:hover:bg-[#2A3359]"><Edit3 className="h-4 w-4" /></button>
                    <button type="button" onClick={() => void duplicateTask(t.id)} title="Duplikat" className="rounded-xl p-1.5 hover:bg-[#EFF4FF] dark:hover:bg-[#2A3359]"><Copy className="h-4 w-4" /></button>
                    <button type="button" onClick={() => void saveTask({ ...t, archived: !t.archived })} title={showArchived ? 'Pulihkan' : 'Arsipkan'} className="rounded-xl p-1.5 hover:bg-[#EFF4FF] dark:hover:bg-[#2A3359]">
                      {showArchived ? <RotateCcw className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
                    </button>
                    <button type="button" onClick={() => confirmDelete(t)} title="Hapus" className="rounded-xl p-1.5 text-[#B93844] hover:bg-[#FDE6E8]"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <TaskModal open={modalOpen} onClose={() => setModalOpen(false)} editing={editing} />
    </div>
  );
};
