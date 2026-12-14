import { View } from 'react-native';
import { RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Content-shaped placeholders while Home loads. */
export function HomeSkeleton() {
  const colors = useThemeColors();
  const block = (height: number, radius: number = RADII.md) => ({
    height,
    borderRadius: radius,
    backgroundColor: colors.surface2,
  });

  return (
    <View testID="home-skeleton" accessibilityLabel="Memuat beranda" style={{ gap: 16 }}>
      <View style={{ ...block(28, RADII.sm), width: '55%' }} />
      <View style={block(232, RADII.lg)} />
      <View style={{ ...block(32, RADII.pill), width: '70%' }} />
      <View style={block(76)} />
      <View style={block(76)} />
    </View>
  );
}
