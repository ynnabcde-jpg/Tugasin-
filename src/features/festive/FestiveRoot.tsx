import React, { useEffect } from 'react';
import { FestiveCalendarModal } from './FestiveCalendarModal';
import {
  FestiveGreetingModal,
  FestiveOverlay,
  FestivePreviewBar,
  FestiveToast,
} from './FestiveOverlay';
import { FestiveThemeIllustration } from './FestiveSvgs';
import { applyFestiveThemeToDom } from './engine';
import { AUTO_MODE_META, DEFAULT_THEME_DEF, FESTIVE_THEME_LIST, isFestiveThemeId } from './themeRegistry';
import { festiveActions, useFestiveStore } from './useFestiveStore';

declare global {
  interface Window {
    __TUGASIN_FESTIVE__?: {
      openQuickSwitcher: () => void;
      openCalendar: () => void;
      preview: (themeId: string) => void;
      resetDefault: () => void;
      getState: () => ReturnType<typeof festiveActions.getSnapshot>;
    };
  }
}

export const FestiveRoot: React.FC = () => {
  const { settings, resolved, ui } = useFestiveStore();

  useEffect(() => {
    applyFestiveThemeToDom(resolved, settings);
    festiveActions.maybeNotifyActiveEvent();

    // Global bridge aman untuk tombol header / integrasi lintas modul
    window.__TUGASIN_FESTIVE__ = {
      openQuickSwitcher: () => festiveActions.setQuickSwitcherOpen(true),
      openCalendar: () => festiveActions.setCalendarModalOpen(true),
      preview: (id: string) => festiveActions.startPreview(id === 'default' || isFestiveThemeId(id) ? id : 'default'),
      resetDefault: () => festiveActions.resetToDefault(),
      getState: () => festiveActions.getSnapshot(),
    };

    const tick = () => festiveActions.refreshClock();
    const timer = window.setInterval(tick, 60_000);
    const onVis = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('focus', tick);

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onMotion = () => {
      const snap = festiveActions.getSnapshot();
      applyFestiveThemeToDom(snap.resolved, snap.settings);
    };
    mq?.addEventListener?.('change', onMotion);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('focus', tick);
      mq?.removeEventListener?.('change', onMotion);
    };
  }, []);

  return (
    <>
      <FestiveOverlay />
      <FestivePreviewBar />
      <FestiveGreetingModal />
      <FestiveCalendarModal />
      <FestiveToast />

      {/* Quick Theme Switcher (dipicu dari ikon tema di Header) */}
      {ui.quickSwitcherOpen && (
        <div className="festive-modal-backdrop" onClick={() => festiveActions.setQuickSwitcherOpen(false)}>
          <div className="festive-modal-card" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 17.5, fontWeight: 800 }}>Tema Perayaan Cepat</h3>
                <p style={{ margin: '2px 0 0', fontSize: 12, opacity: 0.78 }}>
                  Pilih tema default, otomatis, atau pratinjau perayaan.
                </p>
              </div>
              <button
                type="button"
                className="festive-btn-soft"
                style={{ padding: '5px 10px', fontSize: 12 }}
                onClick={() => festiveActions.setQuickSwitcherOpen(false)}
              >
                Tutup
              </button>
            </div>

            <div style={{ display: 'grid', gap: 7, marginBottom: 10 }}>
              <button
                type="button"
                className={`festive-picker-row ${settings.mode === 'default' ? 'is-selected' : ''}`}
                onClick={() => {
                  festiveActions.setMode('default');
                  festiveActions.setQuickSwitcherOpen(false);
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <FestiveThemeIllustration themeId="default" size={26} />
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 800 }}>{DEFAULT_THEME_DEF.name}</div>
                    <div style={{ fontSize: 11, opacity: 0.75 }}>Tampilan awal Sky Blue &amp; Lavender Pastel</div>
                  </div>
                </div>
              </button>

              <button
                type="button"
                className={`festive-picker-row ${settings.mode === 'auto' ? 'is-selected' : ''}`}
                onClick={() => {
                  festiveActions.setMode('auto');
                  festiveActions.setQuickSwitcherOpen(false);
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <FestiveThemeIllustration themeId={resolved.activeEvent?.themeId ?? 'default'} size={26} />
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 800 }}>{AUTO_MODE_META.name}</div>
                    <div style={{ fontSize: 11, opacity: 0.75 }}>
                      {resolved.activeEvent ? `Aktif: ${resolved.activeEvent.name}` : 'Otomatis ikuti kalender Asia/Jakarta'}
                    </div>
                  </div>
                </div>
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(118px, 1fr))', gap: 8, maxHeight: 280, overflowY: 'auto' }}>
              {FESTIVE_THEME_LIST.map((t) => {
                const selected = settings.mode === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      festiveActions.setMode(t.id);
                      festiveActions.setQuickSwitcherOpen(false);
                    }}
                    style={{
                      padding: '10px 8px',
                      borderRadius: 14,
                      border: selected ? `2px solid ${t.palette.accentStrong}` : '1px solid rgba(148,163,184,0.3)',
                      background: selected ? t.palette.accentSoft : 'transparent',
                      cursor: 'pointer',
                      textAlign: 'center',
                      color: 'inherit',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 4 }}>
                      <FestiveThemeIllustration themeId={t.id === 'auto' ? 'default' : t.id} size={28} />
                    </div>
                    <div style={{ fontSize: 11.5, fontWeight: 700, lineHeight: 1.2 }}>{t.shortName}</div>
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button
                type="button"
                className="festive-btn-primary"
                style={{ flex: 1, padding: '8px 12px', fontSize: 12.5 }}
                onClick={() => {
                  festiveActions.setQuickSwitcherOpen(false);
                  festiveActions.setCalendarModalOpen(true);
                }}
              >
                Buka Kalender Event Tahunan
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
