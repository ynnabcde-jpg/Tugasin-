import React, { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { useAppStore } from '@/store/useAppStore';
import type { TaskPriority } from '@/types';

interface TaskModalProps {
  open: boolean;
  onClose: () => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({ open, onClose }) => {
  const { subjects, addTask } = useAppStore();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || '');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [estMin, setEstMin] = useState(30);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await addTask({
      title,
      description,
      subject_id: subjectId || null,
      priority,
      due_date: dueDate ? new Date(`${dueDate}T20:00:00`).toISOString() : null,
      estimated_minutes: estMin,
    });
    setTitle('');
    setDescription('');
    setDueDate('');
    onClose();
  };

  return (
    <Modal open={open} title="Tambah Tugas Baru" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-extrabold text-pastel-ink-soft mb-1">Judul Tugas</label>
          <input
            className="kawaii-input"
            required
            placeholder="Contoh: Rangkuman Bab 3 Pemasaran"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs font-extrabold text-pastel-ink-soft mb-1">Catatan / Deskripsi</label>
          <textarea
            className="kawaii-input min-h-[80px]"
            placeholder="Detail soal atau halaman buku..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-extrabold text-pastel-ink-soft mb-1">Mata Pelajaran</label>
            <select className="kawaii-input" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
              <option value="">Umum</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-extrabold text-pastel-ink-soft mb-1">Prioritas</label>
            <select className="kawaii-input" value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
              <option value="low">Santai (+20 XP)</option>
              <option value="medium">Sedang (+35 XP)</option>
              <option value="high">Tinggi (+55 XP)</option>
              <option value="urgent">Mendesak (+80 XP)</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-extrabold text-pastel-ink-soft mb-1">Tenggat</label>
            <input type="date" className="kawaii-input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-extrabold text-pastel-ink-soft mb-1">Estimasi (menit)</label>
            <input type="number" min={5} max={240} className="kawaii-input" value={estMin} onChange={(e) => setEstMin(Number(e.target.value))} />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Batal</Button>
          <Button type="submit" variant="sky">Simpan Tugas</Button>
        </div>
      </form>
    </Modal>
  );
};
