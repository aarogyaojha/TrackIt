import {
  DEFAULT_ACCENT_COLOR,
  DEFAULT_BRAND_COLOR,
  HEX_COLOR_REGEX,
} from '@trackit/types';

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

interface HslColor {
  h: number;
  s: number;
  l: number;
}

export interface DerivedBrandTokens {
  primary: string;
  primaryForeground: string;
  primaryText: string;
  ring: string;
  accent: string;
  brandGradient: string;
  sidebarPrimary: string;
  sidebarPrimaryForeground: string;
  sidebarAccent: string;
  sidebarRing: string;
  chart1: string;
  chart2: string;
}

const BRAND_CSS_PROPERTIES = [
  '--primary',
  '--primary-foreground',
  '--primary-text',
  '--ring',
  '--accent',
  '--brand-gradient',
  '--sidebar-primary',
  '--sidebar-primary-foreground',
  '--sidebar-accent',
  '--sidebar-ring',
  '--chart-1',
  '--chart-2',
] as const;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function hexToRgb(hex: string): RgbColor {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  const toHex = (n: number) =>
    clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function rgbToHsl({ r, g, b }: RgbColor): HslColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  const l = (max + min) / 2;

  if (d === 0) {
    return { h: 0, s: 0, l: l * 100 };
  }

  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  switch (max) {
    case rn:
      h = (gn - bn) / d + (gn < bn ? 6 : 0);
      break;
    case gn:
      h = (bn - rn) / d + 2;
      break;
    default:
      h = (rn - gn) / d + 4;
      break;
  }

  return {
    h: (h / 6) * 360,
    s: s * 100,
    l: l * 100,
  };
}

export function hslToRgb({ h, s, l }: HslColor): RgbColor {
  const hn = ((h % 360) + 360) % 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;

  if (sn === 0) {
    const val = ln * 255;
    return { r: val, g: val, b: val };
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  const hk = hn / 360;

  return {
    r: hue2rgb(p, q, hk + 1 / 3) * 255,
    g: hue2rgb(p, q, hk) * 255,
    b: hue2rgb(p, q, hk - 1 / 3) * 255,
  };
}

export function hslToHex(hsl: HslColor): string {
  return rgbToHex(hslToRgb(hsl));
}

function relativeLuminance({ r, g, b }: RgbColor): number {
  const toLinear = (c: number) => {
    const srgb = c / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function getContrastForeground(hex: string, darkFallback = '#12123A'): string {
  const lum = relativeLuminance(hexToRgb(hex));
  return lum > 0.42 ? darkFallback : '#FFFFFF';
}

export function deriveBrandTokens(
  brandHex: string,
  accentHex: string | null | undefined,
  isDark: boolean,
): DerivedBrandTokens {
  const safeHex = HEX_COLOR_REGEX.test(brandHex)
    ? brandHex.toUpperCase()
    : DEFAULT_BRAND_COLOR;
  const safeAccentHex =
    accentHex && HEX_COLOR_REGEX.test(accentHex)
      ? accentHex.toUpperCase()
      : DEFAULT_ACCENT_COLOR;
  const baseHsl = rgbToHsl(hexToRgb(safeHex));
  const accentHsl = rgbToHsl(hexToRgb(safeAccentHex));

  if (!isDark) {
    const primary = safeHex;
    const primaryForeground = getContrastForeground(primary, '#12123A');
    // Ensure primary-text has enough contrast on #FFFFFF
    const primaryText =
      baseHsl.l > 52
        ? hslToHex({ h: baseHsl.h, s: Math.max(baseHsl.s, 55), l: 42 })
        : primary;
    const ring = hslToHex({
      h: baseHsl.h,
      s: Math.min(100, baseHsl.s + 6),
      l: clamp(baseHsl.l + 6, 35, 60),
    });
    const accent = hslToHex({
      h: accentHsl.h,
      s: Math.min(accentHsl.s, 75),
      l: 95,
    });

    return {
      primary,
      primaryForeground,
      primaryText,
      ring,
      accent,
      brandGradient: `linear-gradient(135deg, ${primary}, ${safeAccentHex})`,
      sidebarPrimary: primary,
      sidebarPrimaryForeground: primaryForeground,
      sidebarAccent: accent,
      sidebarRing: ring,
      chart1: primary,
      chart2: safeAccentHex,
    };
  }

  // Dark mode: lift dark brand colors so they pop against #0B0B1F / #14143A
  const darkPrimary =
    baseHsl.l < 48
      ? hslToHex({ h: baseHsl.h, s: Math.min(95, Math.max(baseHsl.s, 65)), l: 56 })
      : safeHex;
  const darkSecondary =
    accentHsl.l < 48
      ? hslToHex({
          h: accentHsl.h,
          s: Math.min(95, Math.max(accentHsl.s, 65)),
          l: 54,
        })
      : safeAccentHex;
  const darkForeground = getContrastForeground(darkPrimary, '#0B0B1F');
  const darkPrimaryText = hslToHex({
    h: baseHsl.h,
    s: Math.min(95, Math.max(baseHsl.s, 65)),
    l: clamp(baseHsl.l + 22, 68, 82),
  });
  const darkAccent = hslToHex({
    h: accentHsl.h,
    s: Math.min(55, accentHsl.s),
    l: 20,
  });

  return {
    primary: darkPrimary,
    primaryForeground: darkForeground,
    primaryText: darkPrimaryText,
    ring: darkPrimaryText,
    accent: darkAccent,
    brandGradient: `linear-gradient(135deg, ${darkPrimary}, ${darkSecondary})`,
    sidebarPrimary: darkPrimary,
    sidebarPrimaryForeground: darkForeground,
    sidebarAccent: darkAccent,
    sidebarRing: darkPrimaryText,
    chart1: darkPrimaryText,
    chart2: darkSecondary,
  };
}

export function applyBrandColorToDocument(
  brandHex: string | null | undefined,
  accentHex: string | null | undefined,
  isDark: boolean,
): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const color =
    brandHex && HEX_COLOR_REGEX.test(brandHex) ? brandHex : DEFAULT_BRAND_COLOR;
  const accentColor =
    accentHex && HEX_COLOR_REGEX.test(accentHex)
      ? accentHex
      : DEFAULT_ACCENT_COLOR;

  const tokens = deriveBrandTokens(color, accentColor, isDark);
  root.style.setProperty('--primary', tokens.primary);
  root.style.setProperty('--primary-foreground', tokens.primaryForeground);
  root.style.setProperty('--primary-text', tokens.primaryText);
  root.style.setProperty('--ring', tokens.ring);
  root.style.setProperty('--accent', tokens.accent);
  root.style.setProperty('--brand-gradient', tokens.brandGradient);
  root.style.setProperty('--sidebar-primary', tokens.sidebarPrimary);
  root.style.setProperty(
    '--sidebar-primary-foreground',
    tokens.sidebarPrimaryForeground,
  );
  root.style.setProperty('--sidebar-accent', tokens.sidebarAccent);
  root.style.setProperty('--sidebar-ring', tokens.sidebarRing);
  root.style.setProperty('--chart-1', tokens.chart1);
  root.style.setProperty('--chart-2', tokens.chart2);
}

export function clearBrandColorFromDocument(): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  for (const prop of BRAND_CSS_PROPERTIES) {
    root.style.removeProperty(prop);
  }
}
