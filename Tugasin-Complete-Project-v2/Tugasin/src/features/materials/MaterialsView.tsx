import React, { useState } from 'react';
import { useAppStore } from '../../stores/useAppStore';
export const MaterialsView: React.FC = () => {
  const { materials, subjects, addMaterial, deleteMaterial } = useAppStore();
  const [title, setTitle] = useState('');
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (!title.trim()) return; addMaterial({ title: title.trim(), topic: 'Umum', subjectId: subjects[0]?.id || '', category: 'Materi', content: '', tags: [] }); setTitle(''); };
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Materi Pembelajaran</h1>
      <form onSubmit={submit} className="soft-card p-4 flex gap-2"><input className="input-field flex-1" placeholder="Judul materi" value={title} onChange={(e) => setTitle(e.target.value)} required /><button className="btn-primary">Tambah</button></form>
      {materials.map((m) => (<div key={m.id} className="soft-card p-4 flex justify-between"><span>{m.title}</span><button onClick={() => deleteMaterial(m.id)} className="text-xs text-rose-500">Hapus</button></div>))}
    </div>
  );
};
