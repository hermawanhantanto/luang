import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar } from '@/components/ui/app-bar';
import { AppText } from '@/components/ui/text';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Placeholder sign-up route replaced in the sign-up task. */
export default function SignUpRoute() {
  const colors = useThemeColors();

  return (
    <SafeAreaView
      testID="signup-placeholder"
      edges={['top', 'bottom']}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <AppBar title="Langkah 2 dari 4" quietTitle onBack={() => router.back()} />
      <AppText variant="title" style={{ paddingHorizontal: 16 }}>
        Simpan sisa waktumu
      </AppText>
    </SafeAreaView>
  );
}
