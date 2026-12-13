import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, type RenderOptions } from '@testing-library/react-native';
import type { ReactElement, ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ToastHost } from '@/components/ui/toast-host';
import { useThemeStore } from '@/theme/theme.store';
import { ThemeProvider } from '@/theme/theme-provider';
import type { ThemePreference } from '@/theme/tokens';

function createTestQueryClient(): QueryClient {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false, gcTime: Infinity },
    },
  });
  return client;
}

type ProviderOptions = RenderOptions & {
  queryClient?: QueryClient;
  themePreference?: ThemePreference;
};

/** Renders a component wrapped in Luang's Query, SafeArea, Theme and Toast providers. */
export async function renderWithProviders(
  ui: ReactElement,
  {
    queryClient = createTestQueryClient(),
    themePreference = 'system',
    ...options
  }: ProviderOptions = {},
) {
  useThemeStore.setState({ preference: themePreference });

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            {children}
            <ToastHost />
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    );
  }

  const result = await render(ui, { wrapper: Wrapper, ...options });
  return { ...result, queryClient };
}
