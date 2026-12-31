import React, { useState } from 'react';
import { useAppStore } from '../../stores/useAppStore';
export const ExamsView: React.FC = () => {
  const { exams, subjects, addExam, deleteExam } = useAppStore();
  const [title, setTitle] = useState('');
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (!title.trim()) return; addExam({ title: title.trim(), subjectId: subjects[0]?.id || '', date: new Date().toISOString().slice(0, 10), time: '08:00', topics: [], readiness: 0, notes: '' }); setTitle(''); };
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Persiapan Ujian</h1>
      <form onSubmit={submit} className="soft-card p-4 flex gap-2"><input className="input-field flex-1" placeholder="Nama ujian" value={title} onChange={(e) => setTitle(e.target.value)} required /><button className="btn-primary">Tambah</button></form>
      {exams.map((ex) => (<div key={ex.id} className="soft-card p-4 flex justify-between"><span>{ex.title} ({ex.date})</span><button onClick={() => deleteExam(ex.id)} className="text-xs text-rose-500">Hapus</button></div>))}
    </div>
  );
};
