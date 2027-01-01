import { pushFestiveThemeSnapshot } from '@/services/nativeBridge';
import { useSyncExternalStore } from 'react';
import {
  applyFestiveThemeToDom,
  loadBadgeProgress,
  loadCalendarOverridePack,
  loadFestiveSettings,
  resolveFestiveState,
  saveBadgeProgress,
  saveCalendarOverridePack,
  saveFestiveSettings,
} from './engine';
import { getFestiveThemeDef } from './themeRegistry';
import type {
  CalendarOverridePack,
  EventUserOverride,
  FestiveBadgeProgress,
  FestiveModeSelection,
  FestiveResolvedState,
  FestiveSettings,
  FestiveThemeId,
  FestiveUiState,
  ResolvedFestiveEvent,
} from './types';

export interface FestiveStoreSnapshot {
  settings: FestiveSettings;
  overridePack: CalendarOverridePack | null;
  badges: FestiveBadgeProgress;
  resolved: FestiveResolvedState;
  ui: FestiveUiState;
}

type Listener = () => void;
const listeners = new Set<Listener>();

let settingsState: FestiveSettings = loadFestiveSettings();
let overridePackState: CalendarOverridePack | null = loadCalendarOverridePack();
let badgesState: FestiveBadgeProgress = loadBadgeProgress();
let uiState: FestiveUiState = {
  previewThemeId: null,
  calendarModalOpen: false,
  quickSwitcherOpen: false,
  greetingModalThemeId: null,
  greetingModalEvent: null,
  toastMessage: null,
  confettiBurstKey: 0,
  isTransitioning: false,
};
let resolvedState: FestiveResolvedState = resolveFestiveState(settingsState, overridePackState, null);
let transitionTimer: number | null = null;
let toastTimer: number | null = null;
let toastSeq = 0;

let snapshotCache: FestiveStoreSnapshot = {
  settings: settingsState,
  overridePack: overridePackState,
  badges: badgesState,
  resolved: resolvedState,
  ui: uiState,
};

function emit(): void {
  snapshotCache = {
    settings: settingsState,
    overridePack: overridePackState,
    badges: badgesState,
    resolved: resolvedState,
    ui: uiState,
  };
  for (const listener of listeners) listener();
}

function recomputeAndApply(triggerTransition = false): void {
  const prevTheme = resolvedState.effectiveThemeId;
  const prevAmbience = resolvedState.effectiveAmbience;
  resolvedState = resolveFestiveState(settingsState, overridePackState, uiState.previewThemeId);
  const changed = prevTheme !== resolvedState.effectiveThemeId || prevAmbience !== resolvedState.effectiveAmbience;

  if (triggerTransition && changed && settingsState.enableAnimations) {
    uiState = { ...uiState, isTransitioning: true };
    if (transitionTimer) window.clearTimeout(transitionTimer);
    transitionTimer = window.setTimeout(() => {
      uiState = { ...uiState, isTransitioning: false };
      emit();
    }, 480);
  }

  applyFestiveThemeToDom(resolvedState, settingsState);
  syncExternalStoreAccentIfAvailable(resolvedState.effectivePalette.accentStrong);
  emit();
}

function syncExternalStoreAccentIfAvailable(hex: string): void {
  // Memberi sinyal custom event agar listener aplikasi existing (mis. status bar native / store) ikut tersinkron
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tugasin:festive-theme-changed', {
      detail: {
        themeId: resolvedState.effectiveThemeId,
        mode: settingsState.mode,
        accent: hex,
        palette: resolvedState.effectivePalette,
        activeEvent: resolvedState.activeEvent,
      },
    }));
    void pushFestiveThemeSnapshot({
      themeId: resolvedState.effectiveThemeId,
      eventName: resolvedState.activeEvent?.name ?? '',
      accentColor: hex,
    });
  }
}

export const festiveActions = {
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  getSnapshot(): FestiveStoreSnapshot {
    return snapshotCache;
  },

  refreshClock(): void {
    const next = resolveFestiveState(settingsState, overridePackState, uiState.previewThemeId);
    const changed =
      next.jakartaToday !== resolvedState.jakartaToday ||
      next.effectiveThemeId !== resolvedState.effectiveThemeId ||
      next.effectiveAmbience !== resolvedState.effectiveAmbience ||
      next.activeEvent?.id !== resolvedState.activeEvent?.id;
    if (changed) {
      resolvedState = next;
      applyFestiveThemeToDom(resolvedState, settingsState);
      emit();
    }
  },

  setMode(mode: FestiveModeSelection): void {
    settingsState = {
      ...settingsState,
      mode,
      autoEnabled: mode === 'auto' ? true : settingsState.autoEnabled,
      // Saat ganti tema manual/auto, warna aksen otomatis mengikuti tema event baru
      accentOverride: null,
    };
    uiState = { ...uiState, previewThemeId: null };
    saveFestiveSettings(settingsState);
    recomputeAndApply(true);
    const targetDef = getFestiveThemeDef(resolvedState.effectiveThemeId);
    this.showToast(
      mode === 'auto' ? 'Tema Otomatis Aktif' : `Tema: ${targetDef.name}`,
      mode === 'auto'
        ? resolvedState.activeEvent
          ? `Event aktif: ${resolvedState.activeEvent.name}`
          : 'Menggunakan Tema Default sampai event berikutnya tiba.'
        : 'Warna aksen & ornamen otomatis menyesuaikan tema.',
      resolvedState.effectiveThemeId
    );
  },

  setAutoEnabled(enabled: boolean): void {
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    if (/\/(login|register|masuk|daftar|auth)(\/|$)/i.test(window.location.pathname)) return;
    const hasAppChrome = Boolean(document.querySelector('header, nav, aside'));
    if (!hasAppChrome && document.querySelector('input[type="password"]')) return;
    const bodyTxt = document.body?.textContent || '';
    if (bodyTxt.includes('Coba Mode Tamu') && (bodyTxt.includes('Masuk ke TUGASIN!') || bodyTxt.includes('Daftar Akun'))) return;
  }
    settingsState = {
      ...settingsState,
      autoEnabled: enabled,
      mode: enabled ? 'auto' : resolvedState.effectiveThemeId,
      accentOverride: enabled ? null : settingsState.accentOverride,
    };
    saveFestiveSettings(settingsState);
    recomputeAndApply(true);
  },

  updateSettings(patch: Partial<FestiveSettings>): void {
    settingsState = { ...settingsState, ...patch };
    saveFestiveSettings(settingsState);
    recomputeAndApply(false);
  },

  resetToDefault(): void {
    settingsState = {
      ...settingsState,
      mode: 'default',
      autoEnabled: false,
      accentOverride: null,
    };
    uiState = { ...uiState, previewThemeId: null };
    saveFestiveSettings(settingsState);
    recomputeAndApply(true);
    this.showToast('Tema Default Aktif', 'Kembali ke tampilan awal Sky Blue & Lavender Pastel TUGASIN!.', 'default');
  },

  startPreview(themeId: 'default' | FestiveThemeId): void {
    uiState = { ...uiState, previewThemeId: themeId, calendarModalOpen: false, quickSwitcherOpen: false };
    recomputeAndApply(true);
  },

  stopPreview(): void {
    uiState = { ...uiState, previewThemeId: null };
    recomputeAndApply(true);
  },

  applyPreview(): void {
    if (!uiState.previewThemeId) return;
    const target = uiState.previewThemeId;
    settingsState = {
      ...settingsState,
      mode: target,
      autoEnabled: false,
      accentOverride: null,
    };
    uiState = { ...uiState, previewThemeId: null };
    saveFestiveSettings(settingsState);
    recomputeAndApply(true);
    const def = getFestiveThemeDef(target);
    this.showToast('Tema Diterapkan!', `${def.name} aktif dengan warna aksen yang selaras.`, target);
  },

  setEventOverride(eventId: string, override: EventUserOverride | null): void {
    const nextOverrides = { ...settingsState.eventOverrides };
    if (!override) delete nextOverrides[eventId];
    else nextOverrides[eventId] = { ...nextOverrides[eventId], ...override };
    settingsState = { ...settingsState, eventOverrides: nextOverrides };
    saveFestiveSettings(settingsState);
    recomputeAndApply(true);
  },

  setCalendarOverridePack(pack: CalendarOverridePack | null): void {
    overridePackState = pack;
    saveCalendarOverridePack(pack);
    recomputeAndApply(true);
  },

  setCalendarModalOpen(open: boolean): void {
    uiState = { ...uiState, calendarModalOpen: open };
    emit();
  },

  setQuickSwitcherOpen(open: boolean): void {
    uiState = { ...uiState, quickSwitcherOpen: open };
    emit();
  },

  openGreetingModal(themeId: 'default' | FestiveThemeId, ev?: ResolvedFestiveEvent | null): void {
    uiState = {
      ...uiState,
      greetingModalThemeId: themeId,
      greetingModalEvent: ev ?? null,
    };
    if (themeId !== 'default') {
      const themeDef = getFestiveThemeDef(themeId);
      if (themeDef.badge) this.unlockBadge(themeDef.badge.id, ev?.id ?? themeId);
    }
    emit();
  },

  closeGreetingModal(): void {
    uiState = { ...uiState, greetingModalThemeId: null, greetingModalEvent: null };
    emit();
  },

  unlockBadge(badgeId: string, eventKey?: string): void {
    const already = badgesState.unlockedIds.includes(badgeId);
    const nextCelebrated = eventKey && !badgesState.celebratedEvents.includes(eventKey)
      ? [...badgesState.celebratedEvents, eventKey]
      : badgesState.celebratedEvents;
    if (already && nextCelebrated === badgesState.celebratedEvents) return;
    badgesState = {
      unlockedIds: already ? badgesState.unlockedIds : [...badgesState.unlockedIds, badgeId],
      unlockedAt: already
        ? badgesState.unlockedAt
        : { ...badgesState.unlockedAt, [badgeId]: new Date().toISOString() },
      celebratedEvents: nextCelebrated,
    };
    saveBadgeProgress(badgesState);
    emit();
  },

  dismissBanner(key: string): void {
    settingsState = { ...settingsState, dismissedBannerKey: key };
    saveFestiveSettings(settingsState);
    emit();
  },

  triggerConfettiBurst(): void {
    uiState = { ...uiState, confettiBurstKey: uiState.confettiBurstKey + 1 };
    emit();
  },

  showToast(title: string, body: string, themeId: 'default' | FestiveThemeId = resolvedState.effectiveThemeId): void {
    toastSeq += 1;
    const id = toastSeq;
    uiState = { ...uiState, toastMessage: { id, title, body, themeId } };
    emit();
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      if (uiState.toastMessage?.id === id) {
        uiState = { ...uiState, toastMessage: null };
        emit();
      }
    }, 4200);
  },

  dismissToast(): void {
    uiState = { ...uiState, toastMessage: null };
    emit();
  },

  maybeNotifyActiveEvent(): void {
    if (!settingsState.showNotifications) return;
    const ev = resolvedState.activeEvent;
    if (!ev) return;
    const notifyKey = `${ev.id}:${resolvedState.jakartaToday}`;
    if (settingsState.lastNotifiedEventKey === notifyKey) return;
    const def = getFestiveThemeDef(ev.themeId);
    if (def.badge) this.unlockBadge(def.badge.id, `${ev.id}:${ev.year}`);
    settingsState = { ...settingsState, lastNotifiedEventKey: notifyKey };
    saveFestiveSettings(settingsState);
    void ev; /* auto-toast dinonaktifkan: toast hanya muncul saat pengguna memilih tema */
  },
};

export function useFestiveStore(): FestiveStoreSnapshot {
  return useSyncExternalStore(
    festiveActions.subscribe,
    festiveActions.getSnapshot,
    festiveActions.getSnapshot
  );
}

// Re-apply immediately on module load
if (typeof document !== 'undefined') {
  applyFestiveThemeToDom(resolvedState, settingsState);
}
