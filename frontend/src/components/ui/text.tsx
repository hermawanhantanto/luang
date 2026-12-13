import { Text, type TextProps, type TextStyle } from 'react-native';
import { FONTS, type ThemeColors } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Typography scale tokens from DESIGN.md. */
export type TextVariant =
  | 'balance'
  | 'display'
  | 'title'
  | 'metric'
  | 'headline'
  | 'body'
  | 'callout'
  | 'footnote'
  | 'caption';

/** Semantic text color roles mapped to the active light or dark palette. */
export type TextTone =
  | 'default'
  | 'muted'
  | 'primary'
  | 'primaryInk'
  | 'onPrimary'
  | 'onHero'
  | 'heroMuted'
  | 'over'
  | 'danger';

const VARIANT_STYLES: Record<TextVariant, TextStyle> = {
  balance: {
    fontFamily: FONTS.displayExtraBold,
    fontSize: 52,
    lineHeight: 52,
    letterSpacing: -2.08,
    fontVariant: ['tabular-nums'],
  },
  display: {
    fontFamily: FONTS.displayExtraBold,
    fontSize: 32,
    lineHeight: 35,
    letterSpacing: -0.96,
  },
  title: {
    fontFamily: FONTS.displayBold,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: -0.48,
  },
  metric: {
    fontFamily: FONTS.displayExtraBold,
    fontSize: 28,
    lineHeight: 28,
    letterSpacing: -0.84,
    fontVariant: ['tabular-nums'],
  },
  headline: {
    fontFamily: FONTS.bodyBold,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: -0.17,
  },
  body: {
    fontFamily: FONTS.bodyRegular,
    fontSize: 16,
    lineHeight: 24,
  },
  callout: {
    fontFamily: FONTS.bodySemiBold,
    fontSize: 15,
    lineHeight: 20,
  },
  footnote: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 13,
    lineHeight: 18,
  },
  caption: {
    fontFamily: FONTS.bodyBold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.66,
    textTransform: 'uppercase',
  },
};

function resolveToneColor(tone: TextTone, colors: ThemeColors): string {
  const toneMap: Record<TextTone, string> = {
    default: colors.text,
    muted: colors.textMuted,
    primary: colors.primary,
    primaryInk: colors.primaryInk,
    onPrimary: colors.onPrimary,
    onHero: colors.onHero,
    heroMuted: colors.heroMuted,
    over: colors.over,
    danger: colors.danger,
  };
  const resolved = toneMap[tone];
  return resolved;
}

/** Props for the design-system AppText component. */
export type AppTextProps = TextProps & {
  variant?: TextVariant;
  tone?: TextTone;
  tabular?: boolean;
};

/** Renders text using DESIGN.md typography tokens and active theme colors. */
export function AppText({
  variant = 'body',
  tone = 'default',
  tabular = false,
  style,
  ...rest
}: AppTextProps) {
  const colors = useThemeColors();
  const color = resolveToneColor(tone, colors);
  const variantStyle = VARIANT_STYLES[variant];
  const tabularStyle: TextStyle | undefined = tabular
    ? { fontVariant: ['tabular-nums'] }
    : undefined;

  return <Text style={[variantStyle, tabularStyle, { color }, style]} {...rest} />;
}
