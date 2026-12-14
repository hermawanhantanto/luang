import * as Haptics from 'expo-haptics';
import { Platform, Pressable } from 'react-native';
import { RADII } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme-colors';
import { AppText } from './text';

/** Props for selectable duration or option chips from DESIGN.md. */
export type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
  testID?: string;
};

/** 44dp selectable pill chip with ink fill when active. */
export function Chip({
  label,
  selected,
  onPress,
  accessibilityLabel,
  testID,
}: ChipProps) {
  const { colors, scheme } = useTheme();
  const isDark = scheme === 'dark';

  const handlePress = () => {
    if (Platform.OS !== 'web') {
      void Haptics.selectionAsync();
    }
    onPress();
  };

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected }}
      onPress={handlePress}
      style={({ pressed }) => ({
        minWidth: 64,
        height: 44,
        paddingHorizontal: 16,
        borderRadius: RADII.pill,
        borderWidth: selected && isDark ? 1.5 : 1,
        borderColor: selected
          ? isDark
            ? colors.text
            : colors.hero
          : colors.border,
        backgroundColor: selected
          ? colors.hero
          : pressed
            ? colors.surface2
            : colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
      })}
    >
      <AppText
        variant="callout"
        tone={selected ? 'onHero' : 'default'}
        tabular
      >
        {label}
      </AppText>
    </Pressable>
  );
}
