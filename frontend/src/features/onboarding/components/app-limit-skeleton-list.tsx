import { View } from 'react-native';
import { RADII } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme-colors';

const SKELETON_ROWS = [0, 1, 2, 3, 4] as const;

/** Placeholder list displayed while Android UsageStatsManager reads installed app usage. */
export function AppLimitSkeletonList() {
  const { colors, scheme } = useTheme();
  const isDark = scheme === 'dark';

  return (
    <View
      testID="limits-loading-skeleton"
      accessibilityLabel="Memuat daftar aplikasi dari perangkat"
      style={{ gap: 10 }}
    >
      {SKELETON_ROWS.map((index) => (
        <View
          key={index}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            paddingVertical: 12,
            paddingHorizontal: 14,
            borderRadius: RADII.md,
            backgroundColor: colors.surface,
            borderWidth: isDark ? 1 : 0,
            borderColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'transparent',
          }}
        >
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: RADII.sm,
              backgroundColor: colors.surface2,
            }}
          />
          <View style={{ flex: 1, gap: 6 }}>
            <View
              style={{
                width: '48%',
                height: 14,
                borderRadius: RADII.xs,
                backgroundColor: colors.surface2,
              }}
            />
            <View
              style={{
                width: '36%',
                height: 11,
                borderRadius: RADII.xs,
                backgroundColor: colors.surface2,
              }}
            />
          </View>
          <View
            style={{
              width: 46,
              height: 28,
              borderRadius: RADII.pill,
              backgroundColor: colors.surface2,
            }}
          />
        </View>
      ))}
    </View>
  );
}
