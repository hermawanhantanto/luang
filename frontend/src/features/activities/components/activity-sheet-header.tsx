import { CheckCircleIcon } from 'phosphor-react-native';
import { View } from 'react-native';
import { AppText } from '@/components/ui/text';
import { RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Props for the header of an activity's bottom sheet. */
export type ActivitySheetHeaderProps = {
  name: string;
  subtitle: string;
};

/** Icon tile, activity name and a one-line subtitle at the top of the tick and actions sheets. */
export function ActivitySheetHeader({ name, subtitle }: ActivitySheetHeaderProps) {
  const colors = useThemeColors();

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View
        style={{
          width: 48,
          height: 48,
          borderRadius: RADII.sm,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.surface2,
        }}
      >
        <CheckCircleIcon size={26} color={colors.textMuted} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="title" accessibilityRole="header" numberOfLines={2}>
          {name}
        </AppText>
        <AppText variant="footnote" tone="muted">
          {subtitle}
        </AppText>
      </View>
    </View>
  );
}
