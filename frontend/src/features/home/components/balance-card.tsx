import { EyeIcon, EyeSlashIcon } from 'phosphor-react-native';
import { Pressable, View } from 'react-native';
import { AppText } from '@/components/ui/text';
import { formatIndonesianNumber } from '@/lib/format';
import { FONTS, RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import type { SpendBreakdown } from '../types';
import { SpendBar } from './spend-bar';

/** Props for the awake-hours balance card. */
export type BalanceCardProps = {
  remainingHours: number | null;
  lifeLeftText: string | null;
  hidden: boolean;
  spend: SpendBreakdown;
  onToggleHidden: () => void;
};

/** Dark hero card with the remaining awake hours, an eye toggle and today's spent-time bar. */
export function BalanceCard({
  remainingHours,
  lifeLeftText,
  hidden,
  spend,
  onToggleHidden,
}: BalanceCardProps) {
  const colors = useThemeColors();
  const hasBalance = typeof remainingHours === 'number';
  const subText = hidden
    ? 'Disembunyikan. Ketuk ikon mata untuk melihat.'
    : lifeLeftText;
  const EyeComponent = hidden ? EyeSlashIcon : EyeIcon;

  return (
    <View
      testID="balance-card"
      accessibilityLabel="Sisa waktu sadar"
      style={{ gap: 8, padding: 20, paddingBottom: 16, borderRadius: RADII.lg, backgroundColor: colors.hero }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginRight: -12 }}>
        <AppText variant="caption" tone="heroMuted">
          Sisa waktu sadar
        </AppText>
        <Pressable
          testID="balance-eye-button"
          accessibilityRole="button"
          accessibilityLabel={hidden ? 'Tampilkan sisa waktu' : 'Sembunyikan sisa waktu'}
          onPress={onToggleHidden}
          style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
        >
          <EyeComponent size={22} color={colors.heroMuted} />
        </Pressable>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: -8 }}>
        <AppText
          testID="balance-value"
          variant="balance"
          tone="primary"
          numberOfLines={1}
          adjustsFontSizeToFit
          accessibilityLabel={hidden ? 'Sisa waktu disembunyikan' : undefined}
        >
          {hidden ? '•••.•••' : hasBalance ? formatIndonesianNumber(remainingHours) : '–'}
        </AppText>
        <AppText tone="onHero" style={{ fontFamily: FONTS.displayBold, fontSize: 17 }}>
          jam
        </AppText>
      </View>

      {subText ? (
        <AppText testID="balance-subtext" variant="footnote" tone="heroMuted">
          {subText}
        </AppText>
      ) : null}

      <View style={{ marginTop: 8 }}>
        <SpendBar spend={spend} />
      </View>
    </View>
  );
}
