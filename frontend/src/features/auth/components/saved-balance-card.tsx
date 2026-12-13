import { HourglassMediumIcon } from 'phosphor-react-native';
import { View } from 'react-native';
import { AppText } from '@/components/ui/text';
import { formatIndonesianNumber } from '@/lib/format';
import { FONTS, RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Props for the saved-balance summary banner on the Sign-up screen. */
export type SavedBalanceCardProps = {
  awakeHours: number;
};

/** Ink summary card connecting the sign-up ask to the user's awake-hours balance. */
export function SavedBalanceCard({ awakeHours }: SavedBalanceCardProps) {
  const colors = useThemeColors();
  const formattedHours = formatIndonesianNumber(awakeHours);

  return (
    <View
      testID="saved-balance-card"
      accessible
      accessibilityLabel={`Siap disimpan ${formattedHours} jam sadar`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: RADII.md,
        backgroundColor: colors.hero,
      }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: RADII.pill,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.primary,
        }}
      >
        <HourglassMediumIcon size={22} weight="fill" color={colors.onPrimary} />
      </View>

      <View style={{ gap: 2, flex: 1 }}>
        <AppText variant="caption" tone="heroMuted">
          Siap disimpan
        </AppText>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
          <AppText
            tone="primary"
            tabular
            style={{
              fontFamily: FONTS.displayExtraBold,
              fontSize: 26,
              lineHeight: 28,
              letterSpacing: -0.78,
            }}
          >
            {formattedHours}
          </AppText>
          <AppText variant="footnote" tone="onHero">
            jam sadar
          </AppText>
        </View>
      </View>
    </View>
  );
}
