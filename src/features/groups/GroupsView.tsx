import React, { useState } from 'react';
import { useAppStore } from '../../stores/useAppStore';
export const GroupsView: React.FC = () => {
  const { groups, subjects, addGroup, deleteGroup } = useAppStore();
  const [name, setName] = useState('');
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (!name.trim()) return; addGroup({ name: name.trim(), subjectId: subjects[0]?.id || '', description: '', deadline: new Date().toISOString().slice(0, 10), members: [], notes: '' }); setName(''); };
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Tugas Kelompok</h1>
      <form onSubmit={submit} className="soft-card p-4 flex gap-2"><input className="input-field flex-1" placeholder="Nama kelompok" value={name} onChange={(e) => setName(e.target.value)} required /><button className="btn-primary">Tambah</button></form>
      {groups.map((g) => (<div key={g.id} className="soft-card p-4 flex justify-between"><span>{g.name}</span><button onClick={() => deleteGroup(g.id)} className="text-xs text-rose-500">Hapus</button></div>))}
    </div>
  );
};
