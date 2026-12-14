import { Image, View } from 'react-native';
import { AppText } from '@/components/ui/text';
import { RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Props for an app's icon tile. */
export type AppIconTileProps = {
  label: string;
  iconUri?: string | null;
};

/** 44dp neutral tile with the app's launcher icon, or its first letter when there is none. */
export function AppIconTile({ label, iconUri }: AppIconTileProps) {
  const colors = useThemeColors();
  const initial = label.trim().charAt(0).toUpperCase() || '?';

  return (
    <View
      style={{
        width: 44,
        height: 44,
        borderRadius: RADII.sm,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.surface2,
        overflow: 'hidden',
      }}
    >
      {iconUri ? (
        <Image
          source={{ uri: iconUri }}
          accessibilityIgnoresInvertColors
          style={{ width: 28, height: 28, borderRadius: 6 }}
        />
      ) : (
        <AppText variant="headline">{initial}</AppText>
      )}
    </View>
  );
}
