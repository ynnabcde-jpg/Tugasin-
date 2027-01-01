import React, { useState } from 'react';
import { GraduationCap, Plus, Trash2 } from 'lucide-react';
import { useDataStore } from '@/stores/useDataStore';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { createId } from '@/utils/id';
import { formatIndonesianDate, getDaysRemainingLabel, toDateKey } from '@/utils/date';

export const ExamPrepPage: React.FC = () => {
  const exams = useDataStore((s) => s.exams);
  const subjects = useDataStore((s) => s.subjects);
  const saveExam = useDataStore((s) => s.saveExam);
  const deleteExam = useDataStore((s) => s.deleteExam);
  const settings = useDataStore((s) => s.settings);
  const todayKey = toDateKey(new Date(), settings.timezone);

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [date, setDate] = useState(todayKey);
  const [time, setTime] = useState('08:00');
  const [room, setRoom] = useState('');
  const [topicsRaw, setTopicsRaw] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const now = new Date().toISOString();
    await saveExam({
      id: createId('exam'),
      userId: '',
      title: title.trim(),
      subjectId: subjectId || null,
      date,
      time: time || null,
      room: room.trim(),
      materialIds: [],
      studyGoalMinutes: 120,
      checklist: topicsRaw.split(',').map((t) => t.trim()).filter(Boolean).map((text) => ({ id: createId('ec'), text, done: false })),
      notes: '',
      createdAt: now,
      updatedAt: now,
    });
    setTitle(''); setTopicsRaw(''); setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-[#6CC5A7]" /> Persiapan Ujian
          </h1>
          <p className="text-xs sm:text-sm text-[#5A648E] dark:text-[#AAB4DA]">Hitung mundur ujian dan pantau kesiapan belajarmu.</p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={() => setModalOpen(true)}>Tambah Ujian</Button>
      </div>

      {exams.length === 0 ? (
        <EmptyState
          icon={<GraduationCap className="h-7 w-7" />}
          title="Belum ada jadwal ujian"
          description="Catat UTS, UAS, atau ulangan harian beserta daftar bab yang perlu dikuasai."
          actionLabel="Tambah Jadwal Ujian"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {exams.map((ex) => {
            const sub = subjects.find((s) => s.id === ex.subjectId);
            const done = ex.checklist.filter((c) => c.done).length;
            const pct = ex.checklist.length > 0 ? Math.round((done / ex.checklist.length) * 100) : 0;
            return (
              <div key={ex.id} className="card-glass rounded-3xl p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-base font-extrabold">{ex.title}</h3>
                      <Badge tone="yellow">{getDaysRemainingLabel(ex.date, todayKey)}</Badge>
                    </div>
                    <p className="text-xs text-[#6B759E] dark:text-[#9CA8CF]">
                      {sub?.name || 'Umum'} • {formatIndonesianDate(ex.date)} {ex.time ? `pukul ${ex.time}` : ''} {ex.room ? `• ${ex.room}` : ''}
                    </p>
                  </div>
                  <button type="button" onClick={() => void deleteExam(ex.id)} className="text-[#B93844]"><Trash2 className="h-4 w-4" /></button>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] font-bold mb-1">
                    <span>Kesiapan Materi</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#E5ECFC] dark:bg-[#2B3459] overflow-hidden">
                    <div className="h-full rounded-full bg-[#54C295]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  {ex.checklist.map((c) => (
                    <label key={c.id} className="flex items-center gap-2 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={c.done}
                        onChange={() => void saveExam({ ...ex, checklist: ex.checklist.map((x) => (x.id === c.id ? { ...x, done: !x.done } : x)) })}
                        className="accent-[#49BA8D]"
                      />
                      <span className={c.done ? 'line-through opacity-60' : ''}>{c.text}</span>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Tambah Jadwal Ujian">
        <form onSubmit={handleSave} className="space-y-3">
          <Input label="Nama Ujian *" required placeholder="Contoh: PTS Fisika" value={title} onChange={(e) => setTitle(e.target.value)} />
          <div className="grid sm:grid-cols-2 gap-3">
            <Select label="Mata Pelajaran" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
              <option value="">Umum</option>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
            <Input label="Ruang" value={room} onChange={(e) => setRoom(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Tanggal" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            <Input label="Jam" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
          <Input label="Daftar Topik Belajar (pisah koma)" placeholder="Hukum Newton, Usaha & Energi, Momentum" value={topicsRaw} onChange={(e) => setTopicsRaw(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Batal</Button>
            <Button type="submit">Simpan</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
