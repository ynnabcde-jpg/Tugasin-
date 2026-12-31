import React, { useState } from 'react';
import { useAppStore } from '../../stores/useAppStore';
export const SubjectsView: React.FC = () => {
  const { subjects, addSubject, deleteSubject } = useAppStore();
  const [name, setName] = useState('');
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addSubject({ name: name.trim(), teacher: '-', room: '-', color: '#7C6EF6', icon: 'BookOpen', description: '', scheduleDay: 'Senin', scheduleTime: '08:00' });
    setName('');
  };
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Mata Pelajaran</h1>
      <form onSubmit={submit} className="soft-card p-4 flex gap-2"><input className="input-field flex-1" placeholder="Nama mapel" value={name} onChange={(e) => setName(e.target.value)} required /><button className="btn-primary">Tambah</button></form>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {subjects.map((s) => (<div key={s.id} className="soft-card p-4 flex justify-between items-center"><span className="font-bold">{s.name}</span><button onClick={() => deleteSubject(s.id)} className="text-xs text-rose-500">Hapus</button></div>))}
      </div>
    </div>
  );
};
