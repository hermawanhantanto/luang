import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { FONTS } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { TimeStatementCard } from '../components/time-statement-card';

/** Props for the WelcomeScreen allowing route handlers to stay decoupled from UI. */
export type WelcomeScreenProps = {
  onStart: () => void;
  onSignIn: () => void;
};

/** First screen introducing Luang's time-as-balance metaphor and entry actions. */
export function WelcomeScreen({ onStart, onSignIn }: WelcomeScreenProps) {
  const colors = useThemeColors();

  return (
    <SafeAreaView
      testID="welcome-screen"
      edges={['top', 'bottom']}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'space-between',
          paddingHorizontal: 16,
          paddingTop: 24,
          paddingBottom: 20,
        }}
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 8,
            paddingVertical: 24,
          }}
        >
          <TimeStatementCard />
        </View>

        <View style={{ gap: 24 }}>
          <View style={{ gap: 12 }}>
            <AppText variant="display" accessibilityRole="header">
              {'Waktumu itu saldo.\nPakai dengan sadar.'}
            </AppText>
            <AppText variant="body" tone="muted">
              Luang menunjukkan ke mana jam-jammu pergi, mengingatkan saat scroll
              kebablasan, dan merekap harimu cukup dengan suara.
            </AppText>
          </View>

          <View style={{ gap: 12, alignItems: 'center' }}>
            <Button
              testID="welcome-start-button"
              label="Mulai"
              variant="primary"
              onPress={onStart}
              style={{ width: '100%' }}
            />

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: 40,
              }}
            >
              <AppText variant="footnote" tone="muted">
                Sudah punya akun?{' '}
              </AppText>
              <Pressable
                testID="welcome-signin-link"
                accessibilityRole="link"
                accessibilityLabel="Masuk"
                hitSlop={10}
                onPress={onSignIn}
              >
                <AppText
                  variant="footnote"
                  tone="primaryInk"
                  style={{ fontFamily: FONTS.bodySemiBold }}
                >
                  Masuk
                </AppText>
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
