import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar } from '@/components/ui/app-bar';
import { AppText } from '@/components/ui/text';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Placeholder sign-in route replaced in the sign-in task. */
export default function SignInRoute() {
  const colors = useThemeColors();

  return (
    <SafeAreaView
      testID="signin-placeholder"
      edges={['top', 'bottom']}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <AppBar onBack={() => router.back()} />
      <AppText variant="title" style={{ paddingHorizontal: 16 }}>
        Masuk ke Luang
      </AppText>
    </SafeAreaView>
  );
}
