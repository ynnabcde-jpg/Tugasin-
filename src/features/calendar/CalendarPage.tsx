import React, { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { useDataStore } from '@/stores/useDataStore';
import { useUIStore } from '@/stores/useUIStore';
import type { CalendarEvent, CalendarEventType, ReminderPreset } from '@/types/models';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { formatIndonesianDate, formatMonthYear, getMonthGridKeys, toDateKey } from '@/utils/date';
import { createId } from '@/utils/id';

const TYPE_META: Record<CalendarEventType, { label: string; color: string }> = {
  task_deadline: { label: 'Deadline Tugas', color: '#E8AE5A' },
  class: { label: 'Jadwal Kelas', color: '#76B5FC' },
  exam: { label: 'Ujian', color: '#E57A80' },
  presentation: { label: 'Presentasi', color: '#9DB3F2' },
  school_event: { label: 'Acara Sekolah', color: '#6CC5A7' },
  holiday: { label: 'Libur', color: '#F2A98E' },
  personal: { label: 'Pribadi', color: '#CDCFF6' },
};

export const CalendarPage: React.FC = () => {
  const events = useDataStore((s) => s.calendarEvents);
  const tasks = useDataStore((s) => s.tasks);
  const subjects = useDataStore((s) => s.subjects);
  const saveEvent = useDataStore((s) => s.saveEvent);
  const deleteEvent = useDataStore((s) => s.deleteEvent);
  const settings = useDataStore((s) => s.settings);
  const setRoute = useUIStore((s) => s.setRoute);
  const pushToast = useUIStore((s) => s.pushToast);

  const todayKey = toDateKey(new Date(), settings.timezone);
  const [ty, tm] = todayKey.split('-').map(Number);
  const [viewYear, setViewYear] = useState(ty);
  const [viewMonth0, setViewMonth0] = useState(tm - 1);
  const [viewMode, setViewMode] = useState<'month' | 'agenda'>('month');
  const [selectedKey, setSelectedKey] = useState(todayKey);
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayKey);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [type, setType] = useState<CalendarEventType>('personal');
  const [subjectId, setSubjectId] = useState('');
  const [reminder, setReminder] = useState<ReminderPreset>('30m');
  const [description, setDescription] = useState('');

  const grid = useMemo(() => getMonthGridKeys(viewYear, viewMonth0), [viewYear, viewMonth0]);

  const combinedByDate = useMemo(() => {
    const map = new Map<string, { id: string; title: string; color: string; kind: 'event' | 'task'; time?: string | null; rawEvent?: CalendarEvent }[]>();
    events.forEach((ev) => {
      const list = map.get(ev.date) || [];
      list.push({ id: ev.id, title: ev.title, color: ev.color || TYPE_META[ev.type].color, kind: 'event', time: ev.startTime, rawEvent: ev });
      map.set(ev.date, list);
    });
    tasks.filter((t) => t.deadline && !t.archived).forEach((t) => {
      const list = map.get(t.deadline!) || [];
      list.push({ id: t.id, title: `[Tugas] ${t.title}`, color: '#E8AE5A', kind: 'task', time: t.dueTime });
      map.set(t.deadline!, list);
    });
    return map;
  }, [events, tasks]);

  const selectedItems = combinedByDate.get(selectedKey) || [];

  const shiftMonth = (delta: number) => {
    const dt = new Date(Date.UTC(viewYear, viewMonth0 + delta, 1));
    setViewYear(dt.getUTCFullYear());
    setViewMonth0(dt.getUTCMonth());
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const now = new Date().toISOString();
    await saveEvent({
      id: createId('ev'),
      userId: '',
      title: title.trim(),
      description: description.trim(),
      type,
      date,
      startTime: startTime || null,
      endTime: endTime || null,
      subjectId: subjectId || null,
      taskId: null,
      color: TYPE_META[type].color,
      reminder,
      customReminderMinutes: null,
      createdAt: now,
      updatedAt: now,
    });
    setModalOpen(false);
    setTitle('');
    setDescription('');
    pushToast({ title: 'Agenda disimpan', variant: 'success' });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold flex items-center gap-2">
            <CalendarDays className="h-6 w-6 text-[#9DB3F2]" /> Kalender Akademik
          </h1>
          <p className="text-xs sm:text-sm text-[#5A648E] dark:text-[#AAB4DA]">Gabungan deadline tugas, ujian, presentasi, dan acara sekolah.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-2xl bg-[#EEF2FF] dark:bg-[#273054] p-1">
            <button type="button" onClick={() => setViewMode('month')} className={`rounded-xl px-3 py-1.5 text-xs font-bold ${viewMode === 'month' ? 'bg-white dark:bg-[#1A203A] shadow-sm' : ''}`}>Bulan</button>
            <button type="button" onClick={() => setViewMode('agenda')} className={`rounded-xl px-3 py-1.5 text-xs font-bold ${viewMode === 'agenda' ? 'bg-white dark:bg-[#1A203A] shadow-sm' : ''}`}>Agenda</button>
          </div>
          <Button icon={<Plus className="h-4 w-4" />} onClick={() => { setDate(selectedKey); setModalOpen(true); }}>Tambah Agenda</Button>
        </div>
      </div>

      {viewMode === 'month' ? (
        <div className="grid lg:grid-cols-3 gap-5">
          <div className="card-glass rounded-3xl p-4 sm:p-5 lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-extrabold">{formatMonthYear(viewYear, viewMonth0)}</h2>
              <div className="flex gap-1">
                <button type="button" onClick={() => shiftMonth(-1)} className="rounded-xl p-1.5 hover:bg-[#EFF4FF] dark:hover:bg-[#2A3359]"><ChevronLeft className="h-4 w-4" /></button>
                <button type="button" onClick={() => shiftMonth(1)} className="rounded-xl p-1.5 hover:bg-[#EFF4FF] dark:hover:bg-[#2A3359]"><ChevronRight className="h-4 w-4" /></button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-extrabold text-[#7A84AD] mb-2">
              {['SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB', 'MIN'].map((d) => <div key={d}>{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {grid.map((cell) => {
                const items = combinedByDate.get(cell.dateKey) || [];
                const active = cell.dateKey === selectedKey;
                const isToday = cell.dateKey === todayKey;
                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    onClick={() => setSelectedKey(cell.dateKey)}
                    className={`min-h-[58px] rounded-2xl border p-1.5 flex flex-col items-start transition ${
                      active ? 'border-[var(--color-primary)] bg-[#EBF4FF] dark:bg-[#233963]' : 'border-[#E6ECFC] dark:border-[#303B66] hover:bg-[#F5F8FF] dark:hover:bg-[#242D50]'
                    } ${cell.inMonth ? '' : 'opacity-40'}`}
                  >
                    <span className={`text-[11px] font-extrabold ${isToday ? 'text-[#2D72D2] dark:text-[#A2D6FD]' : ''}`}>
                      {Number(cell.dateKey.split('-')[2])}
                    </span>
                    <div className="mt-1 flex flex-wrap gap-0.5">
                      {items.slice(0, 3).map((it) => (
                        <span key={`${it.kind}-${it.id}`} className="h-2 w-2 rounded-full" style={{ backgroundColor: it.color }} />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="card-glass rounded-3xl p-4 sm:p-5 space-y-3">
            <h3 className="font-display text-base font-extrabold">{formatIndonesianDate(selectedKey, { withWeekday: true })}</h3>
            {selectedItems.length === 0 ? (
              <p className="text-xs text-[#6B759E] dark:text-[#9CA8CF]">Belum ada agenda pada tanggal ini.</p>
            ) : (
              <div className="space-y-2">
                {selectedItems.map((it) => (
                  <div key={`${it.kind}-${it.id}`} className="flex items-start gap-2.5 rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] p-3 text-xs">
                    <span className="mt-0.5 h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: it.color }} />
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => { if (it.kind === 'task') setRoute('tasks', it.id); }}
                        className="font-extrabold text-left hover:underline"
                      >
                        {it.title}
                      </button>
                      {it.time && <p className="text-[11px] text-[#6B759E] dark:text-[#9CA8CF]">{it.time}</p>}
                    </div>
                    {it.kind === 'event' && (
                      <button type="button" onClick={() => void deleteEvent(it.id)} className="text-[#B93844]"><Trash2 className="h-3.5 w-3.5" /></button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="card-glass rounded-3xl p-5 space-y-2.5">
          {Array.from(combinedByDate.entries()).sort((a, b) => a[0].localeCompare(b[0])).length === 0 ? (
            <p className="text-xs text-[#6B759E] dark:text-[#9CA8CF]">Belum ada agenda tersimpan.</p>
          ) : (
            Array.from(combinedByDate.entries()).sort((a, b) => a[0].localeCompare(b[0])).map(([dk, items]) => (
              <div key={dk} className="border-b border-[#E6ECFC] dark:border-[#303B66] pb-2.5 last:border-none">
                <p className="text-xs font-extrabold mb-1.5">{formatIndonesianDate(dk, { withWeekday: true })}</p>
                <div className="space-y-1.5">
                  {items.map((it) => (
                    <div key={`${it.kind}-${it.id}`} className="flex items-center gap-2 text-xs">
                      <Badge tone={it.kind === 'task' ? 'yellow' : 'blue'}>{it.kind === 'task' ? 'Tugas' : 'Agenda'}</Badge>
                      <span className="font-bold flex-1">{it.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Tambah Agenda Kalender">
        <form onSubmit={handleSave} className="space-y-3">
          <Input label="Judul Agenda *" required value={title} onChange={(e) => setTitle(e.target.value)} />
          <div className="grid sm:grid-cols-3 gap-3">
            <Input label="Tanggal" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            <Input label="Mulai" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            <Input label="Selesai" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <Select label="Jenis" value={type} onChange={(e) => setType(e.target.value as CalendarEventType)}>
              {Object.entries(TYPE_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </Select>
            <Select label="Pengingat" value={reminder} onChange={(e) => setReminder(e.target.value as ReminderPreset)}>
              <option value="none">Tanpa pengingat</option>
              <option value="5m">5 menit sebelumnya</option>
              <option value="15m">15 menit sebelumnya</option>
              <option value="30m">30 menit sebelumnya</option>
              <option value="1h">1 jam sebelumnya</option>
              <option value="1d">1 hari sebelumnya</option>
            </Select>
          </div>
          <Select label="Mata Pelajaran (opsional)" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            <option value="">Umum</option>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
          <Textarea label="Catatan" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Batal</Button>
            <Button type="submit">Simpan Agenda</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
