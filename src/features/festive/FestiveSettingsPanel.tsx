import React, { useState } from 'react';
import { FestiveThemeIllustration } from './FestiveSvgs';
import { formatDateId } from './engine';
import {
  AUTO_MODE_META,
  DEFAULT_THEME_DEF,
  FESTIVE_BADGE_LIST,
  FESTIVE_THEME_LIST,
  getFestiveThemeDef,
} from './themeRegistry';
import type { FestiveModeSelection, MotionIntensity, RamadanAmbience } from './types';
import { festiveActions, useFestiveStore } from './useFestiveStore';

const MODE_GROUPS: Array<{
  title: string;
  items: Array<{ id: FestiveModeSelection; name: string; tagline: string; swatches: string[] }>;
}> = [
  {
    title: 'Utama',
    items: [
      {
        id: 'default',
        name: DEFAULT_THEME_DEF.name,
        tagline: DEFAULT_THEME_DEF.tagline,
        swatches: DEFAULT_THEME_DEF.swatches,
      },
      {
        id: 'auto',
        name: AUTO_MODE_META.name,
        tagline: AUTO_MODE_META.tagline,
        swatches: AUTO_MODE_META.swatches,
      },
    ],
  },
  {
    title: 'Perayaan Besar',
    items: FESTIVE_THEME_LIST.filter((t) => t.group === 'Perayaan Besar').map((t) => ({
      id: t.id,
      name: t.name,
      tagline: t.tagline,
      swatches: t.swatches,
    })),
  },
  {
    title: 'Nasional & Pendidikan',
    items: FESTIVE_THEME_LIST.filter((t) => t.group === 'Nasional & Pendidikan').map((t) => ({
      id: t.id,
      name: t.name,
      tagline: t.tagline,
      swatches: t.swatches,
    })),
  },
  {
    title: 'Musiman & Momen',
    items: FESTIVE_THEME_LIST.filter((t) => t.group === 'Musiman & Momen').map((t) => ({
      id: t.id,
      name: t.name,
      tagline: t.tagline,
      swatches: t.swatches,
    })),
  },
];

export const FestiveSettingsPanel: React.FC = () => {
  const { settings, resolved, badges } = useFestiveStore();
  const [pickerOpen, setPickerOpen] = useState(false);

  const activeDef = getFestiveThemeDef(resolved.effectiveThemeId);
  const currentModeLabel =
    settings.mode === 'auto'
      ? AUTO_MODE_META.name
      : settings.mode === 'default'
        ? DEFAULT_THEME_DEF.name
        : getFestiveThemeDef(settings.mode).name;

  const sourceLabel =
    resolved.source === 'preview'
      ? 'Mode Pratinjau'
      : resolved.source === 'auto'
        ? 'Otomatis (Kalender Event)'
        : resolved.source === 'manual'
          ? 'Pilihan Manual'
          : 'Tema Default';

  return (
    <section
      className="festive-glass-card"
      data-festive-settings-panel="true"
      style={{ padding: '18px', display: 'grid', gap: 14 }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: resolved.effectivePalette.text }}>
            Tampilan &amp; Tema Perayaan
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: 12.5, color: resolved.effectivePalette.textMuted }}>
            Tema default pastel, deteksi otomatis kalender event, dan warna aksen selaras.
          </p>
        </div>
        <button
          type="button"
          className="festive-btn-soft"
          style={{ padding: '6px 11px', fontSize: 12 }}
          onClick={() => festiveActions.setCalendarModalOpen(true)}
        >
          Lihat Kalender Event
        </button>
      </div>

      {/* Info Tema Aktif */}
      <div
        style={{
          padding: '12px 14px',
          borderRadius: 16,
          background: resolved.effectivePalette.accentSoft,
          border: `1.5px solid ${resolved.effectivePalette.border}`,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            background: 'rgba(255,255,255,0.78)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <FestiveThemeIllustration themeId={resolved.effectiveThemeId} size={36} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: resolved.effectivePalette.accentStrong }}>
            SEDANG DIGUNAKAN • {sourceLabel.toUpperCase()}
          </div>
          <div style={{ fontSize: 14.5, fontWeight: 800, color: resolved.effectivePalette.text }}>
            {activeDef.name}
          </div>
          <div style={{ fontSize: 11.5, color: resolved.effectivePalette.textMuted }}>
            {resolved.activeEvent
              ? `Event aktif: ${resolved.activeEvent.name} (${formatDateId(resolved.activeEvent.startDate)})`
              : resolved.upcomingEvents[0]
                ? `Event berikutnya: ${resolved.upcomingEvents[0].name} (${resolved.upcomingEvents[0].daysUntil} hari lagi)`
                : activeDef.tagline}
          </div>
        </div>
      </div>

      {/* Mode Tema Selector (TANPA Terang/Gelap; Ikuti Sistem -> Tema Default + semua tema event!) */}
      <div style={{ display: 'grid', gap: 6 }}>
        <label style={{ fontSize: 13.5, fontWeight: 700, color: resolved.effectivePalette.text }}>
          Mode Tema
        </label>
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          aria-haspopup="listbox"
          aria-expanded={pickerOpen}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            width: '100%',
            padding: '12px 14px',
            borderRadius: 16,
            border: `1.5px solid ${resolved.effectivePalette.border}`,
            background: resolved.effectivePalette.surface,
            color: resolved.effectivePalette.text,
            cursor: 'pointer',
            fontSize: 14,
            fontWeight: 700,
            textAlign: 'left',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <FestiveThemeIllustration themeId={resolved.effectiveThemeId} size={24} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {currentModeLabel}
            </span>
          </span>
          <span style={{ fontSize: 12, color: resolved.effectivePalette.accentStrong, flexShrink: 0 }}>
            Pilih ▾
          </span>
        </button>

        {/* Quick actions */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
          <button
            type="button"
            className="festive-btn-soft"
            style={{ padding: '7px 12px', fontSize: 12 }}
            onClick={() => festiveActions.startPreview(resolved.activeEvent?.themeId ?? 'ramadan')}
          >
            Pratinjau Tema Event
          </button>
          <button
            type="button"
            className="festive-btn-soft"
            style={{ padding: '7px 12px', fontSize: 12 }}
            onClick={() => festiveActions.resetToDefault()}
          >
            Kembali ke Tema Default
          </button>
        </div>
      </div>

      {/* Warna Aksen (Otomatis menyesuaikan masing-masing tema event!) */}
      <div style={{ display: 'grid', gap: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <label style={{ fontSize: 13.5, fontWeight: 700, color: resolved.effectivePalette.text }}>
            Warna Aksen
          </label>
          <span style={{ fontSize: 11.5, color: resolved.effectivePalette.accentStrong, fontWeight: 700 }}>
            {settings.accentOverride ? 'Kustom Manual' : `Mengikuti ${activeDef.shortName}`}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {activeDef.swatches.map((hex) => {
            const selected = (settings.accentOverride ?? activeDef.palette.accent).toLowerCase() === hex.toLowerCase();
            return (
              <button
                key={hex}
                type="button"
                title={`Aksen ${hex}`}
                onClick={() =>
                  festiveActions.updateSettings({
                    accentOverride: hex.toLowerCase() === activeDef.palette.accent.toLowerCase() ? null : hex,
                  })
                }
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '9999px',
                  background: hex,
                  border: selected ? `3px solid ${resolved.effectivePalette.text}` : '2px solid rgba(148,163,184,0.45)',
                  cursor: 'pointer',
                  boxShadow: selected ? `0 0 0 3px ${resolved.effectivePalette.accentSoft}` : 'none',
                }}
              />
            );
          })}
          {settings.accentOverride && (
            <button
              type="button"
              className="festive-btn-soft"
              style={{ padding: '5px 10px', fontSize: 11.5 }}
              onClick={() => festiveActions.updateSettings({ accentOverride: null })}
            >
              Reset ke Aksen Tema
            </button>
          )}
        </div>
      </div>

      {/* Toggle Tema Otomatis */}
      <ToggleRow
        label="Aktifkan tema perayaan otomatis"
        desc="Menyesuaikan suasana & aksen otomatis berdasarkan kalender event Asia/Jakarta"
        checked={settings.autoEnabled}
        onChange={(v) => festiveActions.setAutoEnabled(v)}
      />

      {/* Kontrol Animasi & Aksesibilitas (mempertahankan opsi familiar dari Pengaturan sebelumnya) */}
      <div style={{ display: 'grid', gap: 8, paddingTop: 4, borderTop: `1px solid ${resolved.effectivePalette.border}` }}>
        <ToggleRow
          label="Aktifkan animasi halus"
          checked={settings.enableAnimations}
          onChange={(v) => festiveActions.updateSettings({ enableAnimations: v })}
        />
        <ToggleRow
          label="Tampilkan dekorasi & ornamen event"
          checked={settings.showDecorations}
          onChange={(v) => festiveActions.updateSettings({ showDecorations: v })}
        />
        <ToggleRow
          label="Mode kurangi animasi (Reduced Motion)"
          checked={settings.reducedMotion}
          onChange={(v) => festiveActions.updateSettings({ reducedMotion: v })}
        />
        <ToggleRow
          label="Ikuti preferensi aksesibilitas perangkat"
          checked={settings.followDeviceAccessibility}
          onChange={(v) => festiveActions.updateSettings({ followDeviceAccessibility: v })}
        />
      </div>

      {/* Intensitas Gerak */}
      <div style={{ display: 'grid', gap: 6 }}>
        <label htmlFor="festive-intensity-select" style={{ fontSize: 13.5, fontWeight: 700, color: resolved.effectivePalette.text }}>
          Intensitas Gerak
        </label>
        <select
          id="festive-intensity-select"
          value={settings.motionIntensity}
          onChange={(e) => festiveActions.updateSettings({ motionIntensity: e.target.value as MotionIntensity })}
          style={{
            width: '100%',
            padding: '11px 14px',
            borderRadius: 14,
            border: `1.5px solid ${resolved.effectivePalette.border}`,
            background: resolved.effectivePalette.surface,
            color: resolved.effectivePalette.text,
            fontSize: 13.5,
            fontWeight: 600,
          }}
        >
          <option value="low">Ringan (Hemat Baterai)</option>
          <option value="normal">Normal</option>
          <option value="high">Meriah</option>
        </select>
      </div>

      {/* Pengaturan Tampilan Musiman */}
      <div style={{ display: 'grid', gap: 8, paddingTop: 4, borderTop: `1px solid ${resolved.effectivePalette.border}` }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: resolved.effectivePalette.text }}>
          Tampilan Musiman &amp; Ramadan
        </div>
        <ToggleRow
          label="Tampilkan banner ucapan di Dashboard"
          checked={settings.showBanner}
          onChange={(v) => festiveActions.updateSettings({ showBanner: v })}
        />
        <ToggleRow
          label="Tampilkan ornamen kecil di Header"
          checked={settings.showHeaderOrnament}
          onChange={(v) => festiveActions.updateSettings({ showHeaderOrnament: v })}
        />
        <ToggleRow
          label="Ornamen tematik pada empty state"
          checked={settings.showEmptyStateOrnaments}
          onChange={(v) => festiveActions.updateSettings({ showEmptyStateOrnaments: v })}
        />
        <ToggleRow
          label="Notifikasi ucapan event harian"
          checked={settings.showNotifications}
          onChange={(v) => festiveActions.updateSettings({ showNotifications: v })}
        />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginTop: 2 }}>
          <span style={{ fontSize: 12.5, fontWeight: 600 }}>Suasana Tema Ramadan:</span>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {(['auto', 'day', 'dusk', 'night'] as RamadanAmbience[]).map((amb) => (
              <button
                key={amb}
                type="button"
                onClick={() => festiveActions.updateSettings({ ramadanAmbience: amb })}
                className={settings.ramadanAmbience === amb ? 'festive-btn-primary' : 'festive-btn-soft'}
                style={{ padding: '4px 10px', fontSize: 11.5 }}
              >
                {amb === 'auto' ? 'Otomatis' : amb === 'day' ? 'Siang' : amb === 'dusk' ? 'Senja' : 'Malam'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Pengaturan Durasi Tema Global */}
      <div style={{ display: 'grid', gap: 8, paddingTop: 4, borderTop: `1px solid ${resolved.effectivePalette.border}` }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: resolved.effectivePalette.text }}>
          Durasi Aktif Tema Event (Global)
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <label style={{ display: 'grid', gap: 4, fontSize: 12, fontWeight: 600 }}>
            Tambahan hari sebelum (H-)
            <input
              type="number"
              min={0}
              max={7}
              value={settings.globalLeadDaysOffset}
              onChange={(e) =>
                festiveActions.updateSettings({ globalLeadDaysOffset: Math.max(0, Math.min(7, Number(e.target.value) || 0)) })
              }
              style={{
                padding: '8px 10px',
                borderRadius: 12,
                border: `1.5px solid ${resolved.effectivePalette.border}`,
                background: resolved.effectivePalette.surface,
                color: resolved.effectivePalette.text,
              }}
            />
          </label>
          <label style={{ display: 'grid', gap: 4, fontSize: 12, fontWeight: 600 }}>
            Tambahan hari sesudah (H+)
            <input
              type="number"
              min={0}
              max={7}
              value={settings.globalTrailDaysOffset}
              onChange={(e) =>
                festiveActions.updateSettings({ globalTrailDaysOffset: Math.max(0, Math.min(7, Number(e.target.value) || 0)) })
              }
              style={{
                padding: '8px 10px',
                borderRadius: 12,
                border: `1.5px solid ${resolved.effectivePalette.border}`,
                background: resolved.effectivePalette.surface,
                color: resolved.effectivePalette.text,
              }}
            />
          </label>
        </div>
        <div style={{ fontSize: 11.5, color: resolved.effectivePalette.textMuted }}>
          Badge perayaan terbuka: <strong>{badges.unlockedIds.length}</strong> / {FESTIVE_BADGE_LIST.length}. Pengaturan per-event tersedia di Kalender Event.
        </div>
      </div>

      {/* Modal Radio Sheet Mode Tema */}
      {pickerOpen && (
        <div className="festive-modal-backdrop" onClick={() => setPickerOpen(false)}>
          <div className="festive-modal-card" role="listbox" aria-label="Pilih Mode Tema" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Pilih Mode Tema</h3>
                <p style={{ margin: '2px 0 0', fontSize: 12, opacity: 0.78 }}>
                  Warna aksen otomatis menyesuaikan masing-masing tema.
                </p>
              </div>
              <button
                type="button"
                className="festive-btn-soft"
                style={{ padding: '6px 11px', fontSize: 12.5 }}
                onClick={() => setPickerOpen(false)}
              >
                Selesai
              </button>
            </div>

            <div style={{ display: 'grid', gap: 14 }}>
              {MODE_GROUPS.map((group) => (
                <div key={group.title}>
                  <div style={{ fontSize: 11.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.65, marginBottom: 6 }}>
                    {group.title}
                  </div>
                  <div style={{ display: 'grid', gap: 7 }}>
                    {group.items.map((item) => {
                      const selected = settings.mode === item.id;
                      const previewTarget = item.id === 'auto' ? null : item.id;
                      return (
                        <div key={item.id} className={`festive-picker-row ${selected ? 'is-selected' : ''}`} style={{ padding: '10px 12px' }}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={selected}
                            onClick={() => {
                              festiveActions.setMode(item.id);
                              setPickerOpen(false);
                            }}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 10,
                              flex: 1,
                              minWidth: 0,
                              border: 'none',
                              background: 'transparent',
                              color: 'inherit',
                              cursor: 'pointer',
                              textAlign: 'left',
                              padding: 0,
                            }}
                          >
                            <FestiveThemeIllustration
                              themeId={item.id === 'auto' ? (resolved.activeEvent?.themeId ?? 'default') : item.id}
                              size={30}
                            />
                            <div style={{ minWidth: 0, flex: 1 }}>
                              <div style={{ fontSize: 13.5, fontWeight: 800 }}>{item.name}</div>
                              <div style={{ fontSize: 11, opacity: 0.78, lineHeight: 1.3 }}>{item.tagline}</div>
                              <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
                                {item.swatches.slice(0, 4).map((sw) => (
                                  <span
                                    key={sw}
                                    style={{
                                      width: 11,
                                      height: 11,
                                      borderRadius: '9999px',
                                      background: sw,
                                      border: '1px solid rgba(15,23,42,0.12)',
                                    }}
                                  />
                                ))}
                              </div>
                            </div>
                          </button>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                            {previewTarget !== null && (
                              <button
                                type="button"
                                className="festive-btn-soft"
                                style={{ padding: '4px 8px', fontSize: 10.5 }}
                                onClick={() => {
                                  festiveActions.startPreview(previewTarget);
                                  setPickerOpen(false);
                                }}
                              >
                                Pratinjau
                              </button>
                            )}
                            <span
                              style={{
                                width: 20,
                                height: 20,
                                borderRadius: '9999px',
                                border: selected ? `6px solid ${resolved.effectivePalette.accentStrong}` : '2px solid #94a3b8',
                                boxSizing: 'border-box',
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

const ToggleRow: React.FC<{
  label: string;
  desc?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}> = ({ label, desc, checked, onChange }) => (
  <label
    style={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: 10,
      cursor: 'pointer',
      fontSize: 13.5,
      lineHeight: 1.35,
    }}
  >
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      style={{
        width: 18,
        height: 18,
        marginTop: 1,
        accentColor: 'var(--festive-accent-strong)',
        cursor: 'pointer',
        flexShrink: 0,
      }}
    />
    <span>
      <span style={{ fontWeight: 600, display: 'block' }}>{label}</span>
      {desc && <span style={{ fontSize: 11.5, opacity: 0.72, display: 'block', marginTop: 1 }}>{desc}</span>}
    </span>
  </label>
);
