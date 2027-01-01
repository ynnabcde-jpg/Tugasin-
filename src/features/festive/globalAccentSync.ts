/* Auto-generated: menyebarkan warna aksen dari setiap tema aktif & 5 bulatan aksen ke seluruh aplikasi */

interface ThemeAccentSeed {
  accent: string;
  strong: string;
  soft: string;
  secondary: string;
}

interface ComputedAccentTokens {
  theme: string;
  accent: string;
  strong: string;
  deep: string;
  ink: string;
  soft: string;
  softer: string;
  border: string;
  accent2: string;
  rgb: string;
  on: string;
  metaTheme: string;
}

const CACHE_KEY = 'tugasin_global_accent_v1';
const DEFAULT_META_COLOR = '#76B5FC';

const THEME_SEEDS: Record<string, ThemeAccentSeed> = {
  "new-year": {
    "accent": "#5EA8FF",
    "strong": "#4F46E5",
    "soft": "#E8EAFF",
    "secondary": "#B49CFF"
  },
  "chinese-new-year": {
    "accent": "#E14D57",
    "strong": "#C02F3A",
    "soft": "#FFE6E8",
    "secondary": "#E8B23A"
  },
  "ramadan": {
    "accent": "#5EC4A5",
    "strong": "#1E6F8C",
    "soft": "#E4F7F1",
    "secondary": "#9F85F7"
  },
  "eid-al-fitr": {
    "accent": "#3EB48B",
    "strong": "#1E7E5F",
    "soft": "#E1F8EE",
    "secondary": "#E4B343"
  },
  "nyepi": {
    "accent": "#6E987C",
    "strong": "#4C7058",
    "soft": "#E8F0EA",
    "secondary": "#CBB292"
  },
  "vesak": {
    "accent": "#DCAE3F",
    "strong": "#A97716",
    "soft": "#FEF5DC",
    "secondary": "#F4A97D"
  },
  "independence-day": {
    "accent": "#DC4C55",
    "strong": "#B92B36",
    "soft": "#FFE6E8",
    "secondary": "#F28B8E"
  },
  "halloween": {
    "accent": "#F08642",
    "strong": "#C95C1A",
    "soft": "#FFF0E4",
    "secondary": "#9C7BE8"
  },
  "christmas": {
    "accent": "#49B092",
    "strong": "#BE454E",
    "soft": "#E4F7F1",
    "secondary": "#DF626A"
  },
  "valentine": {
    "accent": "#EA75A3",
    "strong": "#C94378",
    "soft": "#FFE8F2",
    "secondary": "#B394F4"
  },
  "teacher-day": {
    "accent": "#4F94F0",
    "strong": "#2563C9",
    "soft": "#E4F0FF",
    "secondary": "#E8B83D"
  },
  "kartini-day": {
    "accent": "#DC7FA4",
    "strong": "#AD4D74",
    "soft": "#FBE9F1",
    "secondary": "#D8AA49"
  },
  "earth-nature": {
    "accent": "#3CB387",
    "strong": "#1A7F5C",
    "soft": "#E1F9EF",
    "secondary": "#5EA9EE"
  },
  "education-spirit": {
    "accent": "#4A90E2",
    "strong": "#2463B8",
    "soft": "#E5F1FF",
    "secondary": "#EAB308"
  },
  "holiday-sparkle": {
    "accent": "#8B5CF6",
    "strong": "#6D28D9",
    "soft": "#EFE9FF",
    "secondary": "#EC4899"
  }
};

const FESTIVE_ACCENT_VARS: string[] = ["--festive-accent","--festive-primary"];
const FESTIVE_STRONG_VARS: string[] = ["--festive-accent-strong","--festive-primary-strong","--festive-accent-dark"];
const FESTIVE_SECONDARY_VARS: string[] = ["--festive-accent-secondary","--festive-secondary","--festive-accent-2"];

const APP_VAR_TARGETS: Record<string, string[]> = {"accent":["--color-primary","--color-accent"],"strong":["--color-primary-hover"],"deep":["--color-text"],"soft":["--color-border","--color-muted"],"secondary":[],"border":[]};

let appliedKeys: string[] = [];
let lastSignature = "";
let isApplying = false;
let initialized = false;

function parseColorToRgb(input: string): { r: number; g: number; b: number } | null {
  const s = (input || "").trim();
  if (!s) return null;
  if (s.charAt(0) === "#") {
    let h = s.slice(1);
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (h.length === 8) h = h.slice(0, 6);
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
    };
  }
  const rgbM = s.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i);
  if (rgbM) {
    return { r: Number(rgbM[1]), g: Number(rgbM[2]), b: Number(rgbM[3]) };
  }
  return null;
}

function clampByte(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function rgbToHex(r: number, g: number, b: number): string {
  const to2 = (n: number) => clampByte(n).toString(16).padStart(2, "0");
  return "#" + to2(r) + to2(g) + to2(b);
}

function mixHex(a: string, b: string, weightA: number): string {
  const ra = parseColorToRgb(a);
  const rb = parseColorToRgb(b);
  if (!ra || !rb) return a;
  const w = Math.max(0, Math.min(1, weightA));
  return rgbToHex(
    ra.r * w + rb.r * (1 - w),
    ra.g * w + rb.g * (1 - w),
    ra.b * w + rb.b * (1 - w),
  );
}

function getLuminance(hex: string): number {
  const c = parseColorToRgb(hex);
  if (!c) return 0.5;
  const lin = (x: number) => {
    const v = x / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
}

function pickFirstCssColor(cs: CSSStyleDeclaration, names: string[]): string | null {
  for (let i = 0; i < names.length; i++) {
    const raw = cs.getPropertyValue(names[i]).trim();
    const rgb = parseColorToRgb(raw);
    if (rgb) return rgbToHex(rgb.r, rgb.g, rgb.b);
  }
  return null;
}

function setMetaThemeColor(color: string): void {
  let meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute("name", "theme-color");
    document.head.appendChild(meta);
  }
  meta.setAttribute("content", color);
}

function buildTokens(themeId: string, cs: CSSStyleDeclaration): ComputedAccentTokens | null {
  const seed = THEME_SEEDS[themeId];
  const fromCssAccent = pickFirstCssColor(cs, FESTIVE_ACCENT_VARS);
  const fromCssStrong = pickFirstCssColor(cs, FESTIVE_STRONG_VARS);
  const fromCssSec = pickFirstCssColor(cs, FESTIVE_SECONDARY_VARS);

  const rawAccent = fromCssAccent || (seed && seed.accent) || fromCssStrong;
  if (!rawAccent) return null;
  const accentRgb = parseColorToRgb(rawAccent);
  if (!accentRgb) return null;

  // Jika aksen terlalu terang (misal putih/kuning super muda), gelapkan sedikit supaya tombol tetap terbaca
  const accLum = getLuminance(rawAccent);
  const accent = accLum > 0.72 ? mixHex(rawAccent, "#1E293B", 0.58) : rawAccent;
  const strongCandidate = fromCssStrong || (seed && seed.strong) || mixHex(accent, "#0F172A", 0.78);
  const strong = getLuminance(strongCandidate) > 0.48 ? mixHex(strongCandidate, "#0F172A", 0.72) : strongCandidate;
  const deep = mixHex(strong, "#0B1120", 0.58);
  const ink = mixHex(strong, "#0A0F1C", 0.44);
  const soft = mixHex(accent, "#FFFFFF", 0.14);
  const softer = mixHex(accent, "#FFFFFF", 0.065);
  const border = mixHex(accent, "#FFFFFF", 0.28);
  const accent2 = fromCssSec || (seed && seed.secondary) || mixHex(accent, strong, 0.45);
  const metaTheme = mixHex(accent, "#FFFFFF", 0.26);
  const on = getLuminance(accent) > 0.55 ? "#0F172A" : "#FFFFFF";
  const fRgb = parseColorToRgb(accent) || accentRgb;

  return {
    theme: themeId,
    accent: accent,
    strong: strong,
    deep: deep,
    ink: ink,
    soft: soft,
    softer: softer,
    border: border,
    accent2: accent2,
    rgb: fRgb.r + ", " + fRgb.g + ", " + fRgb.b,
    on: on,
    metaTheme: metaTheme,
  };
}

function clearAppliedVars(root: HTMLElement): void {
  for (let i = 0; i < appliedKeys.length; i++) {
    root.style.removeProperty(appliedKeys[i]);
  }
  appliedKeys = [];
}

export function applyGlobalAccentSync(force?: boolean): void {
  if (typeof window === "undefined" || typeof document === "undefined" || isApplying) return;
  const root = document.documentElement;
  const themeId = (root.getAttribute("data-festive-theme") || "default").trim();
  const dataAccent = (root.getAttribute("data-festive-accent") || "").trim();
  const cs = window.getComputedStyle(root);
  const cssProbe = pickFirstCssColor(cs, FESTIVE_ACCENT_VARS) || "";
  const sig = themeId + "|" + dataAccent + "|" + cssProbe;

  if (!force && sig === lastSignature) return;
  lastSignature = sig;
  isApplying = true;

  try {
    if (!themeId || themeId === "default" || themeId === "light" || themeId === "dark" || themeId === "system") {
      clearAppliedVars(root);
      setMetaThemeColor(DEFAULT_META_COLOR);
      try { localStorage.removeItem(CACHE_KEY); } catch { /* noop */ }
      return;
    }

    const tokens = buildTokens(themeId, cs);
    if (!tokens) return;

    const pairs: Array<[string, string]> = [
      ["--tg-accent", tokens.accent],
      ["--tg-accent-strong", tokens.strong],
      ["--tg-accent-deep", tokens.deep],
      ["--tg-accent-ink", tokens.ink],
      ["--tg-accent-soft", tokens.soft],
      ["--tg-accent-softer", tokens.softer],
      ["--tg-accent-border", tokens.border],
      ["--tg-accent-2", tokens.accent2],
      ["--tg-accent-rgb", tokens.rgb],
      ["--tg-accent-on", tokens.on],
      ["--tg-accent-grad", "linear-gradient(135deg, " + tokens.accent + " 0%, " + tokens.accent2 + " 100%)"],
    ];

    const addGroup = (keys: string[] | undefined, value: string) => {
      if (!keys) return;
      for (let i = 0; i < keys.length; i++) {
        pairs.push([keys[i], value]);
      }
    };
    addGroup(APP_VAR_TARGETS.accent, tokens.accent);
    addGroup(APP_VAR_TARGETS.strong, tokens.strong);
    addGroup(APP_VAR_TARGETS.deep, tokens.deep);
    addGroup(APP_VAR_TARGETS.soft, tokens.soft);
    addGroup(APP_VAR_TARGETS.secondary, tokens.accent2);
    addGroup(APP_VAR_TARGETS.border, tokens.border);

    const nextKeys: string[] = [];
    for (let i = 0; i < pairs.length; i++) {
      const k = pairs[i][0];
      const v = pairs[i][1];
      root.style.setProperty(k, v);
      nextKeys.push(k);
    }
    appliedKeys = nextKeys;
    setMetaThemeColor(tokens.metaTheme);

    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({
        theme: tokens.theme,
        accent: tokens.accent,
        strong: tokens.strong,
        deep: tokens.deep,
        ink: tokens.ink,
        soft: tokens.soft,
        softer: tokens.softer,
        border: tokens.border,
        accent2: tokens.accent2,
        rgb: tokens.rgb,
        on: tokens.on,
        metaTheme: tokens.metaTheme,
        appVars: APP_VAR_TARGETS,
      }));
    } catch { /* noop */ }
  } finally {
    queueMicrotask(() => { isApplying = false; });
  }
}

export function initGlobalAccentSync(): void {
  if (typeof window === "undefined" || typeof document === "undefined" || initialized) return;
  initialized = true;
  applyGlobalAccentSync(true);

  const observer = new MutationObserver(() => {
    applyGlobalAccentSync(false);
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-festive-theme", "data-festive-accent", "data-festive-mode", "class", "style"],
  });

  const scheduleSync = () => {
    window.requestAnimationFrame(() => applyGlobalAccentSync(false));
  };
  window.addEventListener("storage", scheduleSync);
  document.addEventListener("click", (e) => {
    const target = e.target as HTMLElement | null;
    if (target && target.closest("button, [role=button], input, select, label")) {
      window.setTimeout(() => applyGlobalAccentSync(false), 60);
    }
  }, true);
  document.addEventListener("change", () => {
    window.setTimeout(() => applyGlobalAccentSync(false), 60);
  }, true);
}
