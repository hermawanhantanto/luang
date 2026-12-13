import { ArrowLeftIcon } from 'phosphor-react-native';
import { Pressable, View } from 'react-native';
import { RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { AppText } from './text';

/** Props for the screen top bar with an optional back button and centered title. */
export type AppBarProps = {
  title?: string;
  quietTitle?: boolean;
  onBack?: () => void;
};

/** Top navigation bar matching DESIGN.md 48dp touch targets and layout grid. */
export function AppBar({ title, quietTitle = false, onBack }: AppBarProps) {
  const colors = useThemeColors();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 8,
        paddingVertical: 4,
        minHeight: 56,
      }}
    >
      {onBack ? (
        <Pressable
          testID="appbar-back-button"
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          onPress={onBack}
          style={({ pressed }) => ({
            width: 48,
            height: 48,
            borderRadius: RADII.pill,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: pressed ? colors.surface2 : 'transparent',
          })}
        >
          <ArrowLeftIcon size={24} weight="regular" color={colors.text} />
        </Pressable>
      ) : (
        <View style={{ width: 48, height: 48 }} />
      )}

      <View style={{ flex: 1, alignItems: 'center', paddingHorizontal: 8 }}>
        {title ? (
          <AppText
            variant={quietTitle ? 'footnote' : 'headline'}
            tone={quietTitle ? 'muted' : 'default'}
            numberOfLines={1}
          >
            {title}
          </AppText>
        ) : null}
      </View>

      <View style={{ width: 48, height: 48 }} />
    </View>
  );
}
