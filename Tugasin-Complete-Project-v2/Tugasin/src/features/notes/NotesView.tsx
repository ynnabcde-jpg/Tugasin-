import React, { useState } from 'react';
import { useAppStore } from '../../stores/useAppStore';
export const NotesView: React.FC = () => {
  const { notes, subjects, addNote, deleteNote } = useAppStore();
  const [title, setTitle] = useState(''); const [content, setContent] = useState('');
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (!title.trim()) return; addNote({ title: title.trim(), content: content.trim(), subjectId: subjects[0]?.id || '', folder: 'Umum', tags: [], pinned: false, favorite: false, archived: false }); setTitle(''); setContent(''); };
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Catatan</h1>
      <form onSubmit={submit} className="soft-card p-4 space-y-2"><input className="input-field" placeholder="Judul" value={title} onChange={(e) => setTitle(e.target.value)} required /><textarea className="input-field" placeholder="Isi catatan..." value={content} onChange={(e) => setContent(e.target.value)} required /><button className="btn-primary">Simpan</button></form>
      {notes.map((n) => (<div key={n.id} className="soft-card p-4 flex justify-between"><div><p className="font-bold">{n.title}</p><p className="text-sm text-slate-600 dark:text-slate-300">{n.content}</p></div><button onClick={() => deleteNote(n.id)} className="text-xs text-rose-500">Hapus</button></div>))}
    </div>
  );
};
