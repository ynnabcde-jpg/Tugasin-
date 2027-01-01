import React, { useEffect, useMemo, useState } from 'react';
import {
  AngpaoSvg,
  BalineseOrnamentSvg,
  BalloonSvg,
  BatikFlowerSvg,
  ChristmasTreeSvg,
  CloudSvg,
  CrescentMoonSvg,
  CuteBatSvg,
  FanousLanternSvg,
  FestiveThemeIllustration,
  FireworkSvg,
  GiftBoxSvg,
  GoldCoinSvg,
  HeartSvg,
  IndonesiaFlagSvg,
  KawaiiDragonSvg,
  KawaiiGhostSvg,
  KetupatSvg,
  LanternRedSvg,
  LeafSproutSvg,
  LotusSvg,
  MosqueSilhouetteSvg,
  OpenBookSvg,
  PencilSvg,
  PumpkinSvg,
  SparkleSvg,
} from './FestiveSvgs';
import { computeEffectiveMotion, formatDateId, getParticleCount } from './engine';
import { FESTIVE_BADGE_LIST, getFestiveThemeDef } from './themeRegistry';
import type { RamadanAmbience } from './types';
import { festiveActions, useFestiveStore } from './useFestiveStore';

function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : true
  );
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return isMobile;
}

function deterministicSeed(i: number, max: number, offset = 0): number {
  const x = Math.sin(i * 12.9898 + offset * 78.233) * 43758.5453;
  return (x - Math.floor(x)) * max;
}

export const FestiveOverlay: React.FC = () => {
  const { settings, resolved, ui } = useFestiveStore();
  const isMobile = useIsMobileViewport();
  const themeId = resolved.effectiveThemeId;
  const motion = computeEffectiveMotion(settings);

  // Subtle parallax pada scroll (ringan, transform-only via CSS custom properties)
  useEffect(() => {
    if (motion !== 'full' || !settings.showDecorations || themeId === 'nyepi') return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        const y = Math.min(20, window.scrollY * 0.03);
        document.documentElement.style.setProperty('--festive-py', `${-y}px`);
        raf = 0;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
      document.documentElement.style.setProperty('--festive-py', '0px');
    };
  }, [motion, settings.showDecorations, themeId]);

  const particleCount = useMemo(
    () => getParticleCount(themeId, settings.motionIntensity, isMobile),
    [themeId, settings.motionIntensity, isMobile]
  );

  const particles = useMemo(() => {
    return Array.from({ length: particleCount }).map((_, i) => ({
      id: i,
      left: `${(deterministicSeed(i, 94, 1) + 3).toFixed(1)}%`,
      delay: `${(-deterministicSeed(i, 9, 2)).toFixed(2)}s`,
      duration: `${(7 + deterministicSeed(i, 5, 3)).toFixed(2)}s`,
      drift: `${Math.round(deterministicSeed(i, 60, 4) - 30)}px`,
      size: 10 + Math.round(deterministicSeed(i, 12, 5)),
      colorIdx: i % 4,
    }));
  }, [particleCount]);

  if (!settings.showDecorations) return null;

  const p = resolved.effectivePalette;
  const confettiColors =
    themeId === 'independence-day'
      ? ['#dc4c55', '#ffffff', '#f28b8e', '#f5c451']
      : themeId === 'eid-al-fitr'
        ? ['#3eb48b', '#e4b343', '#86b89a', '#b8a9f5']
        : themeId === 'christmas'
          ? ['#49b092', '#df626a', '#dab257', '#ffffff']
          : [p.accent, p.secondary, p.tertiary, '#f5c451'];

  return (
    <div className="festive-ambient-layer" aria-hidden="true">
      <div className="festive-parallax-group">
        {/* === DEFAULT THEME === */}
        {themeId === 'default' && (
          <>
            <div className="festive-anim-float" style={{ position: 'absolute', top: 82, left: '5%', opacity: 0.36 }}>
              <SparkleSvg size={18} color="#60a5fa" />
            </div>
            <div className="festive-anim-sparkle" style={{ position: 'absolute', top: 150, right: '6%', opacity: 0.34 }}>
              <SparkleSvg size={22} color="#a78bfa" />
            </div>
            <div className="festive-anim-float" style={{ position: 'absolute', bottom: 110, right: '10%', opacity: 0.25 }}>
              <SparkleSvg size={16} color="#f9a8d4" />
            </div>
          </>
        )}

        {/* === NEW YEAR === */}
        {themeId === 'new-year' && (
          <>
            <div className="festive-anim-firework" style={{ position: 'absolute', top: 68, right: '4%' }}>
              <FireworkSvg size={isMobile ? 64 : 88} color1="#f5c451" color2="#b49cff" />
            </div>
            <div className="festive-anim-firework" style={{ position: 'absolute', top: 112, left: '3%', animationDelay: '-1.8s' }}>
              <FireworkSvg size={isMobile ? 54 : 74} color1="#f9a8d4" color2="#5ea8ff" />
            </div>
            <div className="festive-anim-float" style={{ position: 'absolute', bottom: 96, left: '3%', opacity: 0.72 }}>
              <BalloonSvg size={isMobile ? 34 : 44} color="#b49cff" />
            </div>
            <div className="festive-anim-float" style={{ position: 'absolute', bottom: 120, right: '3%', opacity: 0.72, animationDelay: '-1.4s' }}>
              <BalloonSvg size={isMobile ? 32 : 42} color="#f9a8d4" />
            </div>
            <div
              style={{
                position: 'absolute',
                top: 76,
                left: '50%',
                transform: 'translateX(-50%)',
                fontWeight: 900,
                fontSize: isMobile ? 42 : 68,
                letterSpacing: '0.1em',
                color: '#5ea8ff',
                opacity: 0.08,
                whiteSpace: 'nowrap',
              }}
            >
              {resolved.jakartaYear}
            </div>
            {particles.map((pt) => (
              <span
                key={pt.id}
                className="festive-anim-confetti"
                style={
                  {
                    position: 'absolute',
                    top: -20,
                    left: pt.left,
                    width: pt.id % 3 === 0 ? 10 : 7,
                    height: pt.id % 3 === 0 ? 10 : 12,
                    borderRadius: pt.id % 2 === 0 ? '9999px' : '3px',
                    background: confettiColors[pt.colorIdx],
                    animationDuration: pt.duration,
                    animationDelay: pt.delay,
                    '--drift-x': pt.drift,
                  } as React.CSSProperties
                }
              />
            ))}
          </>
        )}

        {/* === CHINESE NEW YEAR === */}
        {themeId === 'chinese-new-year' && (
          <>
            <div className="festive-anim-sway" style={{ position: 'absolute', top: 48, left: '3%' }}>
              <LanternRedSvg size={isMobile ? 42 : 56} />
            </div>
            <div className="festive-anim-sway" style={{ position: 'absolute', top: 48, right: '3%', animationDelay: '-1.4s' }}>
              <LanternRedSvg size={isMobile ? 40 : 54} />
            </div>
            <div className="festive-anim-glide" style={{ position: 'absolute', top: isMobile ? 106 : 92, left: 0 }}>
              <KawaiiDragonSvg width={isMobile ? 84 : 112} />
            </div>
            <div className="festive-anim-cloud" style={{ position: 'absolute', top: 170, left: 0, opacity: 0.45 }}>
              <CloudSvg width={isMobile ? 86 : 120} fill="#fde7cb" />
            </div>
            <div className="festive-anim-float" style={{ position: 'absolute', bottom: 100, right: '4%', opacity: 0.72 }}>
              <AngpaoSvg size={isMobile ? 32 : 42} />
            </div>
            {particles.slice(0, isMobile ? 7 : 12).map((pt) => (
              <div
                key={pt.id}
                className="festive-anim-fall"
                style={
                  {
                    position: 'absolute',
                    top: -28,
                    left: pt.left,
                    animationDuration: pt.duration,
                    animationDelay: pt.delay,
                    '--drift-x': pt.drift,
                  } as React.CSSProperties
                }
              >
                <GoldCoinSvg size={pt.size + 4} />
              </div>
            ))}
          </>
        )}

        {/* === RAMADAN KAREEM === */}
        {themeId === 'ramadan' && (
          <>
            <div
              className="festive-anim-glow"
              style={{
                position: 'absolute',
                top: 52,
                right: '5%',
                filter: 'drop-shadow(0 0 18px rgba(243, 198, 94, 0.55))',
              }}
            >
              <CrescentMoonSvg size={isMobile ? 54 : 74} color="#f3c65e" />
            </div>
            <div className="festive-anim-sway" style={{ position: 'absolute', top: 52, left: '3%' }}>
              <FanousLanternSvg
                size={isMobile ? 36 : 46}
                color={resolved.effectiveAmbience === 'night' ? '#b8a8ff' : '#9f85f7'}
                glow="#f3c65e"
              />
            </div>
            <div className="festive-anim-sway" style={{ position: 'absolute', top: 56, left: isMobile ? '15%' : '9%', animationDelay: '-1.8s' }}>
              <FanousLanternSvg size={isMobile ? 28 : 34} color="#5ec4a5" glow="#f5c451" />
            </div>
            <div className="festive-anim-cloud" style={{ position: 'absolute', top: 120, left: 0, opacity: resolved.effectiveAmbience === 'night' ? 0.14 : 0.45 }}>
              <CloudSvg width={isMobile ? 96 : 138} fill={resolved.effectiveAmbience === 'night' ? '#9f85f7' : '#ffffff'} />
            </div>
            <div
              style={{
                position: 'absolute',
                top: 66,
                left: '50%',
                transform: 'translateX(-50%)',
                fontFamily: 'serif',
                fontSize: isMobile ? 20 : 28,
                color: resolved.effectiveAmbience === 'night' ? 'rgba(243,198,94,0.22)' : 'rgba(159,133,247,0.18)',
                whiteSpace: 'nowrap',
              }}
            >
              رمضان كريم
            </div>
            <div className="festive-anim-float" style={{ position: 'absolute', bottom: 112, left: '3%', opacity: 0.42 }}>
              <KetupatSvg size={28} />
            </div>
            <div
              style={{
                position: 'absolute',
                bottom: 58,
                left: '50%',
                transform: 'translateX(-50%)',
                opacity: resolved.effectiveAmbience === 'night' ? 0.55 : 0.25,
              }}
            >
              <MosqueSilhouetteSvg
                width={isMobile ? 220 : 320}
                color={resolved.effectiveAmbience === 'night' ? '#9f85f7' : '#5ec4a5'}
                windowColor="#f6d475"
              />
            </div>
            {particles.slice(0, isMobile ? 8 : 14).map((pt) => (
              <div
                key={pt.id}
                className="festive-anim-twinkle"
                style={{
                  position: 'absolute',
                  top: `${(6 + deterministicSeed(pt.id, 46, 7)).toFixed(1)}%`,
                  left: pt.left,
                  animationDelay: pt.delay,
                }}
              >
                <SparkleSvg size={pt.id % 2 === 0 ? 12 : 16} color={pt.id % 3 === 0 ? '#f3c65e' : '#b8a8ff'} />
              </div>
            ))}
          </>
        )}

        {/* === EID AL-FITR === */}
        {themeId === 'eid-al-fitr' && (
          <>
            <div className="festive-anim-sway" style={{ position: 'absolute', top: 48, left: '3%' }}>
              <KetupatSvg size={isMobile ? 42 : 54} />
            </div>
            <div className="festive-anim-sway" style={{ position: 'absolute', top: 48, right: '3%', animationDelay: '-1.5s' }}>
              <KetupatSvg size={isMobile ? 40 : 52} />
            </div>
            <div className="festive-anim-glow" style={{ position: 'absolute', top: 68, right: '14%', opacity: 0.65 }}>
              <CrescentMoonSvg size={isMobile ? 38 : 48} color="#e4b343" />
            </div>
            <div style={{ position: 'absolute', bottom: 58, left: '50%', transform: 'translateX(-50%)', opacity: 0.24 }}>
              <MosqueSilhouetteSvg width={isMobile ? 210 : 300} color="#3eb48b" windowColor="#e4b343" />
            </div>
            {particles.map((pt) => (
              <span
                key={pt.id}
                className="festive-anim-confetti"
                style={
                  {
                    position: 'absolute',
                    top: -18,
                    left: pt.left,
                    width: 8,
                    height: 11,
                    borderRadius: '3px',
                    background: confettiColors[pt.colorIdx],
                    animationDuration: pt.duration,
                    animationDelay: pt.delay,
                    '--drift-x': pt.drift,
                  } as React.CSSProperties
                }
              />
            ))}
          </>
        )}

        {/* === NYEPI (TENANG & MINIMAL) === */}
        {themeId === 'nyepi' && (
          <>
            <div className="festive-anim-cloud" style={{ position: 'absolute', top: 96, left: 0, opacity: 0.35, animationDuration: '52s' }}>
              <CloudSvg width={isMobile ? 105 : 150} fill="#ffffff" />
            </div>
            <div className="festive-anim-glow" style={{ position: 'absolute', bottom: 72, left: '50%', transform: 'translateX(-50%)', opacity: 0.38 }}>
              <BalineseOrnamentSvg width={isMobile ? 130 : 180} />
            </div>
          </>
        )}

        {/* === VESAK === */}
        {themeId === 'vesak' && (
          <>
            <div className="festive-anim-glow" style={{ position: 'absolute', bottom: 78, right: '5%', opacity: 0.6 }}>
              <LotusSvg size={isMobile ? 64 : 84} />
            </div>
            <div className="festive-anim-float" style={{ position: 'absolute', top: 84, left: '4%', opacity: 0.55 }}>
              <LotusSvg size={isMobile ? 48 : 62} />
            </div>
            {particles.slice(0, isMobile ? 6 : 10).map((pt) => (
              <span
                key={pt.id}
                className="festive-anim-fall"
                style={
                  {
                    position: 'absolute',
                    top: -18,
                    left: pt.left,
                    width: 12,
                    height: 8,
                    borderRadius: '9999px 0 9999px 0',
                    background: pt.id % 2 === 0 ? '#fbcfe8' : '#fde68a',
                    animationDuration: pt.duration,
                    animationDelay: pt.delay,
                    '--drift-x': pt.drift,
                  } as React.CSSProperties
                }
              />
            ))}
          </>
        )}

        {/* === INDEPENDENCE DAY === */}
        {themeId === 'independence-day' && (
          <>
            <div className="festive-anim-wave" style={{ position: 'absolute', top: 56, left: '3%' }}>
              <IndonesiaFlagSvg size={isMobile ? 48 : 66} />
            </div>
            <div className="festive-anim-wave" style={{ position: 'absolute', top: 56, right: '3%', animationDelay: '-1.3s' }}>
              <IndonesiaFlagSvg size={isMobile ? 44 : 60} />
            </div>
            <div className="festive-anim-float" style={{ position: 'absolute', bottom: 100, left: '4%', opacity: 0.72 }}>
              <BalloonSvg size={isMobile ? 32 : 42} color="#dc4c55" />
            </div>
            <div className="festive-anim-float" style={{ position: 'absolute', bottom: 112, right: '4%', opacity: 0.72, animationDelay: '-1.2s' }}>
              <BalloonSvg size={isMobile ? 30 : 40} color="#ffffff" />
            </div>
            {particles.map((pt) => (
              <span
                key={pt.id}
                className="festive-anim-confetti"
                style={
                  {
                    position: 'absolute',
                    top: -18,
                    left: pt.left,
                    width: 9,
                    height: 11,
                    borderRadius: '2px',
                    background: confettiColors[pt.colorIdx],
                    border: confettiColors[pt.colorIdx] === '#ffffff' ? '1px solid #f0b8bc' : 'none',
                    animationDuration: pt.duration,
                    animationDelay: pt.delay,
                    '--drift-x': pt.drift,
                  } as React.CSSProperties
                }
              />
            ))}
          </>
        )}

        {/* === HALLOWEEN KAWAII === */}
        {themeId === 'halloween' && (
          <>
            <div className="festive-anim-float" style={{ position: 'absolute', top: 76, right: '5%' }}>
              <KawaiiGhostSvg size={isMobile ? 46 : 60} />
            </div>
            <div className="festive-anim-sway" style={{ position: 'absolute', bottom: 92, left: '4%' }}>
              <PumpkinSvg size={isMobile ? 44 : 58} />
            </div>
            <div className="festive-anim-flap" style={{ position: 'absolute', top: 132, left: '12%' }}>
              <CuteBatSvg width={isMobile ? 40 : 52} />
            </div>
            <div className="festive-anim-flap" style={{ position: 'absolute', top: 96, right: '18%', animationDelay: '-2.2s' }}>
              <CuteBatSvg width={isMobile ? 34 : 44} />
            </div>
            <div className="festive-anim-cloud" style={{ position: 'absolute', bottom: 68, left: 0, opacity: 0.35 }}>
              <CloudSvg width={150} fill="#e9d8fd" />
            </div>
            {particles.slice(0, 6).map((pt) => (
              <div
                key={pt.id}
                className="festive-anim-sparkle"
                style={{ position: 'absolute', top: `${14 + pt.id * 11}%`, left: pt.left, animationDelay: pt.delay }}
              >
                <SparkleSvg size={14} color={pt.id % 2 === 0 ? '#9c7be8' : '#ebc85b'} />
              </div>
            ))}
          </>
        )}

        {/* === CHRISTMAS === */}
        {themeId === 'christmas' && (
          <>
            <div className="festive-anim-float" style={{ position: 'absolute', bottom: 82, right: '4%', opacity: 0.85 }}>
              <ChristmasTreeSvg size={isMobile ? 54 : 74} />
            </div>
            <div className="festive-anim-pop" style={{ position: 'absolute', bottom: 86, left: '4%', opacity: 0.8 }}>
              <GiftBoxSvg size={isMobile ? 36 : 48} />
            </div>
            <div className="festive-anim-twinkle" style={{ position: 'absolute', top: 68, left: '6%' }}>
              <SparkleSvg size={22} color="#dab257" />
            </div>
            <div className="festive-anim-twinkle" style={{ position: 'absolute', top: 72, right: '7%', animationDelay: '-1.2s' }}>
              <SparkleSvg size={20} color="#df626a" />
            </div>
            {particles.map((pt) => (
              <span
                key={pt.id}
                className="festive-anim-snow"
                style={
                  {
                    position: 'absolute',
                    top: -16,
                    left: pt.left,
                    width: pt.id % 3 === 0 ? 9 : 6,
                    height: pt.id % 3 === 0 ? 9 : 6,
                    borderRadius: '9999px',
                    background: '#ffffff',
                    boxShadow: '0 0 8px rgba(255,255,255,0.9)',
                    animationDuration: pt.duration,
                    animationDelay: pt.delay,
                    '--drift-x': pt.drift,
                  } as React.CSSProperties
                }
              />
            ))}
          </>
        )}

        {/* === VALENTINE === */}
        {themeId === 'valentine' && (
          <>
            {particles.slice(0, isMobile ? 8 : 14).map((pt) => (
              <div
                key={pt.id}
                className="festive-anim-fall"
                style={
                  {
                    position: 'absolute',
                    top: -26,
                    left: pt.left,
                    animationDuration: pt.duration,
                    animationDelay: pt.delay,
                    '--drift-x': pt.drift,
                    opacity: 0.65,
                  } as React.CSSProperties
                }
              >
                <HeartSvg size={pt.size + 4} color={pt.id % 2 === 0 ? '#ea75a3' : '#b394f4'} />
              </div>
            ))}
          </>
        )}

        {/* === TEACHER DAY === */}
        {themeId === 'teacher-day' && (
          <>
            <div className="festive-anim-book" style={{ position: 'absolute', bottom: 92, right: '4%', opacity: 0.65 }}>
              <OpenBookSvg size={isMobile ? 54 : 72} />
            </div>
            <div className="festive-anim-sway" style={{ position: 'absolute', top: 88, left: '4%', opacity: 0.6 }}>
              <PencilSvg size={isMobile ? 34 : 44} />
            </div>
            {particles.slice(0, 6).map((pt) => (
              <div key={pt.id} className="festive-anim-sparkle" style={{ position: 'absolute', top: `${12 + pt.id * 12}%`, left: pt.left }}>
                <SparkleSvg size={15} color="#e8b83d" />
              </div>
            ))}
          </>
        )}

        {/* === KARTINI DAY === */}
        {themeId === 'kartini-day' && (
          <>
            <div className="festive-anim-float" style={{ position: 'absolute', bottom: 94, right: '4%', opacity: 0.62 }}>
              <BatikFlowerSvg size={isMobile ? 48 : 66} />
            </div>
            {particles.slice(0, isMobile ? 6 : 10).map((pt) => (
              <div
                key={pt.id}
                className="festive-anim-fall"
                style={
                  {
                    position: 'absolute',
                    top: -24,
                    left: pt.left,
                    animationDuration: pt.duration,
                    animationDelay: pt.delay,
                    '--drift-x': pt.drift,
                    opacity: 0.65,
                  } as React.CSSProperties
                }
              >
                <BatikFlowerSvg size={pt.size + 6} color={pt.id % 2 === 0 ? '#dc7fa4' : '#d8aa49'} />
              </div>
            ))}
          </>
        )}

        {/* === BONUS: EARTH, EDUCATION, HOLIDAY === */}
        {themeId === 'earth-nature' && (
          <>
            <div className="festive-anim-cloud" style={{ position: 'absolute', top: 88, left: 0, opacity: 0.5 }}>
              <CloudSvg width={120} fill="#ffffff" />
            </div>
            <div className="festive-anim-float" style={{ position: 'absolute', bottom: 94, right: '4%', opacity: 0.65 }}>
              <LeafSproutSvg size={isMobile ? 44 : 58} />
            </div>
          </>
        )}
        {themeId === 'education-spirit' && (
          <>
            <div className="festive-anim-book" style={{ position: 'absolute', bottom: 92, right: '4%', opacity: 0.58 }}>
              <OpenBookSvg size={isMobile ? 48 : 62} color="#4a90e2" />
            </div>
            <div className="festive-anim-sparkle" style={{ position: 'absolute', top: 96, left: '5%', opacity: 0.6 }}>
              <SparkleSvg size={20} color="#eab308" />
            </div>
          </>
        )}
        {themeId === 'holiday-sparkle' && (
          <>
            {particles.slice(0, isMobile ? 8 : 14).map((pt) => (
              <span
                key={pt.id}
                className="festive-anim-confetti"
                style={
                  {
                    position: 'absolute',
                    top: -18,
                    left: pt.left,
                    width: 8,
                    height: 10,
                    borderRadius: '9999px',
                    background: confettiColors[pt.colorIdx],
                    animationDuration: pt.duration,
                    animationDelay: pt.delay,
                    '--drift-x': pt.drift,
                  } as React.CSSProperties
                }
              />
            ))}
          </>
        )}
      </div>

      {/* Interactive Confetti Burst */}
      {ui.confettiBurstKey > 0 && motion !== 'off' && (
        <div key={ui.confettiBurstKey} style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9970 }}>
          {Array.from({ length: isMobile ? 16 : 28 }).map((_, i) => {
            const angle = (i / (isMobile ? 16 : 28)) * Math.PI * 2;
            const dist = 90 + deterministicSeed(i, 120, ui.confettiBurstKey);
            return (
              <span
                key={i}
                style={
                  {
                    position: 'absolute',
                    top: '45%',
                    left: '50%',
                    width: 9,
                    height: 9,
                    borderRadius: i % 2 === 0 ? '9999px' : '2px',
                    background: confettiColors[i % confettiColors.length],
                    animation: 'festiveBurst 0.95s ease-out forwards',
                    '--bx': `${Math.round(Math.cos(angle) * dist)}px`,
                    '--by': `${Math.round(Math.sin(angle) * dist - 40)}px`,
                  } as React.CSSProperties
                }
              />
            );
          })}
        </div>
      )}

      {ui.isTransitioning && motion !== 'off' && <div className="festive-theme-veil" />}
    </div>
  );
};

export const FestiveHeaderOrnament: React.FC = () => {
  const { settings, resolved } = useFestiveStore();
  if (!settings.showHeaderOrnament || !settings.showDecorations || resolved.effectiveThemeId === 'default') return null;
  return (
    <div className="festive-header-ornament" aria-hidden="true">
      <FestiveThemeIllustration themeId={resolved.effectiveThemeId} size={22} className="festive-anim-sway" />
    </div>
  );
};

export const FestiveHeaderTriggerIcon: React.FC = () => {
  const { resolved } = useFestiveStore();
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} title={`Tema: ${getFestiveThemeDef(resolved.effectiveThemeId).name}`}>
      <FestiveThemeIllustration themeId={resolved.effectiveThemeId} size={20} />
    </span>
  );
};

export const FestiveBanner: React.FC = () => {
  const { settings, resolved } = useFestiveStore();
  const themeId = resolved.effectiveThemeId;
  const def = getFestiveThemeDef(themeId);
  const bannerKey = `${themeId}:${resolved.activeEvent?.id ?? 'manual'}:${resolved.jakartaToday}`;

  if (!settings.showBanner) return null;
  if (settings.dismissedBannerKey === bannerKey && resolved.source !== 'preview') return null;
  // Di mode default murni tanpa event aktif & bukan preview, jangan penuhi dashboard
  if (themeId === 'default' && !resolved.activeEvent) return null;

  const isRamadan = themeId === 'ramadan';
  const rInfo = resolved.ramadanInfo;

  return (
    <div
      className="festive-glass-card festive-anim-pop"
      data-festive-banner="true"
      style={{
        padding: '14px 16px',
        marginBottom: 14,
        background: `linear-gradient(135deg, ${resolved.effectivePalette.surface} 0%, ${resolved.effectivePalette.accentSoft} 100%)`,
        borderColor: resolved.effectivePalette.border,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div
          className={def.calmMode ? 'festive-anim-glow' : 'festive-anim-float'}
          style={{
            flexShrink: 0,
            width: 58,
            height: 58,
            borderRadius: 18,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(255,255,255,0.68)',
            border: `1px solid ${resolved.effectivePalette.border}`,
          }}
        >
          <FestiveThemeIllustration themeId={themeId} size={44} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 3 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 9999,
                background: resolved.effectivePalette.accent,
                color: resolved.effectivePalette.accentContrast,
              }}
            >
              {resolved.activeEvent && resolved.source === 'auto'
                ? resolved.activeEvent.name
                : def.name}
            </span>
            {resolved.source === 'preview' && (
              <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 9999, background: '#fde68a', color: '#713f12' }}>
                PRATINJAU
              </span>
            )}
          </div>
          <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.4, fontWeight: 600, color: resolved.effectivePalette.text }}>
            {resolved.activeEvent && resolved.source === 'auto'
              ? resolved.activeEvent.greeting
              : def.greeting}
          </p>
        </div>
        <button
          type="button"
          aria-label="Tutup banner tema"
          onClick={() => festiveActions.dismissBanner(bannerKey)}
          style={{
            alignSelf: 'flex-start',
            border: 'none',
            background: 'transparent',
            color: resolved.effectivePalette.textMuted,
            cursor: 'pointer',
            fontSize: 16,
            padding: 4,
            lineHeight: 1,
          }}
        >
          ×
        </button>
      </div>

      {/* Fitur Khusus Ramadan: Countdown Idulfitri, Progress Indicator, & Suasana Siang/Malam */}
      {isRamadan && rInfo && (
        <div
          style={{
            marginTop: 12,
            padding: '10px 12px',
            borderRadius: 14,
            background: resolved.effectivePalette.surfaceSoft,
            border: `1px solid ${resolved.effectivePalette.border}`,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, fontWeight: 700, marginBottom: 6, gap: 8, flexWrap: 'wrap' }}>
            <span>
              {rInfo.isRamadan
                ? `Progres Ramadan: Hari ke-${rInfo.dayNumber} dari ${rInfo.totalDays}`
                : `Menuju Ramadan & Idulfitri`}
            </span>
            <span style={{ color: resolved.effectivePalette.accentStrong }}>
              {rInfo.daysToEid > 0 ? `${rInfo.daysToEid} hari menuju Idulfitri` : 'Idulfitri tiba!'}
            </span>
          </div>
          <div style={{ width: '100%', height: 8, borderRadius: 9999, background: 'rgba(148,163,184,0.28)', overflow: 'hidden' }}>
            <div
              style={{
                width: `${rInfo.isRamadan ? rInfo.progressPercent : 8}%`,
                height: '100%',
                borderRadius: 9999,
                background: `linear-gradient(90deg, ${resolved.effectivePalette.accent}, ${resolved.effectivePalette.tertiary})`,
                transition: 'width 0.5s ease',
              }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11, color: resolved.effectivePalette.textMuted }}>Suasana:</span>
            {(['auto', 'day', 'dusk', 'night'] as RamadanAmbience[]).map((amb) => (
              <button
                key={amb}
                type="button"
                onClick={() => festiveActions.updateSettings({ ramadanAmbience: amb })}
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  padding: '3px 9px',
                  borderRadius: 9999,
                  border: `1px solid ${settings.ramadanAmbience === amb ? resolved.effectivePalette.accentStrong : resolved.effectivePalette.border}`,
                  background: settings.ramadanAmbience === amb ? resolved.effectivePalette.accentSoft : 'transparent',
                  color: resolved.effectivePalette.text,
                  cursor: 'pointer',
                }}
              >
                {amb === 'auto' ? 'Otomatis' : amb === 'day' ? 'Siang' : amb === 'dusk' ? 'Senja' : 'Malam'}
              </button>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
        <button
          type="button"
          className="festive-btn-primary"
          style={{ padding: '7px 13px', fontSize: 12 }}
          onClick={() => festiveActions.openGreetingModal(themeId, resolved.activeEvent)}
        >
          {def.interactiveLabel || 'Buka Kartu Ucapan'}
        </button>
        <button
          type="button"
          className="festive-btn-soft"
          style={{ padding: '7px 12px', fontSize: 12 }}
          onClick={() => festiveActions.setCalendarModalOpen(true)}
        >
          Kalender Event
        </button>
        {resolved.upcomingEvents[0] && !resolved.activeEvent && (
          <span style={{ fontSize: 11.5, color: resolved.effectivePalette.textMuted }}>
            Berikutnya: <strong>{resolved.upcomingEvents[0].shortName}</strong> ({resolved.upcomingEvents[0].daysUntil} hari lagi)
          </span>
        )}
      </div>
    </div>
  );
};

export const FestiveEmptyState: React.FC<{
  title?: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, subtitle, actionLabel, onAction }) => {
  const { settings, resolved } = useFestiveStore();
  const def = getFestiveThemeDef(resolved.effectiveThemeId);
  return (
    <div
      className="festive-glass-card festive-anim-fade"
      style={{ padding: '24px 18px', textAlign: 'center', marginTop: 10 }}
    >
      {settings.showEmptyStateOrnaments && (
        <div className={def.calmMode ? 'festive-anim-glow' : 'festive-anim-float'} style={{ display: 'inline-flex', marginBottom: 10 }}>
          <FestiveThemeIllustration themeId={resolved.effectiveThemeId} size={64} />
        </div>
      )}
      <h4 style={{ margin: '0 0 6px', fontSize: 15.5, fontWeight: 800, color: resolved.effectivePalette.text }}>
        {title || def.emptyStateTitle}
      </h4>
      <p style={{ margin: '0 auto 12px', maxWidth: 340, fontSize: 13, color: resolved.effectivePalette.textMuted, lineHeight: 1.45 }}>
        {subtitle || def.emptyStateSubtitle}
      </p>
      {actionLabel && onAction && (
        <button type="button" className="festive-btn-primary" style={{ padding: '8px 16px', fontSize: 12.5 }} onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export const FestiveBadgeShowcase: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { badges, resolved } = useFestiveStore();
  const items = compact ? FESTIVE_BADGE_LIST.slice(0, 6) : FESTIVE_BADGE_LIST;
  const unlockedCount = badges.unlockedIds.length;

  return (
    <div
      className="festive-glass-card"
      data-festive-badges="true"
      style={{ padding: compact ? '14px' : '18px', marginTop: 14, marginBottom: 14 }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: compact ? 14.5 : 16, fontWeight: 800, color: resolved.effectivePalette.text }}>
            Badge Event & Perayaan
          </h3>
          <p style={{ margin: '2px 0 0', fontSize: 12, color: resolved.effectivePalette.textMuted }}>
            {unlockedCount} dari {FESTIVE_BADGE_LIST.length} badge tematik terbuka
          </p>
        </div>
        {compact && (
          <button
            type="button"
            className="festive-btn-soft"
            style={{ padding: '5px 10px', fontSize: 11.5 }}
            onClick={() => festiveActions.setCalendarModalOpen(true)}
          >
            Lihat Event
          </button>
        )}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: compact ? 'repeat(auto-fill, minmax(120px, 1fr))' : 'repeat(auto-fill, minmax(150px, 1fr))',
          gap: 10,
        }}
      >
        {items.map((badge) => {
          const unlocked = badges.unlockedIds.includes(badge.id);
          return (
            <button
              key={badge.id}
              type="button"
              onClick={() => festiveActions.openGreetingModal(badge.themeId)}
              style={{
                padding: '10px',
                borderRadius: 16,
                border: `1.5px solid ${unlocked ? badge.accent : resolved.effectivePalette.border}`,
                background: unlocked ? resolved.effectivePalette.surface : resolved.effectivePalette.surfaceSoft,
                opacity: unlocked ? 1 : 0.72,
                textAlign: 'center',
                cursor: 'pointer',
                color: resolved.effectivePalette.text,
                transition: 'transform 0.18s ease',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 6, filter: unlocked ? 'none' : 'grayscale(0.7)' }}>
                <FestiveThemeIllustration themeId={badge.themeId} size={compact ? 32 : 40} />
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, lineHeight: 1.25 }}>{badge.title}</div>
              <div style={{ fontSize: 10.5, color: unlocked ? badge.accent : resolved.effectivePalette.textMuted, marginTop: 3, fontWeight: 600 }}>
                {unlocked ? 'Terbuka' : 'Ketuk rayakan'}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const FestivePreviewBar: React.FC = () => {
  const { ui } = useFestiveStore();
  if (!ui.previewThemeId) return null;
  const def = getFestiveThemeDef(ui.previewThemeId);
  return (
    <div className="festive-preview-bar" role="status" aria-live="polite">
      <FestiveThemeIllustration themeId={ui.previewThemeId} size={24} />
      <span style={{ fontSize: 12.5, fontWeight: 700 }}>Pratinjau: {def.name}</span>
      <button type="button" className="festive-btn-primary" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => festiveActions.applyPreview()}>
        Terapkan
      </button>
      <button type="button" className="festive-btn-soft" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => festiveActions.stopPreview()}>
        Batal
      </button>
    </div>
  );
};

export const FestiveGreetingModal: React.FC = () => {
  const { ui, resolved } = useFestiveStore();
  const [rewardMsg, setRewardMsg] = useState<string | null>(null);

  useEffect(() => {
    setRewardMsg(null);
  }, [ui.greetingModalThemeId]);

  if (!ui.greetingModalThemeId) return null;
  const def = getFestiveThemeDef(ui.greetingModalThemeId);
  const ev = ui.greetingModalEvent;

  const handleInteract = () => {
    const list = def.interactiveRewards;
    if (list && list.length > 0) {
      const idx = Math.floor(Math.random() * list.length);
      setRewardMsg(list[idx]);
    }
    if (!def.calmMode) festiveActions.triggerConfettiBurst();
  };

  return (
    <div className="festive-modal-backdrop" onClick={() => festiveActions.closeGreetingModal()}>
      <div className="festive-modal-card" style={{ maxWidth: 420, textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
        <div className={def.calmMode ? 'festive-anim-glow' : 'festive-anim-float'} style={{ display: 'inline-flex', marginBottom: 10 }}>
          <FestiveThemeIllustration themeId={ui.greetingModalThemeId} size={74} />
        </div>
        <h3 style={{ margin: '0 0 6px', fontSize: 20, fontWeight: 800 }}>
          {ev ? ev.name : def.cardTitle}
        </h3>
        <p style={{ margin: '0 0 12px', fontSize: 13.5, opacity: 0.85, lineHeight: 1.5 }}>
          {ev ? ev.greeting : def.cardMessage}
        </p>
        {ev && (
          <p style={{ margin: '0 0 12px', fontSize: 11.5, opacity: 0.72 }}>
            {formatDateId(ev.startDate)}
            {ev.endDate !== ev.startDate ? ` – ${formatDateId(ev.endDate)}` : ''}
          </p>
        )}
        {rewardMsg && (
          <div
            className="festive-anim-pop"
            style={{
              margin: '0 0 12px',
              padding: '10px 12px',
              borderRadius: 14,
              background: resolved.effectivePalette.accentSoft,
              border: `1px solid ${resolved.effectivePalette.border}`,
              fontSize: 12.5,
              fontWeight: 600,
              color: resolved.effectivePalette.text,
            }}
          >
            {rewardMsg}
          </div>
        )}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button type="button" className="festive-btn-primary" style={{ padding: '9px 16px', fontSize: 13 }} onClick={handleInteract}>
            {def.interactiveLabel || 'Rayakan!'}
          </button>
          <button type="button" className="festive-btn-soft" style={{ padding: '9px 14px', fontSize: 13 }} onClick={() => festiveActions.closeGreetingModal()}>
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

export const FestiveToast: React.FC = () => {
  const { ui } = useFestiveStore();
  if (!ui.toastMessage) return null;
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    if (/\/(login|register|masuk|daftar|auth)(\/|$)/i.test(window.location.pathname)) return null;
    const hasAppChrome = Boolean(document.querySelector('header, nav, aside'));
    if (!hasAppChrome && document.querySelector('input[type="password"]')) return null;
    const bodyTxt = document.body?.textContent || '';
    if (bodyTxt.includes('Coba Mode Tamu') && (bodyTxt.includes('Masuk ke TUGASIN!') || bodyTxt.includes('Daftar Akun'))) return null;
  }
  return (
    <div className="festive-toast" role="status" aria-live="polite">
      <FestiveThemeIllustration themeId={ui.toastMessage.themeId} size={32} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 800, lineHeight: 1.25 }}>{ui.toastMessage.title}</div>
        <div style={{ fontSize: 11.5, opacity: 0.82, lineHeight: 1.35, marginTop: 2 }}>{ui.toastMessage.body}</div>
      </div>
      <button
        type="button"
        aria-label="Tutup notifikasi"
        onClick={() => festiveActions.dismissToast()}
        style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 16, opacity: 0.7, color: 'inherit' }}
      >
        ×
      </button>
    </div>
  );
};
