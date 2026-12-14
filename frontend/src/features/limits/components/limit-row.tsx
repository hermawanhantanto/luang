import { CheckCircleIcon, HourglassMediumIcon, ProhibitIcon } from 'phosphor-react-native';
import { View } from 'react-native';
import { AppText } from '@/components/ui/text';
import { formatDuration } from '@/lib/format';
import { RADII, type ThemeColors } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { describeLimitRow } from '../limits.helpers';
import type { LimitRowModel, LimitStatus } from '../types';
import { AppIconTile } from './app-icon-tile';

/** Props for one "Batas hari ini" row. */
export type LimitRowProps = {
  row: LimitRowModel;
  iconUri?: string | null;
};

const STATUS_ICONS = {
  safe: CheckCircleIcon,
  warn: HourglassMediumIcon,
  over: ProhibitIcon,
} as const;

function statusColor(status: LimitStatus, colors: ThemeColors): string {
  const map: Record<LimitStatus, string> = {
    safe: colors.safe,
    warn: colors.warn,
    over: colors.over,
  };
  const color = map[status];
  return color;
}

/** App icon, usage of its daily limit as a bar, and a note on what is left or how far over. */
export function LimitRow({ row, iconUri }: LimitRowProps) {
  const colors = useThemeColors();
  const color = statusColor(row.status, colors);
  const StatusIcon = STATUS_ICONS[row.status];
  const note = describeLimitRow(row);

  return (
    <View
      testID={`limit-row-${row.packageName}`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 12,
        borderRadius: RADII.md,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.cardHairline,
      }}
    >
      <AppIconTile label={row.label} iconUri={iconUri} />

      <View style={{ flex: 1, gap: 6 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <AppText variant="callout" numberOfLines={1} style={{ flex: 1 }}>
            {row.label}
          </AppText>
          <AppText variant="footnote" tone="muted" tabular>
            <AppText variant="footnote" tabular style={{ fontWeight: '700' }}>
              {row.usedMinutes}
            </AppText>
            {` / ${row.limitMinutes}m`}
          </AppText>
        </View>

        <View
          accessibilityRole="progressbar"
          accessibilityLabel={`${row.label} ${row.percent} persen dari batas`}
          accessibilityValue={{ min: 0, max: 100, now: row.percent }}
          style={{ height: 8, borderRadius: RADII.pill, backgroundColor: colors.surface2, overflow: 'hidden' }}
        >
          <View
            testID={`limit-fill-${row.packageName}`}
            style={{ width: `${row.percent}%`, height: '100%', borderRadius: RADII.pill, backgroundColor: color }}
          />
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <StatusIcon size={14} weight="fill" color={color} />
          <AppText variant="footnote" tone={row.status === 'over' ? 'default' : 'muted'} style={{ fontSize: 12 }}>
            {`${note.prefix} ${formatDuration(note.minutes)}`}
          </AppText>
        </View>
      </View>
    </View>
  );
}
