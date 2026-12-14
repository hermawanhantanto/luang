import '@/theme/global.css';

import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ToastHost } from '@/components/ui/toast-host';
import { useSessionStore } from '@/features/auth/session.store';
import { useBootstrapSession } from '@/features/auth/use-bootstrap-session';
import { queryClient } from '@/lib/query-client';
import { ThemeProvider } from '@/theme/theme-provider';

void SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const status = useSessionStore((state) => state.status);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={status === 'unauthenticated'}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>

      <Stack.Protected guard={status === 'setup'}>
        <Stack.Screen name="(setup)" />
      </Stack.Protected>

      <Stack.Protected guard={status === 'ready'}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="voice/plan" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="voice/recap" options={{ animation: 'slide_from_bottom' }} />
      </Stack.Protected>
    </Stack>
  );
}

/** Root layout wiring providers, theme variables, toast host and protected route groups. */
export default function RootLayout() {
  const isReady = useBootstrapSession();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            {isReady ? <RootNavigator /> : null}
            <ToastHost />
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
