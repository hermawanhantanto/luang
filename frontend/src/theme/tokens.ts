import { vars } from 'nativewind';

/** Supported appearance modes; defaults to system. */
export type ThemePreference = 'system' | 'light' | 'dark';

/** Resolved color scheme active on screen. */
export type ResolvedTheme = 'light' | 'dark';

/** Semantic color palette from DESIGN.md. */
export type ThemeColors = {
  background: string;
  surface: string;
  surface2: string;
  border: string;
  control: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  primarySoft: string;
  primaryInk: string;
  hero: string;
  onHero: string;
  heroMuted: string;
  safe: string;
  warn: string;
  over: string;
  screen: string;
  freeze: string;
  freezeSoft: string;
  danger: string;
  dangerSoft: string;
  heroTrack: string;
  heroTrackDot: string;
  heroDivider: string;
  cardHairline: string;
};

/** Light palette tokens from DESIGN.md. */
export const LIGHT_COLORS: ThemeColors = {
  background: '#F3F3EF',
  surface: '#FFFFFF',
  surface2: '#E9E9E3',
  border: '#DEDED7',
  control: '#83858C',
  text: '#15161A',
  textMuted: '#5C5F67',
  primary: '#C6F24E',
  onPrimary: '#15161A',
  primarySoft: '#EAF6CC',
  primaryInk: '#4A6A00',
  hero: '#15161A',
  onHero: '#F4F5F0',
  heroMuted: '#A6A9B1',
  safe: '#0B8573',
  warn: '#A66700',
  over: '#C9452F',
  screen: '#5A6372',
  freeze: '#2F6FD0',
  freezeSoft: '#E3EDFB',
  danger: '#B3352B',
  dangerSoft: '#F6E7E6',
  heroTrack: 'rgba(244, 245, 240, 0.22)',
  heroTrackDot: 'rgba(244, 245, 240, 0.4)',
  heroDivider: 'rgba(244, 245, 240, 0.1)',
  cardHairline: 'transparent',
};

/** Dark palette tokens from DESIGN.md. */
export const DARK_COLORS: ThemeColors = {
  background: '#0E0F12',
  surface: '#18191D',
  surface2: '#24252B',
  border: '#2E2F36',
  control: '#73767E',
  text: '#F2F2EE',
  textMuted: '#A3A6AE',
  primary: '#C6F24E',
  onPrimary: '#15161A',
  primarySoft: '#283212',
  primaryInk: '#D2F56F',
  hero: '#1F2126',
  onHero: '#F4F5F0',
  heroMuted: '#A6A9B1',
  safe: '#3CD3BA',
  warn: '#F3B746',
  over: '#FF8B76',
  screen: '#909AAA',
  freeze: '#7FB0FF',
  freezeSoft: '#1A2638',
  danger: '#FF7D6E',
  dangerSoft: '#342527',
  heroTrack: 'rgba(244, 245, 240, 0.22)',
  heroTrackDot: 'rgba(244, 245, 240, 0.4)',
  heroDivider: 'rgba(244, 245, 240, 0.1)',
  cardHairline: 'rgba(255, 255, 255, 0.05)',
};

/** Color palettes indexed by resolved theme. */
export const PALETTES: Record<ResolvedTheme, ThemeColors> = {
  light: LIGHT_COLORS,
  dark: DARK_COLORS,
};

/** Bundled font family names registered via expo-font. */
export const FONTS = {
  displayBold: 'SchibstedGrotesk_700Bold',
  displayExtraBold: 'SchibstedGrotesk_800ExtraBold',
  bodyRegular: 'PlusJakartaSans_400Regular',
  bodyMedium: 'PlusJakartaSans_500Medium',
  bodySemiBold: 'PlusJakartaSans_600SemiBold',
  bodyBold: 'PlusJakartaSans_700Bold',
} as const;

/** Corner radius scale from DESIGN.md. */
export const RADII = {
  xs: 4,
  sm: 12,
  md: 20,
  lg: 28,
  pill: 999,
} as const;

/** Motion durations in milliseconds from DESIGN.md. */
export const MOTION = {
  fast: 120,
  base: 280,
  celebrate: 640,
  listen: 1600,
} as const;

/** Builds a NativeWind CSS variable map for a palette. */
function buildThemeVars(colors: ThemeColors) {
  const variableMap = vars({
    '--color-background': colors.background,
    '--color-surface': colors.surface,
    '--color-surface-2': colors.surface2,
    '--color-border': colors.border,
    '--color-control': colors.control,
    '--color-text': colors.text,
    '--color-text-muted': colors.textMuted,
    '--color-primary': colors.primary,
    '--color-on-primary': colors.onPrimary,
    '--color-primary-soft': colors.primarySoft,
    '--color-primary-ink': colors.primaryInk,
    '--color-hero': colors.hero,
    '--color-on-hero': colors.onHero,
    '--color-hero-muted': colors.heroMuted,
    '--color-safe': colors.safe,
    '--color-warn': colors.warn,
    '--color-over': colors.over,
    '--color-screen': colors.screen,
    '--color-freeze': colors.freeze,
    '--color-freeze-soft': colors.freezeSoft,
    '--color-danger': colors.danger,
    '--color-danger-soft': colors.dangerSoft,
  });
  return variableMap;
}

/** Precomputed NativeWind CSS variable styles for light and dark modes. */
export const THEME_VARS = {
  light: buildThemeVars(LIGHT_COLORS),
  dark: buildThemeVars(DARK_COLORS),
};
