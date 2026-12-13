import type { Icon } from 'phosphor-react-native';
import { View } from 'react-native';
import { AppText, type TextTone } from '@/components/ui/text';
import { RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Category determining badge and duration emphasis on the welcome statement card. */
export type StatementRowKind = 'activity' | 'screen' | 'untracked';

/** Props for a single line item in the Welcome time-statement preview. */
export type StatementRowProps = {
  icon: Icon;
  name: string;
  duration: string;
  kind: StatementRowKind;
};

const MUTED_TILE_BG = 'rgba(244, 245, 240, 0.10)';

/** Displays one activity, scroll, or untracked row inside TimeStatementCard. */
export function StatementRow({
  icon: IconComponent,
  name,
  duration,
  kind,
}: StatementRowProps) {
  const colors = useThemeColors();
  const isActivity = kind === 'activity';
  const tileBackground = isActivity ? colors.primary : MUTED_TILE_BG;
  const iconColor = isActivity ? colors.onPrimary : colors.onHero;
  const durationTone: TextTone = isActivity
    ? 'primary'
    : kind === 'screen'
      ? 'over'
      : 'heroMuted';

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 8,
      }}
    >
      <View
        style={{
          width: 30,
          height: 30,
          borderRadius: RADII.pill,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: tileBackground,
        }}
      >
        <IconComponent size={16} weight="regular" color={iconColor} />
      </View>

      <AppText
        variant="footnote"
        tone="onHero"
        numberOfLines={1}
        style={{ flex: 1, fontWeight: '600' }}
      >
        {name}
      </AppText>

      <AppText
        variant="footnote"
        tone={durationTone}
        tabular
        style={{ fontWeight: '600' }}
      >
        {duration}
      </AppText>
    </View>
  );
}
