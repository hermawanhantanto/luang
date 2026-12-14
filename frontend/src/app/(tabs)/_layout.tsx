import { Tabs } from 'expo-router/js-tabs';
import { CalendarDotsIcon, GearSixIcon, HouseIcon } from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabIcon } from '@/components/ui/tab-icon';
import { FONTS } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Authenticated shell with the Material 3 navigation bar: Beranda, Riwayat, Atur. */
export default function TabsLayout() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 84 + insets.bottom,
          paddingTop: 10,
          paddingBottom: insets.bottom + 14,
        },
        tabBarLabelStyle: {
          fontFamily: FONTS.bodySemiBold,
          fontSize: 12,
          marginTop: 4,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Beranda',
          tabBarButtonTestID: 'tab-home',
          tabBarIcon: ({ focused }) => <TabIcon icon={HouseIcon} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'Riwayat',
          tabBarButtonTestID: 'tab-history',
          tabBarIcon: ({ focused }) => (
            <TabIcon icon={CalendarDotsIcon} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Atur',
          tabBarButtonTestID: 'tab-settings',
          tabBarIcon: ({ focused }) => <TabIcon icon={GearSixIcon} focused={focused} />,
        }}
      />
    </Tabs>
  );
}
