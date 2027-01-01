import React, { useState } from 'react';
import { Plus, Trash2, Users } from 'lucide-react';
import { useDataStore } from '@/stores/useDataStore';
import { useUIStore } from '@/stores/useUIStore';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { createId } from '@/utils/id';

export const GroupProjectsPage: React.FC = () => {
  const projects = useDataStore((s) => s.groupProjects);
  const subjects = useDataStore((s) => s.subjects);
  const saveGroupProject = useDataStore((s) => s.saveGroupProject);
  const deleteGroupProject = useDataStore((s) => s.deleteGroupProject);
  const pushToast = useUIStore((s) => s.pushToast);

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [deadline, setDeadline] = useState('');
  const [membersRaw, setMembersRaw] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState<Record<string, string>>({});

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const now = new Date().toISOString();
    const members = membersRaw.split(',').map((m) => m.trim()).filter(Boolean).map((m) => ({
      id: createId('mem'), name: m, role: 'Anggota', progress: 0,
    }));
    await saveGroupProject({
      id: createId('grp'),
      userId: '',
      name: name.trim(),
      subjectId: subjectId || null,
      description: '',
      deadline: deadline || null,
      members,
      tasks: [],
      notes: '',
      createdAt: now,
      updatedAt: now,
    });
    setName(''); setDeadline(''); setMembersRaw(''); setModalOpen(false);
    pushToast({ title: 'Proyek kelompok dibuat', variant: 'success' });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold flex items-center gap-2">
            <Users className="h-6 w-6 text-[#76B5FC]" /> Tugas Kelompok
          </h1>
          <p className="text-xs sm:text-sm text-[#5A648E] dark:text-[#AAB4DA]">
            Catat anggota dan pembagian tugas kelompok. Catatan: kolaborasi multi-pengguna realtime memerlukan konfigurasi backend Supabase.
          </p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={() => setModalOpen(true)}>Buat Proyek</Button>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={<Users className="h-7 w-7" />}
          title="Belum ada proyek kelompok"
          description="Catat siapa mengerjakan bagian apa supaya kerja kelompok jadi rapi dan tidak ada yang terlewat."
          actionLabel="Buat Proyek Pertama"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {projects.map((p) => {
            const done = p.tasks.filter((t) => t.done).length;
            const pct = p.tasks.length > 0 ? Math.round((done / p.tasks.length) * 100) : 0;
            return (
              <div key={p.id} className="card-glass rounded-3xl p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-display text-base font-extrabold">{p.name}</h3>
                    <p className="text-xs text-[#6B759E] dark:text-[#9CA8CF]">{p.deadline ? `Deadline: ${p.deadline}` : 'Tanpa deadline'}</p>
                  </div>
                  <button type="button" onClick={() => void deleteGroupProject(p.id)} className="text-[#B93844]"><Trash2 className="h-4 w-4" /></button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {p.members.map((m) => <Badge key={m.id} tone="blue">{m.name}</Badge>)}
                </div>
                <div className="h-2 rounded-full bg-[#E5ECFC] dark:bg-[#2B3459] overflow-hidden">
                  <div className="h-full rounded-full bg-[#54C295]" style={{ width: `${pct}%` }} />
                </div>
                <div className="space-y-1.5">
                  {p.tasks.map((t) => (
                    <div key={t.id} className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={t.done}
                        onChange={() => void saveGroupProject({ ...p, tasks: p.tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)) })}
                        className="accent-[#49BA8D]"
                      />
                      <span className={`flex-1 ${t.done ? 'line-through opacity-60' : ''}`}>{t.title}</span>
                    </div>
                  ))}
                  <div className="flex gap-2 pt-1">
                    <Input
                      placeholder="Tambah pembagian tugas..."
                      value={newTaskTitle[p.id] || ''}
                      onChange={(e) => setNewTaskTitle((m) => ({ ...m, [p.id]: e.target.value }))}
                    />
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        const val = (newTaskTitle[p.id] || '').trim();
                        if (!val) return;
                        void saveGroupProject({ ...p, tasks: [...p.tasks, { id: createId('gt'), title: val, assigneeId: null, deadline: null, done: false }] });
                        setNewTaskTitle((m) => ({ ...m, [p.id]: '' }));
                      }}
                    >
                      +
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Buat Proyek Kelompok">
        <form onSubmit={handleCreate} className="space-y-3">
          <Input label="Nama Proyek *" required value={name} onChange={(e) => setName(e.target.value)} />
          <div className="grid sm:grid-cols-2 gap-3">
            <Select label="Mata Pelajaran" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
              <option value="">Umum</option>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
            <Input label="Deadline" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          </div>
          <Input label="Anggota (pisah koma)" placeholder="Raka, Dinda, Ardi" value={membersRaw} onChange={(e) => setMembersRaw(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Batal</Button>
            <Button type="submit">Simpan</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
