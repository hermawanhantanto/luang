import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { useSessionStore } from '@/features/auth/session.store';
import { clearTokens } from '@/features/auth/token-storage';
import { formatIndonesianNumber } from '@/lib/format';
import { queryClient } from '@/lib/query-client';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Authenticated landing placeholder confirming successful sign-in and onboarding. */
export default function HomePlaceholderRoute() {
  const user = useSessionStore((state) => state.user);
  const setUnauthenticated = useSessionStore((state) => state.setUnauthenticated);
  const colors = useThemeColors();

  const handleSignOut = async () => {
    await clearTokens();
    queryClient.clear();
    setUnauthenticated();
  };

  return (
    <SafeAreaView
      testID="home-screen"
      edges={['top', 'bottom']}
      style={{ flex: 1, backgroundColor: colors.background, padding: 16 }}
    >
      <View style={{ flex: 1, justifyContent: 'space-between' }}>
        <View style={{ gap: 8, paddingTop: 16 }}>
          <AppText variant="caption" tone="muted">
            Beranda
          </AppText>
          <AppText variant="title">
            {user?.name ? `Halo, ${user.name}` : 'Halo'}
          </AppText>
          {user?.email ? (
            <AppText variant="footnote" tone="muted">
              {user.email}
            </AppText>
          ) : null}
          {typeof user?.remainingHours === 'number' ? (
            <AppText variant="callout" tone="primaryInk" tabular>
              Sisa waktu sadar: {formatIndonesianNumber(user.remainingHours)} jam
            </AppText>
          ) : null}
        </View>

        <Button
          testID="home-signout-button"
          label="Keluar"
          variant="tonal"
          onPress={() => {
            void handleSignOut();
          }}
        />
      </View>
    </SafeAreaView>
  );
}
