import { View } from 'react-native';
import { AppText } from '@/components/ui/text';
import { formatDuration } from '@/lib/format';
import { RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import type { SpendBreakdown } from '../types';

/** Props for today's spent-time bar. */
export type SpendBarProps = {
  spend: SpendBreakdown;
};

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <View style={{ width: 8, height: 8, borderRadius: RADII.pill, backgroundColor: color }} />
      <AppText variant="footnote" tone="heroMuted" style={{ fontSize: 12 }}>
        {label}
      </AppText>
    </View>
  );
}

/** "Terpakai hari ini" total with a three-part bar: activities, app usage, untracked. */
export function SpendBar({ spend }: SpendBarProps) {
  const colors = useThemeColors();
  const segments = [
    { key: 'activity', minutes: spend.activityMinutes, color: colors.primary },
    { key: 'apps', minutes: spend.appUsageMinutes, color: colors.over },
    { key: 'untracked', minutes: spend.untrackedMinutes, color: colors.heroTrack },
  ].filter((segment) => segment.minutes > 0);

  const activityText = `Aktivitas ${formatDuration(spend.activityMinutes)}`;
  const appsText = `Aplikasi ${formatDuration(spend.appUsageMinutes)}`;
  const untrackedText = `Belum tercatat ${formatDuration(spend.untrackedMinutes)}`;

  return (
    <View style={{ gap: 10, paddingTop: 14, borderTopWidth: 1, borderTopColor: colors.heroDivider }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <AppText variant="footnote" tone="heroMuted">
          Terpakai hari ini
        </AppText>
        <AppText testID="spend-total" variant="callout" tone="onHero" tabular>
          {formatDuration(spend.totalMinutes)}
        </AppText>
      </View>

      <View
        accessibilityRole="image"
        accessibilityLabel={`Aktivitas ${formatDuration(spend.activityMinutes)}, pemakaian aplikasi ${formatDuration(spend.appUsageMinutes)}, belum tercatat ${formatDuration(spend.untrackedMinutes)}`}
        style={{
          flexDirection: 'row',
          height: 10,
          gap: 2,
          borderRadius: RADII.pill,
          overflow: 'hidden',
          backgroundColor: segments.length === 0 ? colors.heroTrack : 'transparent',
        }}
      >
        {segments.map((segment) => (
          <View
            key={segment.key}
            testID={`spend-segment-${segment.key}`}
            style={{ flex: segment.minutes, backgroundColor: segment.color }}
          />
        ))}
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 4 }}>
        <LegendItem color={colors.primary} label={activityText} />
        <LegendItem color={colors.over} label={appsText} />
        <LegendItem color={colors.heroTrackDot} label={untrackedText} />
      </View>
    </View>
  );
}
