import React, { useEffect, useRef, useState } from 'react';
import { useAppStore } from '../../stores/useAppStore';
import { safeCalculate } from '../../utils/taskHelpers';
export const PlannerView: React.FC = () => {
  const { settings, studySessions, subjects, addStudySession } = useAppStore();
  const [seconds, setSeconds] = useState(settings.pomodoroFocus * 60);
  const [running, setRunning] = useState(false);
  const endRef = useRef<number | null>(null);
  const [expr, setExpr] = useState('');
  useEffect(() => {
    if (!running) return;
    if (!endRef.current) endRef.current = Date.now() + seconds * 1000;
    const id = window.setInterval(() => {
      const rem = Math.max(0, Math.round((endRef.current! - Date.now()) / 1000));
      setSeconds(rem);
      if (rem === 0) { setRunning(false); endRef.current = null; addStudySession({ subjectId: subjects[0]?.id || '', durationMinutes: settings.pomodoroFocus, mode: 'focus' }); }
    }, 500);
    return () => window.clearInterval(id);
  }, [running]);
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="soft-card p-6 text-center space-y-3">
        <h1 className="text-xl font-extrabold">Pomodoro Timer</h1>
        <p className="text-5xl font-extrabold tabular-nums">{String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}</p>
        <div className="flex justify-center gap-2">
          <button onClick={() => { if (running) { setRunning(false); endRef.current = null; } else { endRef.current = Date.now() + seconds * 1000; setRunning(true); } }} className="btn-primary">{running ? 'Jeda' : 'Mulai'}</button>
          <button onClick={() => { setRunning(false); endRef.current = null; setSeconds(settings.pomodoroFocus * 60); }} className="px-4 py-2 rounded-xl border">Reset</button>
        </div>
        <p className="text-xs text-slate-500">Sesi selesai: {studySessions.length}</p>
      </div>
      <div className="soft-card p-6 space-y-3">
        <h2 className="text-xl font-extrabold">Kalkulator Belajar</h2>
        <input className="input-field" placeholder="Contoh: (100 + 20) * 2" value={expr} onChange={(e) => setExpr(e.target.value)} />
        <p className="text-2xl font-extrabold">{safeCalculate(expr)}</p>
      </div>
    </div>
  );
};
