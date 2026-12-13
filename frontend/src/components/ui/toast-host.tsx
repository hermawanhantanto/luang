import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useToastStore } from '@/lib/toast.store';
import { RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { AppText } from './text';

/** Renders the active transient toast floating above the bottom safe area. */
export function ToastHost() {
  const message = useToastStore((state) => state.message);
  const hideToast = useToastStore((state) => state.hideToast);
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();

  if (!message) {
    return null;
  }

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: Math.max(insets.bottom, 16) + 12,
        alignItems: 'center',
      }}
    >
      <Pressable
        testID="toast-banner"
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        onPress={hideToast}
        style={{
          backgroundColor: colors.hero,
          borderRadius: RADII.md,
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderWidth: 1,
          borderColor: colors.border,
          maxWidth: 380,
          width: '100%',
        }}
      >
        <AppText variant="footnote" tone="onHero">
          {message}
        </AppText>
      </Pressable>
    </View>
  );
}
