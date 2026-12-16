import { DEFAULT_ACCENT_COLOR, DEFAULT_BRAND_COLOR } from '@trackit/types';
import { deriveBrandTokens, getContrastForeground } from './brand-theme';

describe('brand-theme', () => {
  it('picks white foreground for dark colors and dark foreground for bright colors', () => {
    expect(getContrastForeground('#6D28D9')).toBe('#FFFFFF');
    expect(getContrastForeground('#FACC15')).toBe('#12123A');
  });

  it('derives light and dark tokens from primary and secondary hex colors', () => {
    const light = deriveBrandTokens('#2563EB', '#0EA5E9', false);
    expect(light.primary).toBe('#2563EB');
    expect(light.primaryForeground).toBe('#FFFFFF');
    expect(light.chart2).toBe('#0EA5E9');
    expect(light.brandGradient).toBe('linear-gradient(135deg, #2563EB, #0EA5E9)');

    const dark = deriveBrandTokens('#2563EB', '#0EA5E9', true);
    expect(dark.primary).not.toBe('');
    expect(dark.chart2).toBe('#0EA5E9');
    expect(dark.brandGradient).toContain('linear-gradient(135deg,');
  });

  it('falls back to DEFAULT_BRAND_COLOR and DEFAULT_ACCENT_COLOR when given invalid hex strings', () => {
    const tokens = deriveBrandTokens('not-a-hex', 'bad', false);
    expect(tokens.primary).toBe(DEFAULT_BRAND_COLOR);
    expect(tokens.chart2).toBe(DEFAULT_ACCENT_COLOR);
  });
});
