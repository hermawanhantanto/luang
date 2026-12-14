import type { Icon } from 'phosphor-react-native';
import { View } from 'react-native';
import { RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Props for one Material 3 navigation bar icon. */
export type TabIconProps = {
  icon: Icon;
  focused: boolean;
};

/** Navigation bar icon inside a 64x32 pill that fills with primary-soft when its tab is active. */
export function TabIcon({ icon: IconComponent, focused }: TabIconProps) {
  const colors = useThemeColors();

  return (
    <View
      style={{
        width: 64,
        height: 32,
        borderRadius: RADII.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: focused ? colors.primarySoft : 'transparent',
      }}
    >
      <IconComponent
        size={22}
        weight={focused ? 'fill' : 'regular'}
        color={focused ? colors.text : colors.textMuted}
      />
    </View>
  );
}
