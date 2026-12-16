export const DEFAULT_BRAND_COLOR = '#6D28D9';
export const DEFAULT_ACCENT_COLOR = '#3B28D6';

export const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

export const BRAND_COLOR_PRESETS = [
  { name: 'Royal Violet', hex: '#6D28D9', accentHex: '#3B28D6' },
  { name: 'Ocean Blue', hex: '#2563EB', accentHex: '#0EA5E9' },
  { name: 'Emerald', hex: '#059669', accentHex: '#0D9488' },
  { name: 'Amber Gold', hex: '#D97706', accentHex: '#EA580C' },
  { name: 'Crimson', hex: '#DC2626', accentHex: '#E11D48' },
  { name: 'Rose', hex: '#E11D48', accentHex: '#9333EA' },
  { name: 'Teal', hex: '#0D9488', accentHex: '#2563EB' },
  { name: 'Slate', hex: '#334155', accentHex: '#4F46E5' },
] as const;
