import { resolveColorScheme } from '@/theme/theme-provider';
import { useThemeStore } from '@/theme/theme.store';
import { DARK_COLORS, LIGHT_COLORS } from '@/theme/tokens';

describe('theme resolution and tokens', () => {
  afterEach(() => {
    useThemeStore.setState({ preference: 'system' });
  });

  it('defaults preference to system', () => {
    const preference = useThemeStore.getState().preference;
    expect(preference).toBe('system');
  });

  it('follows the OS color scheme when preference is system', () => {
    expect(resolveColorScheme('system', 'dark')).toBe('dark');
    expect(resolveColorScheme('system', 'light')).toBe('light');
    expect(resolveColorScheme('system', null)).toBe('light');
    expect(resolveColorScheme('system', undefined)).toBe('light');
  });

  it('respects explicit light and dark overrides regardless of OS setting', () => {
    expect(resolveColorScheme('dark', 'light')).toBe('dark');
    expect(resolveColorScheme('light', 'dark')).toBe('light');
  });

  it('defines distinct DESIGN.md light and dark surface palettes', () => {
    expect(LIGHT_COLORS.background).toBe('#F3F3EF');
    expect(DARK_COLORS.background).toBe('#0E0F12');
    expect(LIGHT_COLORS.primary).toBe('#C6F24E');
    expect(DARK_COLORS.primary).toBe('#C6F24E');
    expect(LIGHT_COLORS.primaryInk).toBe('#4A6A00');
    expect(DARK_COLORS.primaryInk).toBe('#D2F56F');
  });
});
