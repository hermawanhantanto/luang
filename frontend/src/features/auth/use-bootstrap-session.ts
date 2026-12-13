import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';
import {
  SchibstedGrotesk_700Bold,
  SchibstedGrotesk_800ExtraBold,
} from '@expo-google-fonts/schibsted-grotesk';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { subscribeQueryRuntimeListeners } from '@/lib/query-client';
import { fetchCurrentUserRequest } from './api';
import { useSessionStore } from './session.store';
import { clearTokens, loadTokens } from './token-storage';

/** Boots fonts, OS network/focus listeners, and initial session state once at app root. */
export function useBootstrapSession(): boolean {
  const status = useSessionStore((state) => state.status);
  const setAuthenticated = useSessionStore((state) => state.setAuthenticated);
  const setUnauthenticated = useSessionStore((state) => state.setUnauthenticated);

  const [fontsLoaded, fontError] = useFonts({
    SchibstedGrotesk_700Bold,
    SchibstedGrotesk_800ExtraBold,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  const fontsReady = fontsLoaded || Boolean(fontError);

  useEffect(() => {
    const unsubscribe = subscribeQueryRuntimeListeners();
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (status !== 'loading') {
      return;
    }

    let cancelled = false;

    const bootstrap = async () => {
      try {
        const stored = await loadTokens();
        if (cancelled) {
          return;
        }
        if (!stored) {
          setUnauthenticated();
          return;
        }
        const user = await fetchCurrentUserRequest();
        if (!cancelled) {
          setAuthenticated(user);
        }
      } catch {
        await clearTokens();
        if (!cancelled) {
          setUnauthenticated();
        }
      }
    };

    void bootstrap();

    return () => {
      cancelled = true;
    };
  }, [status, setAuthenticated, setUnauthenticated]);

  const isReady = fontsReady && status !== 'loading';

  useEffect(() => {
    if (isReady) {
      void SplashScreen.hideAsync();
    }
  }, [isReady]);

  return isReady;
}
