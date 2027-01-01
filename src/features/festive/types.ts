export type FestiveThemeId =
  | 'new-year'
  | 'chinese-new-year'
  | 'ramadan'
  | 'eid-al-fitr'
  | 'nyepi'
  | 'vesak'
  | 'independence-day'
  | 'halloween'
  | 'christmas'
  | 'valentine'
  | 'teacher-day'
  | 'kartini-day'
  | 'earth-nature'
  | 'education-spirit'
  | 'holiday-sparkle';

export type FestiveModeSelection = 'default' | 'auto' | FestiveThemeId;

export type LegacyThemeMode = 'light' | 'dark' | 'system';

export type MotionIntensity = 'low' | 'normal' | 'high';

export type RamadanAmbience = 'auto' | 'day' | 'dusk' | 'night';

export type EventCategory =
  | 'Nasional'
  | 'Keagamaan'
  | 'Budaya'
  | 'Internasional'
  | 'Pendidikan'
  | 'Hiburan'
  | 'Musiman';

export type EventDayStatus =
  | 'libur_nasional'
  | 'peringatan_nasional'
  | 'perayaan_keagamaan'
  | 'event_internasional'
  | 'budaya_hiburan'
  | 'musiman';

export type VerificationStatus = 'tetap' | 'perlu_verifikasi_pemerintah';

export type EventDateRule =
  | { type: 'fixed'; month: number; day: number; endMonth?: number; endDay?: number }
  | { type: 'nth-weekday'; month: number; weekday: number; nth: number; durationDays?: number }
  | { type: 'black-friday' }
  | { type: 'yearly-map'; dates: Record<number, { start: string; end: string }>; hijriFallback?: { month: number; day: number; durationDays?: number } };

export interface FestiveEventDefinition {
  id: string;
  name: string;
  shortName: string;
  monthHint: number;
  category: EventCategory;
  statusHari: EventDayStatus;
  themeId: FestiveThemeId;
  priority: number;
  leadDays: number;
  trailDays: number;
  enabledByDefault: boolean;
  verificationStatus: VerificationStatus;
  calendarSystem: 'Masehi' | 'Hijriah' | 'Lunar' | 'Saka' | 'Buddha' | 'Dinamis';
  description: string;
  greetingOverride?: string;
  note?: string;
  rule: EventDateRule;
}

export interface ResolvedFestiveEvent {
  id: string;
  name: string;
  shortName: string;
  category: EventCategory;
  statusHari: EventDayStatus;
  themeId: FestiveThemeId;
  priority: number;
  leadDays: number;
  trailDays: number;
  enabled: boolean;
  verificationStatus: VerificationStatus;
  calendarSystem: FestiveEventDefinition['calendarSystem'];
  description: string;
  greeting: string;
  note?: string;
  startDate: string; // YYYY-MM-DD (Asia/Jakarta)
  endDate: string;   // YYYY-MM-DD (Asia/Jakarta)
  windowStart: string;
  windowEnd: string;
  year: number;
}

export interface FestiveThemePalette {
  bg1: string;
  bg2: string;
  bg3: string;
  surface: string;
  surfaceSoft: string;
  border: string;
  accent: string;
  accentStrong: string;
  accentSoft: string;
  accentContrast: string;
  secondary: string;
  tertiary: string;
  text: string;
  textMuted: string;
  glow: string;
  themeColorMeta: string;
  isDarkSurface?: boolean;
}

export type AnimationKind =
  | 'float'
  | 'sway'
  | 'fall'
  | 'sparkle'
  | 'glow'
  | 'fade'
  | 'pop'
  | 'spring'
  | 'parallax'
  | 'cloud'
  | 'confetti'
  | 'snow'
  | 'firework'
  | 'twinkle'
  | 'wave'
  | 'glide'
  | 'flap'
  | 'book';

export interface FestiveBadgeDefinition {
  id: string;
  themeId: FestiveThemeId;
  title: string;
  description: string;
  rarity: 'biasa' | 'spesial' | 'langka';
  accent: string;
}

export interface FestiveThemeDefinition {
  id: FestiveModeSelection;
  name: string;
  shortName: string;
  group: 'Utama' | 'Perayaan Besar' | 'Nasional & Pendidikan' | 'Musiman & Momen';
  tagline: string;
  greeting: string;
  cardTitle: string;
  cardMessage: string;
  interactiveLabel?: string;
  interactiveRewards?: string[];
  emptyStateTitle: string;
  emptyStateSubtitle: string;
  palette: FestiveThemePalette;
  nightPalette?: FestiveThemePalette;
  duskPalette?: FestiveThemePalette;
  animations: AnimationKind[];
  calmMode?: boolean;
  hasCountdown?: boolean;
  hasAmbienceToggle?: boolean;
  badge?: FestiveBadgeDefinition;
  defaultParticleCount: {
    desktop: number;
    mobile: number;
  };
  swatches: string[];
}

export interface EventUserOverride {
  enabled?: boolean;
  leadDays?: number;
  trailDays?: number;
  priority?: number;
  startDate?: string;
  endDate?: string;
}

export interface CalendarOverridePack {
  version: string;
  updatedAt: string;
  source?: string;
  events: Record<string, {
    datesByYear?: Record<number, { start: string; end: string }>;
    leadDays?: number;
    trailDays?: number;
    priority?: number;
    enabled?: boolean;
    note?: string;
  }>;
  customEvents?: FestiveEventDefinition[];
}

export interface FestiveSettings {
  mode: FestiveModeSelection;
  autoEnabled: boolean;
  enableAnimations: boolean;
  showDecorations: boolean;
  reducedMotion: boolean;
  followDeviceAccessibility: boolean;
  motionIntensity: MotionIntensity;
  showBanner: boolean;
  showDashboardOrnaments: boolean;
  showHeaderOrnament: boolean;
  showEmptyStateOrnaments: boolean;
  showNotifications: boolean;
  ramadanAmbience: RamadanAmbience;
  globalLeadDaysOffset: number;
  globalTrailDaysOffset: number;
  accentOverride: string | null;
  dismissedBannerKey: string | null;
  lastNotifiedEventKey: string | null;
  eventOverrides: Record<string, EventUserOverride>;
}

export interface FestiveBadgeProgress {
  unlockedIds: string[];
  unlockedAt: Record<string, string>;
  celebratedEvents: string[];
}

export interface FestiveResolvedState {
  jakartaToday: string;
  jakartaHour: number;
  jakartaYear: number;
  effectiveThemeId: 'default' | FestiveThemeId;
  effectivePalette: FestiveThemePalette;
  effectiveAmbience: 'day' | 'dusk' | 'night';
  source: 'default' | 'auto' | 'manual' | 'preview';
  activeEvent: ResolvedFestiveEvent | null;
  upcomingEvents: Array<ResolvedFestiveEvent & { daysUntil: number }>;
  ramadanInfo: {
    isRamadan: boolean;
    dayNumber: number;
    totalDays: number;
    progressPercent: number;
    daysToEid: number;
    eidDate: string | null;
  } | null;
}

export interface FestiveUiState {
  previewThemeId: 'default' | FestiveThemeId | null;
  calendarModalOpen: boolean;
  quickSwitcherOpen: boolean;
  greetingModalThemeId: 'default' | FestiveThemeId | null;
  greetingModalEvent: ResolvedFestiveEvent | null;
  toastMessage: { id: number; title: string; body: string; themeId: 'default' | FestiveThemeId } | null;
  confettiBurstKey: number;
  isTransitioning: boolean;
}
