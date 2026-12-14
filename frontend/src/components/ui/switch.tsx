import * as Haptics from 'expo-haptics';
import { Platform, Pressable, View } from 'react-native';
import { RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Props for the Luang toggle switch matching DESIGN.md. */
export type ToggleSwitchProps = {
  value: boolean;
  onValueChange: (nextValue: boolean) => void;
  accessibilityLabel: string;
  disabled?: boolean;
  testID?: string;
};

/** Pill switch (52x32) with ink fill and lime thumb when active. */
export function ToggleSwitch({
  value,
  onValueChange,
  accessibilityLabel,
  disabled = false,
  testID,
}: ToggleSwitchProps) {
  const colors = useThemeColors();

  const handlePress = () => {
    if (disabled) {
      return;
    }
    if (Platform.OS !== 'web') {
      void Haptics.selectionAsync();
    }
    onValueChange(!value);
  };

  return (
    <Pressable
      testID={testID}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      hitSlop={8}
      onPress={handlePress}
      style={{
        width: 52,
        height: 32,
        borderRadius: RADII.pill,
        borderWidth: 2,
        borderColor: value ? colors.hero : colors.control,
        backgroundColor: value ? colors.hero : colors.surface2,
        justifyContent: 'center',
        paddingHorizontal: 4,
        opacity: disabled ? 0.45 : 1,
      }}
    >
      <View
        style={{
          width: 20,
          height: 20,
          borderRadius: RADII.pill,
          backgroundColor: value ? colors.primary : colors.control,
          transform: [{ translateX: value ? 20 : 0 }],
        }}
      />
    </Pressable>
  );
}
