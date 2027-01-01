import React, { useState } from 'react';
import { BookOpen, Edit3, LayoutTemplate, Plus, Trash2 } from 'lucide-react';
import { useDataStore } from '@/stores/useDataStore';
import { useUIStore } from '@/stores/useUIStore';
import type { ScheduleSlot, Subject } from '@/types/models';
import { OPTIONAL_SUBJECT_TEMPLATES, SUBJECT_COLORS, SUBJECT_ICONS } from '@/lib/templates';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { createId } from '@/utils/id';

const DAYS = ['', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

export const SubjectsPage: React.FC = () => {
  const subjects = useDataStore((s) => s.subjects);
  const tasks = useDataStore((s) => s.tasks);
  const saveSubject = useDataStore((s) => s.saveSubject);
  const deleteSubject = useDataStore((s) => s.deleteSubject);
  const applySubjectTemplate = useDataStore((s) => s.applySubjectTemplate);
  const openConfirm = useUIStore((s) => s.openConfirm);
  const pushToast = useUIStore((s) => s.pushToast);

  const [modalOpen, setModalOpen] = useState(false);
  const [tplOpen, setTplOpen] = useState(false);
  const [editing, setEditing] = useState<Subject | null>(null);

  const [name, setName] = useState('');
  const [color, setColor] = useState(SUBJECT_COLORS[0]);
  const [icon, setIcon] = useState(SUBJECT_ICONS[0]);
  const [teacher, setTeacher] = useState('');
  const [classroom, setClassroom] = useState('');
  const [description, setDescription] = useState('');
  const [schedules, setSchedules] = useState<ScheduleSlot[]>([]);
  const [slotDay, setSlotDay] = useState(1);
  const [slotStart, setSlotStart] = useState('07:30');
  const [slotEnd, setSlotEnd] = useState('09:00');
  const [slotRoom, setSlotRoom] = useState('');

  const openEditor = (sub: Subject | null) => {
    setEditing(sub);
    setName(sub?.name || '');
    setColor(sub?.color || SUBJECT_COLORS[0]);
    setIcon(sub?.icon || SUBJECT_ICONS[0]);
    setTeacher(sub?.teacher || '');
    setClassroom(sub?.classroom || '');
    setDescription(sub?.description || '');
    setSchedules(sub?.schedules || []);
    setModalOpen(true);
  };

  const addSlot = () => {
    setSchedules((s) => [...s, { id: createId('sc'), dayOfWeek: slotDay, startTime: slotStart, endTime: slotEnd, room: slotRoom }]);
    setSlotRoom('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const now = new Date().toISOString();
    await saveSubject({
      id: editing?.id || createId('sub'),
      userId: editing?.userId || '',
      name: name.trim(),
      icon,
      color,
      teacher: teacher.trim(),
      classroom: classroom.trim(),
      description: description.trim(),
      schedules,
      createdAt: editing?.createdAt || now,
      updatedAt: now,
    });
    pushToast({ title: editing ? 'Mapel diperbarui' : 'Mapel ditambahkan', variant: 'success' });
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-[#6CC5A7]" /> Mata Pelajaran
          </h1>
          <p className="text-xs sm:text-sm text-[#5A648E] dark:text-[#AAB4DA]">Atur mapel, guru, ruang kelas, dan jadwal mingguanmu.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" icon={<LayoutTemplate className="h-4 w-4" />} onClick={() => setTplOpen(true)}>
            Template Opsional
          </Button>
          <Button icon={<Plus className="h-4 w-4" />} onClick={() => openEditor(null)}>Tambah Mapel</Button>
        </div>
      </div>

      {subjects.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-7 w-7" />}
          title="Belum ada mata pelajaran"
          description="Tambahkan mata pelajaranmu sendiri, atau gunakan template opsional jika ingin mengisi lebih cepat."
          actionLabel="Tambah Mapel"
          onAction={() => openEditor(null)}
          secondaryLabel="Lihat Template Opsional"
          onSecondary={() => setTplOpen(true)}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((sub) => {
            const taskCount = tasks.filter((t) => t.subjectId === sub.id && !t.archived).length;
            return (
              <div key={sub.id} className="card-glass rounded-3xl p-4 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white font-extrabold" style={{ backgroundColor: sub.color }}>
                      {sub.name.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-base font-extrabold">{sub.name}</h3>
                      <p className="truncate text-xs text-[#6B759E] dark:text-[#9CA8CF]">
                        {sub.teacher || 'Guru belum diisi'} {sub.classroom ? `• ${sub.classroom}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button type="button" onClick={() => openEditor(sub)} className="rounded-xl p-1.5 hover:bg-[#EFF4FF] dark:hover:bg-[#2A3359]"><Edit3 className="h-4 w-4" /></button>
                    <button
                      type="button"
                      onClick={() =>
                        openConfirm({
                          title: 'Hapus Mata Pelajaran?',
                          message: `"${sub.name}" akan dihapus. Tugas terkait tidak ikut terhapus.`,
                          confirmLabel: 'Hapus',
                          danger: true,
                          onConfirm: () => deleteSubject(sub.id),
                        })
                      }
                      className="rounded-xl p-1.5 text-[#B93844] hover:bg-[#FDE6E8]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                {sub.schedules.length > 0 && (
                  <div className="space-y-1 text-xs">
                    {sub.schedules.map((sc) => (
                      <div key={sc.id} className="rounded-xl bg-[#F5F8FF] dark:bg-[#232C4E] px-2.5 py-1.5 flex justify-between">
                        <span className="font-bold">{DAYS[sc.dayOfWeek]}</span>
                        <span className="text-[#5A648E] dark:text-[#AAB4DA]">{sc.startTime}–{sc.endTime} {sc.room ? `(${sc.room})` : ''}</span>
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-[11px] font-bold text-[#6B759E] dark:text-[#9CA8CF]">{taskCount} tugas terhubung</p>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Mata Pelajaran' : 'Tambah Mata Pelajaran'}>
        <form onSubmit={handleSave} className="space-y-3.5">
          <Input label="Nama Mata Pelajaran *" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Matematika Wajib" />
          <div className="grid sm:grid-cols-2 gap-3">
            <Input label="Nama Guru" value={teacher} onChange={(e) => setTeacher(e.target.value)} />
            <Input label="Ruang Kelas" value={classroom} onChange={(e) => setClassroom(e.target.value)} />
          </div>
          <div>
            <p className="text-xs font-bold mb-1.5">Warna Label</p>
            <div className="flex flex-wrap gap-2">
              {SUBJECT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`h-7 w-7 rounded-full border-2 transition ${color === c ? 'border-[#182058] scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                  aria-label={`Pilih warna ${c}`}
                />
              ))}
            </div>
          </div>
          <Select label="Ikon Mapel" value={icon} onChange={(e) => setIcon(e.target.value)}>
            {SUBJECT_ICONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
          </Select>
          <Textarea label="Deskripsi" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />

          <div className="rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] p-3 space-y-2">
            <p className="text-xs font-extrabold">Jadwal Kelas Mingguan</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <select value={slotDay} onChange={(e) => setSlotDay(Number(e.target.value))} className="rounded-xl border border-[#D4DDF8] dark:border-[#3A4674] bg-white dark:bg-[#1A203A] px-2 py-1.5 text-xs font-bold">
                {[1,2,3,4,5,6,7].map((d) => <option key={d} value={d}>{DAYS[d]}</option>)}
              </select>
              <input type="time" value={slotStart} onChange={(e) => setSlotStart(e.target.value)} className="rounded-xl border border-[#D4DDF8] dark:border-[#3A4674] bg-white dark:bg-[#1A203A] px-2 py-1.5 text-xs" />
              <input type="time" value={slotEnd} onChange={(e) => setSlotEnd(e.target.value)} className="rounded-xl border border-[#D4DDF8] dark:border-[#3A4674] bg-white dark:bg-[#1A203A] px-2 py-1.5 text-xs" />
              <Button type="button" variant="secondary" size="sm" onClick={addSlot}>+ Slot</Button>
            </div>
            {schedules.map((sc) => (
              <div key={sc.id} className="flex items-center justify-between text-xs bg-white dark:bg-[#1A203A] rounded-xl px-2.5 py-1.5">
                <span>{DAYS[sc.dayOfWeek]} • {sc.startTime}–{sc.endTime}</span>
                <button type="button" onClick={() => setSchedules((list) => list.filter((x) => x.id !== sc.id))} className="text-[#B93844]"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Batal</Button>
            <Button type="submit">Simpan Mapel</Button>
          </div>
        </form>
      </Modal>

      <Modal open={tplOpen} onClose={() => setTplOpen(false)} title="Template Mapel Opsional" subtitle="Pilih hanya jika ingin menambahkan daftar mapel cepat. Tidak dimuat otomatis.">
        <div className="space-y-3">
          {OPTIONAL_SUBJECT_TEMPLATES.map((tpl) => (
            <div key={tpl.id} className="rounded-2xl border border-[#DCE4FA] dark:border-[#343F6A] p-3.5">
              <h4 className="font-display text-sm font-extrabold">{tpl.label}</h4>
              <p className="text-xs text-[#6B759E] dark:text-[#9CA8CF] mt-0.5">{tpl.description}</p>
              <div className="flex flex-wrap gap-1.5 my-2.5">
                {tpl.items.map((it) => (
                  <span key={it.name} className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-[#182058]" style={{ backgroundColor: `${it.color}88` }}>
                    {it.name}
                  </span>
                ))}
              </div>
              <Button size="sm" onClick={async () => { await applySubjectTemplate(tpl.items); pushToast({ title: 'Template diterapkan', description: `${tpl.label} ditambahkan.`, variant: 'success' }); setTplOpen(false); }}>
                Gunakan Template Ini
              </Button>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};
