import type { ReactNode } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColors } from '@/theme/use-theme-colors';
import { AppBar } from './app-bar';
import { AppText } from './text';

/** Props for a screen that is not built yet. */
export type PlaceholderScreenProps = {
  title: string;
  description: string;
  testID?: string;
  onBack?: () => void;
  children?: ReactNode;
};

/** Simple "coming soon" screen used by routes whose real UI is not built yet. */
export function PlaceholderScreen({
  title,
  description,
  testID,
  onBack,
  children,
}: PlaceholderScreenProps) {
  const colors = useThemeColors();

  return (
    <SafeAreaView
      testID={testID}
      edges={['top']}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      {onBack ? <AppBar onBack={onBack} /> : null}
      <View style={{ flex: 1, padding: 16, gap: 8, paddingTop: onBack ? 8 : 24 }}>
        <AppText variant="title" accessibilityRole="header">
          {title}
        </AppText>
        <AppText variant="body" tone="muted">
          {description}
        </AppText>
        {children}
      </View>
    </SafeAreaView>
  );
}
