import React, { useState } from 'react';
import { CalendarDays, Plus } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { DAY_NAMES_ID, PASTEL_STYLES } from '@/constants/theme';
import type { PastelToken } from '@/types';

export const SchedulePage: React.FC = () => {
  const { subjects, schedules, addSubject, addSchedule } = useAppStore();
  const [openSubj, setOpenSubj] = useState(false);
  const [subjName, setSubjName] = useState('');
  const [subjRoom, setSubjRoom] = useState('');
  const [subjColor, setSubjColor] = useState<PastelToken>('sky');
  const [openSch, setOpenSch] = useState(false);
  const [schSubj, setSchSubj] = useState(subjects[0]?.id || '');
  const [schDay, setSchDay] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [schStart, setSchStart] = useState('07:30');
  const [schEnd, setSchEnd] = useState('09:00');

  const submitSubj = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjName.trim()) return;
    await addSubject(subjName, subjColor, subjRoom);
    setSubjName('');
    setSubjRoom('');
    setOpenSubj(false);
  };

  const submitSch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schSubj) return;
    await addSchedule({
      subject_id: schSubj,
      day_of_week: schDay,
      start_time: schStart,
      end_time: schEnd,
      room: subjects.find((s) => s.id === schSubj)?.room || '',
      notes: '',
    });
    setOpenSch(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-pastel-ink">Jadwal Pelajaran</h2>
          <p className="text-sm font-semibold text-pastel-ink-soft">Semester Genap 2026/2027 • Tersimpan offline</p>
        </div>
        <div className="flex gap-2">
          <Button variant="butter" onClick={() => setOpenSubj(true)}>
            <Plus className="w-4 h-4" /> Mapel
          </Button>
          <Button variant="lavender" onClick={() => setOpenSch(true)}>
            <CalendarDays className="w-4 h-4" /> Sesi
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5].map((day) => {
          const items = schedules
            .filter((s) => s.day_of_week === day)
            .sort((a, b) => a.start_time.localeCompare(b.start_time));
          return (
            <Card key={day} className="space-y-3">
              <h3 className="font-display font-bold text-lg text-pastel-ink border-b border-pastel-ink/10 pb-2">
                {DAY_NAMES_ID[day]}
              </h3>
              {items.length === 0 ? (
                <p className="text-xs font-semibold text-pastel-ink-soft py-3">Belum ada jadwal hari ini.</p>
              ) : (
                items.map((entry) => {
                  const subj = subjects.find((s) => s.id === entry.subject_id);
                  const style = PASTEL_STYLES[subj?.color_token || 'sky'];
                  return (
                    <div key={entry.id} className={`p-3 rounded-2xl border-2 ${style.soft} ${style.border}`}>
                      <p className={`font-bold text-sm ${style.text}`}>{subj?.name || 'Mapel'}</p>
                      <p className="text-xs font-bold text-pastel-ink-soft mt-0.5">
                        {entry.start_time} – {entry.end_time} • {entry.room || subj?.room || 'Ruang Kelas'}
                      </p>
                      {entry.notes && <p className="text-[11px] font-semibold text-pastel-ink-soft mt-1">{entry.notes}</p>}
                    </div>
                  );
                })
              )}
            </Card>
          );
        })}
      </div>

      <Modal open={openSubj} title="Tambah Mata Pelajaran" onClose={() => setOpenSubj(false)}>
        <form onSubmit={submitSubj} className="space-y-3">
          <input className="kawaii-input" required placeholder="Nama mata pelajaran" value={subjName} onChange={(e) => setSubjName(e.target.value)} />
          <input className="kawaii-input" placeholder="Ruang kelas (opsional)" value={subjRoom} onChange={(e) => setSubjRoom(e.target.value)} />
          <div className="flex gap-2">
            {(['sky', 'lavender', 'butter', 'peach', 'mint'] as PastelToken[]).map((tok) => (
              <button
                type="button"
                key={tok}
                onClick={() => setSubjColor(tok)}
                className={`w-8 h-8 rounded-full border-2 ${PASTEL_STYLES[tok].bg} ${subjColor === tok ? 'border-pastel-ink scale-110' : 'border-transparent'}`}
              />
            ))}
          </div>
          <Button type="submit" variant="butter" className="w-full">Simpan Mapel</Button>
        </form>
      </Modal>

      <Modal open={openSch} title="Tambah Sesi Jadwal" onClose={() => setOpenSch(false)}>
        <form onSubmit={submitSch} className="space-y-3">
          <select className="kawaii-input" value={schSubj} onChange={(e) => setSchSubj(e.target.value)}>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select className="kawaii-input" value={schDay} onChange={(e) => setSchDay(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}>
            {[1, 2, 3, 4, 5].map((d) => <option key={d} value={d}>{DAY_NAMES_ID[d]}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input type="time" className="kawaii-input" value={schStart} onChange={(e) => setSchStart(e.target.value)} />
            <input type="time" className="kawaii-input" value={schEnd} onChange={(e) => setSchEnd(e.target.value)} />
          </div>
          <Button type="submit" variant="lavender" className="w-full">Simpan Jadwal</Button>
        </form>
      </Modal>
    </div>
  );
};
