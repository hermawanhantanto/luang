import { act, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { useSessionStore } from '@/features/auth/session.store';
import {
  getCachedTokens,
  resetTokenCache,
  saveTokens,
} from '@/features/auth/token-storage';
import { apiRequest, resetAuthRefreshQueue } from '@/lib/api-client';
import { queryClient } from '@/lib/query-client';

function mockJsonResponse(status: number, body: unknown): Response {
  const response = {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
  return response;
}

describe('Auth refresh interceptor end-to-end flows', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    resetTokenCache();
    resetAuthRefreshQueue();
    queryClient.clear();
    jest.clearAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    queryClient.clear();
  });

  it(
    'silently refreshes an expired access token on cold launch and lands on Home',
    async () => {
      await saveTokens({
        accessToken: 'expired-overnight-access',
        refreshToken: 'valid-30-day-refresh',
      });
      resetTokenCache();
      useSessionStore.setState({ status: 'loading', user: null });

      let refreshCalls = 0;
      globalThis.fetch = jest.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        const headers = (init?.headers ?? {}) as Record<string, string>;

        if (url.endsWith('/refresh-token')) {
          refreshCalls += 1;
          return mockJsonResponse(200, {
            status: 'success',
            data: {
              accessToken: 'fresh-access-token',
              refreshToken: 'rotated-refresh-token',
            },
            message: 'Token refreshed',
          });
        }

        if (headers.Authorization === 'Bearer fresh-access-token') {
          return mockJsonResponse(200, {
            status: 'success',
            data: {
              name: 'Dimas',
              email: 'dimas@example.com',
              dateOfBirth: '2001-03-14',
              gender: 'MALE',
              remainingHours: 270280,
            },
            message: 'Success',
          });
        }

        return mockJsonResponse(401, {
          status: 'error',
          data: null,
          message: 'Invalid or expired access token',
        });
      }) as unknown as typeof fetch;

      await renderRouter('./src/app');

      await waitFor(() => {
        expect(screen.getByTestId('home-screen')).toBeTruthy();
        expect(screen.getByTestId('home-greeting')).toHaveTextContent(/, Dimas$/);
      });

      expect(refreshCalls).toBe(1);
      expect(getCachedTokens()).toEqual({
        accessToken: 'fresh-access-token',
        refreshToken: 'rotated-refresh-token',
      });
    },
    30_000,
  );

  it(
    'keeps the user on Home during 3 parallel 401 requests and redirects to Welcome when refresh fails',
    async () => {
      await saveTokens({
        accessToken: 'expired-access-1',
        refreshToken: 'refresh-1',
      });
      useSessionStore.setState({
        status: 'ready',
        user: { name: 'Dimas', email: 'dimas@example.com' },
      });

      let activeAccess = 'access-2';
      let refreshCount = 0;
      let shouldFailNextRefresh = false;

      globalThis.fetch = jest.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        const headers = (init?.headers ?? {}) as Record<string, string>;

        if (url.endsWith('/refresh-token')) {
          refreshCount += 1;
          await Promise.resolve();
          await Promise.resolve();
          if (shouldFailNextRefresh) {
            return mockJsonResponse(401, {
              status: 'error',
              data: null,
              message: 'Invalid or expired refresh token',
            });
          }
          activeAccess = 'access-2';
          return mockJsonResponse(200, {
            status: 'success',
            data: { accessToken: activeAccess, refreshToken: 'refresh-2' },
            message: 'Token refreshed',
          });
        }

        if (headers.Authorization === `Bearer ${activeAccess}`) {
          return mockJsonResponse(200, {
            status: 'success',
            data: { ok: true },
            message: 'Success',
          });
        }

        return mockJsonResponse(401, {
          status: 'error',
          data: null,
          message: 'Invalid or expired access token',
        });
      }) as unknown as typeof fetch;

      await renderRouter('./src/app');
      expect(screen.getByTestId('home-screen')).toBeTruthy();

      const parallelResults = await Promise.all([
        apiRequest('/me', { authenticated: true }),
        apiRequest('/days/today', { authenticated: true }),
        apiRequest('/apps', { authenticated: true }),
      ]);

      expect(parallelResults).toHaveLength(3);
      expect(refreshCount).toBe(1);
      expect(screen.getByTestId('home-screen')).toBeTruthy();

      activeAccess = 'unreachable-token';
      shouldFailNextRefresh = true;

      await act(async () => {
        await Promise.allSettled([
          apiRequest('/me', { authenticated: true }),
          apiRequest('/days/today', { authenticated: true }),
          apiRequest('/apps', { authenticated: true }),
        ]);
      });

      await waitFor(() => {
        expect(screen.getByTestId('welcome-screen')).toBeTruthy();
      });
      expect(refreshCount).toBe(2);
      expect(getCachedTokens()).toBeNull();
    },
    30_000,
  );
});
