import { RepeatIcon } from 'phosphor-react-native';
import { View } from 'react-native';
import { AppText } from '@/components/ui/text';
import { RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Props for the routine note in the actions sheet. */
export type RoutineNoticeProps = {
  repeatLabel: string;
};

/** Explains that deleting a routine's activity only removes today's copy. */
export function RoutineNotice({ repeatLabel }: RoutineNoticeProps) {
  const colors = useThemeColors();

  return (
    <View
      testID="activity-routine-notice"
      style={{ flexDirection: 'row', gap: 12, padding: 16, borderRadius: RADII.md, backgroundColor: colors.surface2 }}
    >
      <RepeatIcon size={20} color={colors.textMuted} />
      <View style={{ flex: 1, gap: 4 }}>
        <AppText variant="callout">{`Bagian dari rutinitas ${repeatLabel}`}</AppText>
        <AppText variant="footnote" tone="muted">
          Hapus hanya untuk hari ini. Rutinitasnya tetap jalan dan muncul lagi di jadwal berikutnya.
        </AppText>
      </View>
    </View>
  );
}
