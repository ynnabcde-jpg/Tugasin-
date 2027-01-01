import React, { useMemo, useState } from 'react';
import { FestiveThemeIllustration } from './FestiveSvgs';
import { CATEGORY_META, DAY_NAMES_SHORT_ID, MONTH_NAMES_ID, STATUS_HARI_LABEL } from './calendarData';
import {
  fetchCalendarPackFromUrl,
  formatCalendarPackExport,
  formatDateId,
  resolveEventsForYear,
  validateCalendarOverrideJson,
} from './engine';
import { getFestiveThemeDef } from './themeRegistry';
import type { EventCategory, ResolvedFestiveEvent } from './types';
import { festiveActions, useFestiveStore } from './useFestiveStore';

const ALL_CATEGORIES: Array<'Semua' | EventCategory> = [
  'Semua', 'Nasional', 'Keagamaan', 'Budaya', 'Internasional', 'Pendidikan', 'Hiburan', 'Musiman',
];

export const FestiveCalendarStrip: React.FC = () => {
  const { resolved } = useFestiveStore();
  const next = resolved.upcomingEvents[0];
  return (
    <div
      className="festive-glass-card"
      data-festive-calendar-strip="true"
      style={{
        padding: '12px 14px',
        marginBottom: 12,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        flexWrap: 'wrap',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        <FestiveThemeIllustration
          themeId={resolved.activeEvent?.themeId ?? next?.themeId ?? 'default'}
          size={34}
        />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 12.5, fontWeight: 800 }}>
            {resolved.activeEvent
              ? `Sedang Berlangsung: ${resolved.activeEvent.name}`
              : next
                ? `Berikutnya: ${next.name} (${next.daysUntil} hari lagi)`
                : 'Kalender Event Tahunan TUGASIN!'}
          </div>
          <div style={{ fontSize: 11.5, opacity: 0.78 }}>
            {resolved.activeEvent
              ? `${formatDateId(resolved.activeEvent.startDate)} • Tema otomatis tersedia`
              : next
                ? formatDateId(next.startDate)
                : 'Lihat hari besar & perayaan Januari–Desember'}
          </div>
        </div>
      </div>
      <button
        type="button"
        className="festive-btn-soft"
        style={{ padding: '7px 12px', fontSize: 12 }}
        onClick={() => festiveActions.setCalendarModalOpen(true)}
      >
        Kalender Event
      </button>
    </div>
  );
};

export const FestiveCalendarModal: React.FC = () => {
  const { settings, overridePack, resolved, ui } = useFestiveStore();
  const [tab, setTab] = useState<'bulanan' | 'tahunan' | 'update'>('bulanan');
  const [viewYear, setViewYear] = useState<number>(resolved.jakartaYear);
  const [viewMonth, setViewMonth] = useState<number>(() => Number(resolved.jakartaToday.split('-')[1]) - 1);
  const [selectedDayIso, setSelectedDayIso] = useState<string>(resolved.jakartaToday);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'Semua' | EventCategory>('Semua');
  const [detailEvent, setDetailEvent] = useState<ResolvedFestiveEvent | null>(null);
  const [jsonInput, setJsonInput] = useState('');
  const [remoteUrl, setRemoteUrl] = useState('');
  const [jsonStatus, setJsonStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  const yearEvents = useMemo(
    () => resolveEventsForYear(viewYear, settings, overridePack),
    [viewYear, settings, overridePack]
  );

  const eventsByDay = useMemo(() => {
    const map = new Map<string, ResolvedFestiveEvent[]>();
    for (const ev of yearEvents) {
      let cursor = ev.startDate;
      let guard = 0;
      while (cursor <= ev.endDate && guard < 60) {
        const list = map.get(cursor) ?? [];
        list.push(ev);
        map.set(cursor, list);
        const d = new Date(`${cursor}T00:00:00Z`);
        d.setUTCDate(d.getUTCDate() + 1);
        cursor = d.toISOString().slice(0, 10);
        guard += 1;
      }
    }
    return map;
  }, [yearEvents]);

  const monthCells = useMemo(() => {
    const firstDow = new Date(Date.UTC(viewYear, viewMonth, 1)).getUTCDay();
    const totalDays = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
    const cells: Array<{ iso: string | null; day: number | null }> = [];
    for (let i = 0; i < firstDow; i++) cells.push({ iso: null, day: null });
    const pad = (n: number) => String(n).padStart(2, '0');
    for (let d = 1; d <= totalDays; d++) {
      cells.push({ iso: `${viewYear}-${pad(viewMonth + 1)}-${pad(d)}`, day: d });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return yearEvents.filter((ev) => {
      if (catFilter !== 'Semua' && ev.category !== catFilter) return false;
      if (!q) return true;
      return ev.name.toLowerCase().includes(q) || ev.description.toLowerCase().includes(q) || ev.category.toLowerCase().includes(q);
    });
  }, [yearEvents, search, catFilter]);

  if (!ui.calendarModalOpen) return null;

  const selectedDayEvents = eventsByDay.get(selectedDayIso) ?? [];
  const nextUpcoming = resolved.upcomingEvents[0];

  const moveMonth = (delta: number) => {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m < 0) { m = 11; y -= 1; }
    if (m > 11) { m = 0; y += 1; }
    setViewMonth(m);
    setViewYear(y);
  };

  const handleApplyJson = () => {
    const res = validateCalendarOverrideJson(jsonInput);
    if (!res.ok || !res.pack) {
      setJsonStatus({ ok: false, msg: res.error || 'Format JSON tidak valid.' });
      return;
    }
    festiveActions.setCalendarOverridePack(res.pack);
    setJsonStatus({ ok: true, msg: 'Data kalender berhasil diperbarui & tersimpan secara lokal!' });
  };

  const handleFetchUrl = async () => {
    setJsonStatus({ ok: true, msg: 'Mengambil data kalender...' });
    const res = await fetchCalendarPackFromUrl(remoteUrl.trim());
    if (!res.ok || !res.pack) {
      setJsonStatus({ ok: false, msg: res.error || 'Gagal mengunduh JSON.' });
      return;
    }
    festiveActions.setCalendarOverridePack(res.pack);
    setJsonStatus({ ok: true, msg: 'Kalender berhasil disinkronkan dari URL!' });
  };

  const handleDownloadExport = () => {
    const content = formatCalendarPackExport(overridePack, viewYear);
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tugasin-kalender-event-${viewYear}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setJsonStatus({ ok: true, msg: `Template JSON ${viewYear} diunduh.` });
  };

  return (
    <div className="festive-modal-backdrop" onClick={() => festiveActions.setCalendarModalOpen(false)}>
      <div className="festive-modal-card" style={{ maxWidth: 680 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginBottom: 12 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800 }}>Kalender Event Tahunan</h2>
            <p style={{ margin: '2px 0 0', fontSize: 12, opacity: 0.78 }}>
              Acuan zona waktu: Asia/Jakarta • Hari ini: {formatDateId(resolved.jakartaToday)}
            </p>
          </div>
          <button
            type="button"
            className="festive-btn-soft"
            style={{ padding: '6px 11px', fontSize: 13 }}
            onClick={() => festiveActions.setCalendarModalOpen(false)}
          >
            Tutup
          </button>
        </div>

        {/* Highlight Event Aktif / Countdown */}
        <div
          style={{
            padding: '10px 12px',
            borderRadius: 16,
            background: resolved.effectivePalette.accentSoft,
            border: `1px solid ${resolved.effectivePalette.border}`,
            marginBottom: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ fontSize: 12.5 }}>
            {resolved.activeEvent ? (
              <>
                <strong style={{ color: resolved.effectivePalette.accentStrong }}>Sedang Berlangsung:</strong>{' '}
                {resolved.activeEvent.name}
              </>
            ) : nextUpcoming ? (
              <>
                <strong style={{ color: resolved.effectivePalette.accentStrong }}>Countdown Event Berikutnya:</strong>{' '}
                {nextUpcoming.name} — {nextUpcoming.daysUntil} hari lagi ({formatDateId(nextUpcoming.startDate)})
              </>
            ) : (
              'Tidak ada event mendatang terdeteksi.'
            )}
          </div>
          <button
            type="button"
            className="festive-btn-primary"
            style={{ padding: '5px 10px', fontSize: 11.5 }}
            onClick={() => festiveActions.startPreview((resolved.activeEvent ?? nextUpcoming)?.themeId ?? 'default')}
          >
            Pratinjau Tema
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
          {([
            ['bulanan', 'Kalender Bulanan'],
            ['tahunan', `Daftar Tahunan (${yearEvents.length})`],
            ['update', 'Perbarui JSON'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => { setTab(key); setDetailEvent(null); }}
              className={tab === key ? 'festive-btn-primary' : 'festive-btn-soft'}
              style={{ padding: '7px 12px', fontSize: 12 }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Detail Perayaan Panel */}
        {detailEvent && (
          <div
            className="festive-anim-pop"
            style={{
              padding: 14,
              borderRadius: 18,
              border: `1.5px solid ${resolved.effectivePalette.accent}`,
              background: resolved.effectivePalette.surfaceSoft,
              marginBottom: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              <FestiveThemeIllustration themeId={detailEvent.themeId} size={46} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15.5, fontWeight: 800 }}>{detailEvent.name}</div>
                <div style={{ fontSize: 11.5, opacity: 0.78 }}>
                  {formatDateId(detailEvent.startDate)}
                  {detailEvent.endDate !== detailEvent.startDate ? ` – ${formatDateId(detailEvent.endDate)}` : ''}
                  {' • '}{STATUS_HARI_LABEL[detailEvent.statusHari]} • {detailEvent.calendarSystem}
                </div>
              </div>
              <button type="button" onClick={() => setDetailEvent(null)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 18, color: 'inherit' }}>×</button>
            </div>
            <p style={{ margin: '0 0 8px', fontSize: 12.5, lineHeight: 1.45 }}>{detailEvent.description}</p>
            {detailEvent.verificationStatus === 'perlu_verifikasi_pemerintah' && (
              <p style={{ margin: '0 0 8px', fontSize: 11.5, padding: '6px 9px', borderRadius: 10, background: 'rgba(245,196,81,0.18)' }}>
                Catatan: Tanggal berbasis kalender {detailEvent.calendarSystem} (estimasi). {detailEvent.note || 'Sesuaikan dengan SKB 3 Menteri / Sidang Isbat Kemenag RI lewat tab Perbarui JSON.'}
              </p>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
              <button
                type="button"
                className="festive-btn-primary"
                style={{ padding: '6px 12px', fontSize: 12 }}
                onClick={() => festiveActions.startPreview(detailEvent.themeId)}
              >
                Pratinjau {getFestiveThemeDef(detailEvent.themeId).shortName}
              </button>
              <button
                type="button"
                className="festive-btn-soft"
                style={{ padding: '6px 12px', fontSize: 12 }}
                onClick={() => {
                  festiveActions.setEventOverride(detailEvent.id, { enabled: !detailEvent.enabled });
                  setDetailEvent({ ...detailEvent, enabled: !detailEvent.enabled });
                }}
              >
                {detailEvent.enabled ? 'Nonaktifkan Event' : 'Aktifkan Event'}
              </button>
              <label style={{ fontSize: 11.5, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                H-:
                <input
                  type="number"
                  min={0}
                  max={14}
                  value={settings.eventOverrides[detailEvent.id]?.leadDays ?? detailEvent.leadDays}
                  onChange={(e) => festiveActions.setEventOverride(detailEvent.id, { leadDays: Math.max(0, Math.min(14, Number(e.target.value) || 0)) })}
                  style={{ width: 46, padding: '3px 6px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 11.5 }}
                />
              </label>
              <label style={{ fontSize: 11.5, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                H+:
                <input
                  type="number"
                  min={0}
                  max={14}
                  value={settings.eventOverrides[detailEvent.id]?.trailDays ?? detailEvent.trailDays}
                  onChange={(e) => festiveActions.setEventOverride(detailEvent.id, { trailDays: Math.max(0, Math.min(14, Number(e.target.value) || 0)) })}
                  style={{ width: 46, padding: '3px 6px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 11.5 }}
                />
              </label>
            </div>
          </div>
        )}

        {/* TAB: BULANAN */}
        {tab === 'bulanan' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 8 }}>
              <button type="button" className="festive-btn-soft" style={{ padding: '6px 11px', fontSize: 12 }} onClick={() => moveMonth(-1)}>
                ← Sebelumnya
              </button>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <strong style={{ fontSize: 15 }}>{MONTH_NAMES_ID[viewMonth]}</strong>
                <select
                  aria-label="Pilih tahun"
                  value={viewYear}
                  onChange={(e) => setViewYear(Number(e.target.value))}
                  style={{ padding: '4px 8px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13, fontWeight: 700 }}
                >
                  {[2026, 2027, 2028, 2029, 2030, 2031].map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
              <button type="button" className="festive-btn-soft" style={{ padding: '6px 11px', fontSize: 12 }} onClick={() => moveMonth(1)}>
                Berikutnya →
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, textAlign: 'center', fontSize: 11, fontWeight: 700, opacity: 0.7, marginBottom: 4 }}>
              {DAY_NAMES_SHORT_ID.map((d) => <div key={d}>{d}</div>)}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, marginBottom: 12 }}>
              {monthCells.map((cell, idx) => {
                if (!cell.iso || !cell.day) return <div key={idx} />;
                const list = eventsByDay.get(cell.iso) ?? [];
                const isToday = cell.iso === resolved.jakartaToday;
                const isSelected = cell.iso === selectedDayIso;
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => setSelectedDayIso(cell.iso!)}
                    style={{
                      minHeight: 42,
                      padding: 4,
                      borderRadius: 12,
                      border: isSelected
                        ? `2px solid ${resolved.effectivePalette.accentStrong}`
                        : isToday
                          ? `1.5px solid ${resolved.effectivePalette.accent}`
                          : '1px solid rgba(148,163,184,0.22)',
                      background: isSelected ? resolved.effectivePalette.accentSoft : 'transparent',
                      color: 'inherit',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 3,
                    }}
                  >
                    <span style={{ fontSize: 12, fontWeight: isToday ? 800 : 600 }}>{cell.day}</span>
                    {list.length > 0 && (
                      <div style={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
                        {list.slice(0, 3).map((ev) => (
                          <span
                            key={ev.id}
                            style={{
                              width: 6,
                              height: 6,
                              borderRadius: '9999px',
                              background: CATEGORY_META[ev.category]?.color || '#60a5fa',
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>
              Event pada {formatDateId(selectedDayIso)}:
            </div>
            {selectedDayEvents.length === 0 ? (
              <p style={{ fontSize: 12, opacity: 0.72, margin: 0 }}>Tidak ada event khusus pada tanggal ini.</p>
            ) : (
              <div style={{ display: 'grid', gap: 8 }}>
                {selectedDayEvents.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    className="festive-picker-row"
                    onClick={() => setDetailEvent(ev)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <FestiveThemeIllustration themeId={ev.themeId} size={30} />
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{ev.name}</div>
                        <div style={{ fontSize: 11, opacity: 0.78 }}>
                          {STATUS_HARI_LABEL[ev.statusHari]} • {ev.category}
                        </div>
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: 10.5,
                        fontWeight: 700,
                        padding: '3px 8px',
                        borderRadius: 9999,
                        color: CATEGORY_META[ev.category]?.color,
                        background: CATEGORY_META[ev.category]?.bg,
                      }}
                    >
                      {ev.category}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB: TAHUNAN */}
        {tab === 'tahunan' && (
          <div>
            <input
              type="search"
              placeholder="Cari perayaan atau hari besar..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: 12,
                border: '1px solid #cbd5e1',
                fontSize: 13,
                marginBottom: 8,
                boxSizing: 'border-box',
              }}
            />
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 10 }}>
              {ALL_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCatFilter(cat)}
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '4px 9px',
                    borderRadius: 9999,
                    border: catFilter === cat ? `1.5px solid ${resolved.effectivePalette.accentStrong}` : '1px solid rgba(148,163,184,0.35)',
                    background: catFilter === cat ? resolved.effectivePalette.accentSoft : 'transparent',
                    color: 'inherit',
                    cursor: 'pointer',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div style={{ display: 'grid', gap: 7, maxHeight: 330, overflowY: 'auto', paddingRight: 4 }}>
              {filteredList.map((ev) => {
                const isActive = resolved.jakartaToday >= ev.windowStart && resolved.jakartaToday <= ev.windowEnd && ev.enabled;
                return (
                  <button key={`${ev.id}-${ev.startDate}`} type="button" className={`festive-picker-row ${isActive ? 'is-selected' : ''}`} onClick={() => setDetailEvent(ev)}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <FestiveThemeIllustration themeId={ev.themeId} size={28} />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{ev.name}</div>
                        <div style={{ fontSize: 11, opacity: 0.78 }}>
                          {formatDateId(ev.startDate)}
                          {ev.endDate !== ev.startDate ? ` – ${formatDateId(ev.endDate)}` : ''}
                          {' • '}{STATUS_HARI_LABEL[ev.statusHari]}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3, flexShrink: 0 }}>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          padding: '2px 7px',
                          borderRadius: 9999,
                          color: CATEGORY_META[ev.category]?.color,
                          background: CATEGORY_META[ev.category]?.bg,
                        }}
                      >
                        {ev.category}
                      </span>
                      {isActive && (
                        <span style={{ fontSize: 9.5, fontWeight: 800, color: resolved.effectivePalette.accentStrong }}>
                          Berlangsung
                        </span>
                      )}
                      {!ev.enabled && (
                        <span style={{ fontSize: 9.5, fontWeight: 700, opacity: 0.65 }}>Nonaktif</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB: UPDATE JSON */}
        {tab === 'update' && (
          <div style={{ display: 'grid', gap: 10 }}>
            <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.45, opacity: 0.85 }}>
              Perbarui tanggal kalender Hijriah, Imlek, Nyepi, Waisak, atau cuti bersama resmi pemerintah RI kapan saja tanpa mengubah kode aplikasi.
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="festive-btn-soft" style={{ padding: '7px 12px', fontSize: 12 }} onClick={handleDownloadExport}>
                Unduh Template JSON {viewYear}
              </button>
              <button
                type="button"
                className="festive-btn-soft"
                style={{ padding: '7px 12px', fontSize: 12 }}
                onClick={() => {
                  setJsonInput(formatCalendarPackExport(overridePack, viewYear));
                }}
              >
                Muat JSON Saat Ini
              </button>
              <button
                type="button"
                className="festive-btn-soft"
                style={{ padding: '7px 12px', fontSize: 12 }}
                onClick={() => {
                  festiveActions.setCalendarOverridePack(null);
                  setJsonStatus({ ok: true, msg: 'Override kalender direset ke database bawaan.' });
                }}
              >
                Reset ke Bawaan
              </button>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                type="url"
                placeholder="URL file JSON kalender (opsional, https://...)"
                value={remoteUrl}
                onChange={(e) => setRemoteUrl(e.target.value)}
                style={{ flex: 1, padding: '8px 10px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 12.5 }}
              />
              <button type="button" className="festive-btn-primary" style={{ padding: '8px 12px', fontSize: 12 }} onClick={handleFetchUrl}>
                Sinkron
              </button>
            </div>
            <textarea
              rows={7}
              placeholder='Tempel JSON pembaruan kalender di sini...'
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              style={{
                width: '100%',
                padding: 10,
                borderRadius: 12,
                border: '1px solid #cbd5e1',
                fontFamily: 'ui-monospace, SFMono-Regular, monospace',
                fontSize: 11.5,
                boxSizing: 'border-box',
              }}
            />
            <button type="button" className="festive-btn-primary" style={{ padding: '9px 14px', fontSize: 13 }} onClick={handleApplyJson}>
              Simpan Pembaruan Kalender
            </button>
            {jsonStatus && (
              <div style={{ fontSize: 12, fontWeight: 700, color: jsonStatus.ok ? '#15803d' : '#dc2626' }}>
                {jsonStatus.msg}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
