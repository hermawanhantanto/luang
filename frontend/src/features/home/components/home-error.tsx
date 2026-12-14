import { WarningCircleIcon } from 'phosphor-react-native';
import { View } from 'react-native';
import { Button } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Props for the Home load error card. */
export type HomeErrorProps = {
  onRetry: () => void;
};

/** Shown when Home data cannot load, with a retry button. */
export function HomeError({ onRetry }: HomeErrorProps) {
  const colors = useThemeColors();

  return (
    <View
      testID="home-error"
      accessibilityRole="alert"
      style={{ gap: 12, padding: 20, borderRadius: RADII.md, backgroundColor: colors.surface, alignItems: 'flex-start' }}
    >
      <WarningCircleIcon size={24} weight="fill" color={colors.danger} />
      <AppText variant="headline">Beranda belum bisa dimuat</AppText>
      <AppText variant="body" tone="muted">
        Cek koneksi internetmu, lalu coba lagi.
      </AppText>
      <Button testID="home-retry-button" label="Coba lagi" variant="outline" size="sm" onPress={onRetry} />
    </View>
  );
}
