import {
  focusManager,
  onlineManager,
  QueryClient,
} from '@tanstack/react-query';
import * as Network from 'expo-network';
import { AppState, Platform, type AppStateStatus } from 'react-native';
import { ApiError } from './api-error';

/** Creates a QueryClient tuned for mobile retries and background sync. */
export function createQueryClient(): QueryClient {
  const client = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: (failureCount, error) => {
          if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
            return false;
          }
          const shouldRetry = failureCount < 2;
          return shouldRetry;
        },
      },
      mutations: {
        retry: false,
      },
    },
  });
  return client;
}

/** Shared QueryClient instance used by the app and cleared on sign-out. */
export const queryClient = createQueryClient();

/** Connects TanStack Query focus and online managers to native OS events. */
export function subscribeQueryRuntimeListeners(): () => void {
  if (Platform.OS === 'web') {
    return () => undefined;
  }

  const onAppStateChange = (status: AppStateStatus) => {
    focusManager.setFocused(status === 'active');
  };

  const appStateSub = AppState.addEventListener('change', onAppStateChange);

  let removeNetworkListener: (() => void) | null = null;

  onlineManager.setEventListener((setOnline) => {
    const networkSub = Network.addNetworkStateListener((state) => {
      const connected = Boolean(state.isConnected);
      setOnline(connected);
    });
    removeNetworkListener = () => {
      networkSub.remove();
    };
    return removeNetworkListener;
  });

  return () => {
    appStateSub.remove();
    removeNetworkListener?.();
  };
}
