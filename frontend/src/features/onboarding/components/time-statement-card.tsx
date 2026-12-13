import {
  BookOpenTextIcon,
  LaptopIcon,
  PersonSimpleRunIcon,
  QuestionIcon,
  TiktokLogoIcon,
  type Icon,
} from 'phosphor-react-native';
import { View } from 'react-native';
import { AppText } from '@/components/ui/text';
import { FONTS, RADII } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme-colors';
import { StatementRow, type StatementRowKind } from './statement-row';

type PreviewItem = {
  id: string;
  icon: Icon;
  name: string;
  duration: string;
  kind: StatementRowKind;
};

const PREVIEW_ITEMS: PreviewItem[] = [
  { id: 'work', icon: LaptopIcon, name: 'Kerja', duration: '-3j 15m', kind: 'activity' },
  { id: 'tiktok', icon: TiktokLogoIcon, name: 'TikTok', duration: '-1j 04m', kind: 'screen' },
  { id: 'read', icon: BookOpenTextIcon, name: 'Baca buku', duration: '-35m', kind: 'activity' },
  { id: 'run', icon: PersonSimpleRunIcon, name: 'Lari sore', duration: '-40m', kind: 'activity' },
  {
    id: 'untracked',
    icon: QuestionIcon,
    name: 'Belum tercatat',
    duration: '-4j 12m',
    kind: 'untracked',
  },
];

const HEADER_BORDER_COLOR = 'rgba(244, 245, 240, 0.14)';

/** Tilted bank-statement preview card showing how Luang frames daily time. */
export function TimeStatementCard() {
  const { colors, scheme } = useTheme();
  const isDark = scheme === 'dark';

  return (
    <View
      testID="welcome-statement-card"
      accessible
      accessibilityLabel="Contoh mutasi waktu harian"
      style={{
        width: '100%',
        maxWidth: 320,
        padding: 18,
        borderRadius: RADII.lg,
        backgroundColor: colors.hero,
        borderWidth: isDark ? 1 : 0,
        borderColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'transparent',
        transform: [{ rotate: '-2deg' }],
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: isDark ? 0.55 : 0.22,
        shadowRadius: 24,
        elevation: 10,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          paddingBottom: 12,
          marginBottom: 4,
          borderBottomWidth: 1,
          borderBottomColor: HEADER_BORDER_COLOR,
        }}
      >
        <AppText variant="caption" tone="heroMuted">
          Mutasi waktu · Kamis
        </AppText>
        <AppText
          tone="primary"
          tabular
          style={{
            fontFamily: FONTS.displayExtraBold,
            fontSize: 22,
            lineHeight: 24,
            letterSpacing: -0.44,
          }}
        >
          16j 0m
        </AppText>
      </View>

      {PREVIEW_ITEMS.map((item) => (
        <StatementRow
          key={item.id}
          icon={item.icon}
          name={item.name}
          duration={item.duration}
          kind={item.kind}
        />
      ))}
    </View>
  );
}
