import React, { useState } from 'react';
import { useAppStore } from '../../stores/useAppStore';
export const CalendarView: React.FC = () => {
  const { events, tasks, addEvent, deleteEvent } = useAppStore();
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (!title.trim()) return; addEvent({ title: title.trim(), date, time: '08:00', category: 'school' }); setTitle(''); };
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Kalender Akademik</h1>
      <form onSubmit={submit} className="soft-card p-4 flex flex-col sm:flex-row gap-2"><input className="input-field flex-1" placeholder="Acara" value={title} onChange={(e) => setTitle(e.target.value)} required /><input type="date" className="input-field sm:w-44" value={date} onChange={(e) => setDate(e.target.value)} /><button className="btn-primary">Tambah</button></form>
      {events.map((e) => (<div key={e.id} className="soft-card p-4 flex justify-between"><span>{e.title} ({e.date})</span><button onClick={() => deleteEvent(e.id)} className="text-xs text-rose-500">Hapus</button></div>))}
      {tasks.map((t) => (<div key={t.id} className="soft-card p-3 text-sm text-slate-500">Deadline: {t.title} ({t.deadlineDate})</div>))}
    </div>
  );
};
