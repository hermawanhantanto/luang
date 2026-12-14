import { CheckCircleIcon, ProhibitIcon, StarIcon, type Icon } from 'phosphor-react-native';
import { View } from 'react-native';
import { AppText } from '@/components/ui/text';
import type { StarProgress } from '@/features/activities/types';
import { RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Props for the streak conditions strip. */
export type GoalPillsProps = {
  stars: StarProgress;
  safeLimits: number;
  totalLimits: number;
  limitsKnown: boolean;
};

type PillTone = 'neutral' | 'ok' | 'over';

function GoalPill({ testID, icon: IconComponent, label, tone }: { testID: string; icon: Icon; label: string; tone: PillTone }) {
  const colors = useThemeColors();
  const iconColor =
    tone === 'ok' ? colors.primaryInk : tone === 'over' ? colors.over : colors.textMuted;

  return (
    <View
      testID={testID}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        height: 32,
        paddingLeft: 8,
        paddingRight: 12,
        borderRadius: RADII.pill,
        backgroundColor: tone === 'ok' ? colors.primarySoft : colors.surface,
        borderWidth: tone === 'ok' ? 0 : 1,
        borderColor: colors.border,
      }}
    >
      <IconComponent size={16} weight="fill" color={iconColor} />
      <AppText variant="footnote" tabular>
        {label}
      </AppText>
    </View>
  );
}

/** "Syarat streak hari ini": starred activities done, and limits kept. */
export function GoalPills({ stars, safeLimits, totalLimits, limitsKnown }: GoalPillsProps) {
  const starsOk = stars.total > 0 && stars.done === stars.total;
  const limitsOk = limitsKnown && totalLimits > 0 && safeLimits === totalLimits;
  const limitsTone: PillTone = !limitsKnown || totalLimits === 0 ? 'neutral' : limitsOk ? 'ok' : 'over';
  const limitsLabel = limitsKnown ? `Batas aman ${safeLimits}/${totalLimits}` : `Batas aman –/${totalLimits}`;

  return (
    <View accessibilityLabel="Syarat streak hari ini" style={{ gap: 8 }}>
      <AppText variant="footnote" tone="muted">
        Syarat streak hari ini
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <GoalPill
          testID="goal-pill-stars"
          icon={starsOk ? CheckCircleIcon : StarIcon}
          label={`Bintang ${stars.done}/${stars.total}`}
          tone={starsOk ? 'ok' : 'neutral'}
        />
        <GoalPill
          testID="goal-pill-limits"
          icon={limitsOk ? CheckCircleIcon : ProhibitIcon}
          label={limitsLabel}
          tone={limitsTone}
        />
      </View>
    </View>
  );
}
