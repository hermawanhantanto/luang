import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar } from '@/components/ui/app-bar';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Props for the shared authentication screen frame. */
export type AuthScreenLayoutProps = {
  testID?: string;
  stepTitle?: string;
  onBack?: () => void;
  children: ReactNode;
  footer: ReactNode;
};

/** Shared layout shell for Sign-in and Sign-up screens with sticky bottom footer. */
export function AuthScreenLayout({
  testID,
  stepTitle,
  onBack,
  children,
  footer,
}: AuthScreenLayoutProps) {
  const colors = useThemeColors();

  return (
    <SafeAreaView
      testID={testID}
      edges={['top', 'bottom']}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <AppBar title={stepTitle} quietTitle={Boolean(stepTitle)} onBack={onBack} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 16,
            paddingTop: 8,
            paddingBottom: 24,
            gap: 16,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>

        <View
          style={{
            paddingHorizontal: 16,
            paddingTop: 12,
            paddingBottom: 16,
            gap: 10,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            backgroundColor: colors.background,
          }}
        >
          {footer}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
