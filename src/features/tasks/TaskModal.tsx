import React, { useEffect, useState } from 'react';
import { Link2, Paperclip, Plus, Trash2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { useDataStore } from '@/stores/useDataStore';
import { useUIStore } from '@/stores/useUIStore';
import type { SubmissionStatus, Task, TaskPriority, TaskStatus, TaskType } from '@/types/models';
import { createId } from '@/utils/id';
import { toDateKey } from '@/utils/date';
import { sanitizeUrl } from '@/utils/validation';
import { validateAttachmentFile, formatBytes } from '@/utils/file';

interface Props {
  open: boolean;
  onClose: () => void;
  editing: Task | null;
}

export const TaskModal: React.FC<Props> = ({ open, onClose, editing }) => {
  const subjects = useDataStore((s) => s.subjects);
  const attachments = useDataStore((s) => s.attachments);
  const saveTask = useDataStore((s) => s.saveTask);
  const uploadAttachment = useDataStore((s) => s.uploadAttachment);
  const pushToast = useUIStore((s) => s.pushToast);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [teacher, setTeacher] = useState('');
  const [deadline, setDeadline] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('normal');
  const [status, setStatus] = useState<TaskStatus>('not_started');
  const [type, setType] = useState<TaskType>('pr');
  const [submissionStatus, setSubmissionStatus] = useState<SubmissionStatus>('not_started');
  const [grade, setGrade] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState(30);
  const [progress, setProgress] = useState(0);
  const [notes, setNotes] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');
  const [subtasks, setSubtasks] = useState<Task['subtasks']>([]);
  const [newSubtask, setNewSubtask] = useState('');
  const [links, setLinks] = useState<Task['links']>([]);
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [attachmentIds, setAttachmentIds] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setTitle(editing.title);
      setDescription(editing.description);
      setSubjectId(editing.subjectId || '');
      setTeacher(editing.teacher);
      setDeadline(editing.deadline || '');
      setDueTime(editing.dueTime || '');
      setPriority(editing.priority);
      setStatus(editing.status === 'overdue' ? 'in_progress' : editing.status);
      setType(editing.type);
      setSubmissionStatus(editing.submissionStatus);
      setGrade(editing.grade);
      setEstimatedMinutes(editing.estimatedMinutes);
      setProgress(editing.progress);
      setNotes(editing.notes);
      setTagsRaw(editing.tags.join(', '));
      setSubtasks(editing.subtasks);
      setLinks(editing.links);
      setAttachmentIds(editing.attachmentIds);
    } else {
      setTitle('');
      setDescription('');
      setSubjectId('');
      setTeacher('');
      setDeadline('');
      setDueTime('');
      setPriority('normal');
      setStatus('not_started');
      setType('pr');
      setSubmissionStatus('not_started');
      setGrade('');
      setEstimatedMinutes(30);
      setProgress(0);
      setNotes('');
      setTagsRaw('');
      setSubtasks([]);
      setLinks([]);
      setAttachmentIds([]);
    }
    setNewSubtask('');
    setNewLinkLabel('');
    setNewLinkUrl('');
  }, [open, editing]);

  const handleAddSubtask = () => {
    if (!newSubtask.trim()) return;
    setSubtasks((s) => [...s, { id: createId('st'), title: newSubtask.trim(), completed: false, createdAt: new Date().toISOString() }]);
    setNewSubtask('');
  };

  const handleAddLink = () => {
    const safe = sanitizeUrl(newLinkUrl);
    if (!safe) {
      pushToast({ title: 'URL belum valid', description: 'Masukkan link yang dimulai dengan https:// atau domain valid.', variant: 'warning' });
      return;
    }
    setLinks((l) => [...l, { id: createId('lnk'), label: newLinkLabel.trim() || safe, url: safe }]);
    setNewLinkLabel('');
    setNewLinkUrl('');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateAttachmentFile(file);
    if (!check.valid) {
      pushToast({ title: 'File belum didukung', description: check.error, variant: 'error' });
      return;
    }
    const meta = await uploadAttachment(file, 'task', editing?.id ?? null);
    setAttachmentIds((ids) => [...ids, meta.id]);
    pushToast({ title: 'Lampiran ditambahkan', description: `${meta.name} (${formatBytes(meta.size)})`, variant: 'success' });
    e.target.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const now = new Date().toISOString();
    const doneSub = subtasks.filter((s) => s.completed).length;
    const autoProgress = subtasks.length > 0 ? Math.round((doneSub / subtasks.length) * 100) : progress;
    const task: Task = {
      id: editing?.id || createId('task'),
      userId: editing?.userId || '',
      title: title.trim(),
      description: description.trim(),
      subjectId: subjectId || null,
      teacher: teacher.trim(),
      createdDate: editing?.createdDate || toDateKey(),
      deadline: deadline || null,
      dueTime: dueTime || null,
      priority,
      status,
      type,
      attachmentIds,
      notes,
      estimatedMinutes: Math.max(5, Number(estimatedMinutes) || 30),
      progress: status === 'done' ? 100 : autoProgress,
      subtasks,
      tags: tagsRaw.split(',').map((t) => t.trim()).filter(Boolean),
      links,
      archived: editing?.archived ?? false,
      submissionStatus,
      submittedAt: status === 'done' ? editing?.submittedAt || now : editing?.submittedAt || null,
      grade: grade.trim(),
      createdAt: editing?.createdAt || now,
      updatedAt: now,
    };
    await saveTask(task);
    pushToast({ title: editing ? 'Tugas diperbarui' : 'Tugas baru disimpan', description: task.title, variant: 'success' });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Edit Tugas' : 'Tambah Tugas Baru'} maxWidthClass="max-w-2xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Judul Tugas *" required placeholder="Contoh: Rangkuman Bab 4 Fotosintesis" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Textarea label="Deskripsi" rows={2} placeholder="Instruksi guru atau detail tugas..." value={description} onChange={(e) => setDescription(e.target.value)} />

        <div className="grid sm:grid-cols-2 gap-3">
          <Select label="Mata Pelajaran" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            <option value="">Umum / Tanpa Mapel</option>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
          <Input label="Guru / Pengajar" placeholder="Nama guru (opsional)" value={teacher} onChange={(e) => setTeacher(e.target.value)} />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Input label="Deadline" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          <Input label="Jam" type="time" value={dueTime} onChange={(e) => setDueTime(e.target.value)} />
          <Select label="Prioritas" value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
            <option value="low">Rendah</option>
            <option value="normal">Normal</option>
            <option value="high">Tinggi</option>
            <option value="urgent">Mendesak</option>
          </Select>
          <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}>
            <option value="not_started">Belum Mulai</option>
            <option value="in_progress">Dikerjakan</option>
            <option value="waiting">Menunggu</option>
            <option value="done">Selesai</option>
          </Select>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Select label="Jenis Tugas" value={type} onChange={(e) => setType(e.target.value as TaskType)}>
            <option value="pr">PR</option>
            <option value="project">Proyek</option>
            <option value="presentation">Presentasi</option>
            <option value="paper">Makalah</option>
            <option value="practicum">Praktikum</option>
            <option value="exam">Ujian</option>
            <option value="quiz">Kuis</option>
            <option value="group">Kelompok</option>
            <option value="individual">Individu</option>
            <option value="other">Lainnya</option>
          </Select>
          <Select label="Pengumpulan" value={submissionStatus} onChange={(e) => setSubmissionStatus(e.target.value as SubmissionStatus)}>
            <option value="not_started">Belum Mulai</option>
            <option value="in_progress">Sedang Dikerjakan</option>
            <option value="ready">Siap Dikumpulkan</option>
            <option value="submitted">Sudah Dikumpulkan</option>
            <option value="revision">Revisi</option>
            <option value="graded">Sudah Dinilai</option>
          </Select>
          <Input label="Estimasi (mnt)" type="number" min={5} value={estimatedMinutes} onChange={(e) => setEstimatedMinutes(Number(e.target.value))} />
          <Input label="Nilai" placeholder="Misal: 92" value={grade} onChange={(e) => setGrade(e.target.value)} />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#3B4470] dark:text-[#C5CEEC] mb-1">Progres Manual ({progress}%)</label>
          <input type="range" min={0} max={100} value={progress} onChange={(e) => setProgress(Number(e.target.value))} className="w-full accent-[var(--color-primary)]" />
        </div>

        {/* Subtasks */}
        <div className="rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] p-3.5 space-y-2">
          <p className="text-xs font-extrabold">Checklist / Subtask</p>
          <div className="flex gap-2">
            <Input placeholder="Tambah langkah kecil..." value={newSubtask} onChange={(e) => setNewSubtask(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddSubtask(); } }} />
            <Button type="button" variant="secondary" icon={<Plus className="h-4 w-4" />} onClick={handleAddSubtask}>Tambah</Button>
          </div>
          {subtasks.map((st) => (
            <div key={st.id} className="flex items-center gap-2 text-xs">
              <input type="checkbox" checked={st.completed} onChange={() => setSubtasks((list) => list.map((x) => (x.id === st.id ? { ...x, completed: !x.completed } : x)))} className="accent-[#49BA8D]" />
              <span className={`flex-1 ${st.completed ? 'line-through opacity-60' : ''}`}>{st.title}</span>
              <button type="button" onClick={() => setSubtasks((list) => list.filter((x) => x.id !== st.id))} className="text-[#B93844]"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          ))}
        </div>

        {/* Links */}
        <div className="rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] p-3.5 space-y-2">
          <p className="text-xs font-extrabold flex items-center gap-1.5"><Link2 className="h-3.5 w-3.5" /> Tautan Referensi</p>
          <div className="grid sm:grid-cols-3 gap-2">
            <Input placeholder="Label (opsional)" value={newLinkLabel} onChange={(e) => setNewLinkLabel(e.target.value)} />
            <Input placeholder="https://..." value={newLinkUrl} onChange={(e) => setNewLinkUrl(e.target.value)} />
            <Button type="button" variant="secondary" onClick={handleAddLink}>Tambah Link</Button>
          </div>
          {links.map((lk) => (
            <div key={lk.id} className="flex items-center justify-between text-xs">
              <a href={lk.url} target="_blank" rel="noopener noreferrer" className="text-[#3478D4] dark:text-[#A2D6FD] underline truncate">{lk.label}</a>
              <button type="button" onClick={() => setLinks((list) => list.filter((x) => x.id !== lk.id))} className="text-[#B93844]"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          ))}
        </div>

        {/* Attachments */}
        <div className="rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-extrabold flex items-center gap-1.5"><Paperclip className="h-3.5 w-3.5" /> Lampiran File</p>
            <label className="cursor-pointer rounded-xl bg-white dark:bg-[#1B223D] border border-[#D4DDF8] dark:border-[#3A4674] px-3 py-1 text-xs font-bold hover:bg-[#EFF4FF]">
              + Unggah
              <input type="file" className="hidden" onChange={(e) => void handleFileChange(e)} />
            </label>
          </div>
          {attachmentIds.length > 0 && (
            <div className="space-y-1">
              {attachmentIds.map((aid) => {
                const att = attachments.find((a) => a.id === aid);
                return (
                  <div key={aid} className="flex items-center justify-between text-xs">
                    <span className="truncate">{att?.name || aid}</span>
                    <button type="button" onClick={() => setAttachmentIds((ids) => ids.filter((x) => x !== aid))} className="text-[#B93844]"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <Input label="Tag (pisahkan dengan koma)" placeholder="uts, kelompok, penting" value={tagsRaw} onChange={(e) => setTagsRaw(e.target.value)} />
        <Textarea label="Catatan Tambahan" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Batal</Button>
          <Button type="submit">{editing ? 'Simpan Perubahan' : 'Simpan Tugas'}</Button>
        </div>
      </form>
    </Modal>
  );
};
