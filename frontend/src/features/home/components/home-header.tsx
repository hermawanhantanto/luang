import { View } from 'react-native';
import { AppText } from '@/components/ui/text';

/** Props for the Home greeting header. */
export type HomeHeaderProps = {
  dateLabel: string;
  greeting: string;
};

/** Date line and "Sore, Dimas" greeting at the top of Home. */
export function HomeHeader({ dateLabel, greeting }: HomeHeaderProps) {
  return (
    <View style={{ gap: 2, paddingTop: 8 }}>
      <AppText variant="footnote" tone="muted">
        {dateLabel}
      </AppText>
      <AppText testID="home-greeting" variant="title" accessibilityRole="header">
        {greeting}
      </AppText>
    </View>
  );
}
