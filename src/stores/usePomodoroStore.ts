import { create } from 'zustand';
import { toDateKey } from '@/utils/date';
import { useDataStore } from './useDataStore';
import { useUIStore } from './useUIStore';

export type PomodoroPhase = 'focus' | 'short_break' | 'long_break';

interface PersistedPomo {
  phase: PomodoroPhase;
  running: boolean;
  endTimeMs: number | null;
  remainingMs: number;
  sessionStartedAtIso: string | null;
  completedFocusCount: number;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  linkedSubjectId: string | null;
  linkedTaskId: string | null;
}

const STORAGE_KEY = 'tugasin_pomodoro_wallclock_v1';

function loadPersisted(): Partial<PersistedPomo> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Partial<PersistedPomo>) : {};
  } catch {
    return {};
  }
}

function savePersisted(p: PersistedPomo): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // ignore quota error
  }
}

interface PomodoroState extends PersistedPomo {
  setDurations: (focus: number, shortBreak: number, longBreak: number) => void;
  setLinks: (subjectId: string | null, taskId: string | null) => void;
  switchPhase: (phase: PomodoroPhase) => void;
  start: () => void;
  pause: () => void;
  reset: () => void;
  tick: () => Promise<void>;
}

const saved = loadPersisted();
const initFocus = saved.focusMinutes ?? 25;
const initShort = saved.shortBreakMinutes ?? 5;
const initLong = saved.longBreakMinutes ?? 15;
const initRemaining = saved.running && saved.endTimeMs
  ? Math.max(0, saved.endTimeMs - Date.now())
  : saved.remainingMs ?? initFocus * 60 * 1000;

export const usePomodoroStore = create<PomodoroState>((set, get) => {
  const persist = () => {
    const s = get();
    savePersisted({
      phase: s.phase,
      running: s.running,
      endTimeMs: s.endTimeMs,
      remainingMs: s.remainingMs,
      sessionStartedAtIso: s.sessionStartedAtIso,
      completedFocusCount: s.completedFocusCount,
      focusMinutes: s.focusMinutes,
      shortBreakMinutes: s.shortBreakMinutes,
      longBreakMinutes: s.longBreakMinutes,
      linkedSubjectId: s.linkedSubjectId,
      linkedTaskId: s.linkedTaskId,
    });
  };

  return {
    phase: saved.phase ?? 'focus',
    running: Boolean(saved.running && saved.endTimeMs && saved.endTimeMs > Date.now()),
    endTimeMs: saved.endTimeMs ?? null,
    remainingMs: initRemaining,
    sessionStartedAtIso: saved.sessionStartedAtIso ?? null,
    completedFocusCount: saved.completedFocusCount ?? 0,
    focusMinutes: initFocus,
    shortBreakMinutes: initShort,
    longBreakMinutes: initLong,
    linkedSubjectId: saved.linkedSubjectId ?? null,
    linkedTaskId: saved.linkedTaskId ?? null,

    setDurations: (focus, shortBreak, longBreak) => {
      const f = Math.max(1, Math.min(120, Math.round(focus)));
      const sb = Math.max(1, Math.min(60, Math.round(shortBreak)));
      const lb = Math.max(1, Math.min(60, Math.round(longBreak)));
      const s = get();
      const durationMs = (s.phase === 'focus' ? f : s.phase === 'short_break' ? sb : lb) * 60 * 1000;
      set({
        focusMinutes: f,
        shortBreakMinutes: sb,
        longBreakMinutes: lb,
        remainingMs: s.running ? s.remainingMs : durationMs,
      });
      persist();
    },

    setLinks: (linkedSubjectId, linkedTaskId) => {
      set({ linkedSubjectId, linkedTaskId });
      persist();
    },

    switchPhase: (phase) => {
      const s = get();
      const mins = phase === 'focus' ? s.focusMinutes : phase === 'short_break' ? s.shortBreakMinutes : s.longBreakMinutes;
      set({ phase, running: false, endTimeMs: null, remainingMs: mins * 60 * 1000, sessionStartedAtIso: null });
      persist();
      useDataStore.getState().syncWidgets({ state: 'idle', endTimeMs: null, remainingSec: mins * 60 });
    },

    start: () => {
      const s = get();
      if (s.running) return;
      const now = Date.now();
      const endTimeMs = now + Math.max(1000, s.remainingMs);
      set({
        running: true,
        endTimeMs,
        sessionStartedAtIso: s.sessionStartedAtIso || new Date(now).toISOString(),
      });
      persist();
      useDataStore.getState().syncWidgets({
        state: s.phase === 'focus' ? 'running' : 'break',
        endTimeMs,
        remainingSec: Math.ceil(s.remainingMs / 1000),
      });
    },

    pause: () => {
      const s = get();
      if (!s.running) return;
      const remainingMs = s.endTimeMs ? Math.max(0, s.endTimeMs - Date.now()) : s.remainingMs;
      set({ running: false, endTimeMs: null, remainingMs });
      persist();
      useDataStore.getState().syncWidgets({
        state: 'paused',
        endTimeMs: null,
        remainingSec: Math.ceil(remainingMs / 1000),
      });
    },

    reset: () => {
      const s = get();
      const mins = s.phase === 'focus' ? s.focusMinutes : s.phase === 'short_break' ? s.shortBreakMinutes : s.longBreakMinutes;
      set({ running: false, endTimeMs: null, remainingMs: mins * 60 * 1000, sessionStartedAtIso: null });
      persist();
      useDataStore.getState().syncWidgets({ state: 'idle', endTimeMs: null, remainingSec: mins * 60 });
    },

    tick: async () => {
      const s = get();
      if (!s.running || !s.endTimeMs) return;
      const remainingMs = Math.max(0, s.endTimeMs - Date.now());
      if (remainingMs > 0) {
        set({ remainingMs });
        return;
      }

      // Sesi selesai berdasarkan wall-clock waktu nyata!
      const endedAtIso = new Date().toISOString();
      const startedAtIso = s.sessionStartedAtIso || endedAtIso;
      if (s.phase === 'focus') {
        const count = s.completedFocusCount + 1;
        const dataStore = useDataStore.getState();
        const tz = dataStore.settings.timezone;
        await dataStore.logStudySession({
          date: toDateKey(endedAtIso, tz),
          timezone: tz,
          subjectId: s.linkedSubjectId,
          taskId: s.linkedTaskId,
          source: 'pomodoro',
          durationMinutes: s.focusMinutes,
          pomodoroCount: 1,
          startedAt: startedAtIso,
          endedAt: endedAtIso,
          validated: true,
          notes: `Sesi Pomodoro #${count} (${s.focusMinutes} menit)`,
          idempotencyKey: `pomo:${startedAtIso}:${s.focusMinutes}`,
        });
        useUIStore.getState().pushToast({
          title: 'Sesi fokus selesai!',
          description: `${s.focusMinutes} menit tercatat ke progres belajar & streak.`,
          variant: 'success',
        });
        const nextPhase: PomodoroPhase = count % 4 === 0 ? 'long_break' : 'short_break';
        const nextMins = nextPhase === 'long_break' ? s.longBreakMinutes : s.shortBreakMinutes;
        set({
          completedFocusCount: count,
          phase: nextPhase,
          running: false,
          endTimeMs: null,
          remainingMs: nextMins * 60 * 1000,
          sessionStartedAtIso: null,
        });
      } else {
        useUIStore.getState().pushToast({
          title: 'Istirahat selesai!',
          description: 'Siap mulai sesi fokus berikutnya?',
          variant: 'info',
        });
        set({
          phase: 'focus',
          running: false,
          endTimeMs: null,
          remainingMs: s.focusMinutes * 60 * 1000,
          sessionStartedAtIso: null,
        });
      }
      persist();
      const nextState = get();
      useDataStore.getState().syncWidgets({
        state: 'idle',
        endTimeMs: null,
        remainingSec: Math.ceil(nextState.remainingMs / 1000),
      });
    },
  };
});
