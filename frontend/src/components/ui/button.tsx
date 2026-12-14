import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { RADII, type ThemeColors } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { AppText, type TextTone } from './text';

/** Visual button variants from DESIGN.md. */
export type ButtonVariant = 'primary' | 'tonal' | 'outline' | 'ghost' | 'danger';

/** Button height presets: 52dp default, 40dp compact. */
export type ButtonSize = 'md' | 'sm';

/** Props for the design-system Button component. */
export type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  loadingLabel?: string;
  accessibilityLabel?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
  /** Icon shown before the label, sized and coloured by the caller. */
  icon?: ReactNode;
};

function resolveButtonStyles(
  variant: ButtonVariant,
  colors: ThemeColors,
): { container: ViewStyle; textTone: TextTone; spinnerColor: string } {
  if (variant === 'primary') {
    const styles = {
      container: { backgroundColor: colors.primary },
      textTone: 'onPrimary' as const,
      spinnerColor: colors.onPrimary,
    };
    return styles;
  }
  if (variant === 'tonal') {
    const styles = {
      container: { backgroundColor: colors.surface2 },
      textTone: 'default' as const,
      spinnerColor: colors.text,
    };
    return styles;
  }
  if (variant === 'danger') {
    const styles = {
      container: { backgroundColor: colors.dangerSoft },
      textTone: 'danger' as const,
      spinnerColor: colors.danger,
    };
    return styles;
  }
  if (variant === 'outline') {
    const styles = {
      container: {
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
      },
      textTone: 'default' as const,
      spinnerColor: colors.text,
    };
    return styles;
  }
  const styles = {
    container: { backgroundColor: 'transparent' },
    textTone: 'default' as const,
    spinnerColor: colors.text,
  };
  return styles;
}

/** Pill action button matching DESIGN.md height, contrast and busy-state rules. */
export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  loadingLabel,
  accessibilityLabel,
  testID,
  style,
  icon,
}: ButtonProps) {
  const colors = useThemeColors();
  const isBlocked = disabled || loading;
  const resolved = resolveButtonStyles(variant, colors);
  const height = size === 'sm' ? 40 : 52;
  const paddingHorizontal = size === 'sm' ? 16 : 24;
  const displayLabel = loading && loadingLabel ? loadingLabel : label;

  const handlePress = () => {
    if (isBlocked) {
      return;
    }
    if (Platform.OS !== 'web') {
      void Haptics.selectionAsync();
    }
    onPress();
  };

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? displayLabel}
      accessibilityState={{ disabled: isBlocked, busy: loading }}
      disabled={isBlocked}
      onPress={handlePress}
      style={({ pressed }) => [
        {
          height,
          paddingHorizontal,
          borderRadius: RADII.pill,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          opacity: disabled && !loading ? 0.55 : pressed ? 0.9 : 1,
          transform: [{ scale: pressed && !isBlocked ? 0.98 : 1 }],
        },
        resolved.container,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          testID={testID ? `${testID}-spinner` : 'button-spinner'}
          size="small"
          color={resolved.spinnerColor}
        />
      ) : null}
      {!loading && icon ? icon : null}
      <AppText variant="callout" tone={resolved.textTone}>
        {displayLabel}
      </AppText>
    </Pressable>
  );
}
