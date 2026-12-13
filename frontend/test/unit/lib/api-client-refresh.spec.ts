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

/**
 * Simulates the backend's strict single-use rotating refresh token behavior:
 * reusing a refresh token immediately revokes the entire token family.
 */
function createRotatingBackendMock(initialValidRefresh: string) {
  let activeAccessToken = 'access-v2';
  let activeRefreshToken = initialValidRefresh;
  const usedRefreshTokens = new Set<string>();
  let familyRevoked = false;
  let refreshCalls = 0;

  const fetchMock = jest.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const headers = (init?.headers ?? {}) as Record<string, string>;

    if (url.endsWith('/refresh-token')) {
      refreshCalls += 1;
      const body = JSON.parse(String(init?.body ?? '{}')) as {
        refreshToken?: string;
      };
      const submitted = body.refreshToken ?? '';

      // Simulate slight server latency so concurrent callers overlap realistically
      await new Promise((resolve) => setTimeout(resolve, 15));

      if (familyRevoked || usedRefreshTokens.has(submitted)) {
        familyRevoked = true;
        return mockJsonResponse(401, {
          status: 'error',
          data: null,
          message: 'Invalid or expired refresh token',
        });
      }

      if (submitted !== activeRefreshToken) {
        return mockJsonResponse(401, {
          status: 'error',
          data: null,
          message: 'Invalid or expired refresh token',
        });
      }

      usedRefreshTokens.add(submitted);
      activeAccessToken = `access-v${refreshCalls + 1}`;
      activeRefreshToken = `refresh-v${refreshCalls + 1}`;
      return mockJsonResponse(200, {
        status: 'success',
        data: {
          accessToken: activeAccessToken,
          refreshToken: activeRefreshToken,
        },
        message: 'Token refreshed',
      });
    }

    if (headers.Authorization !== `Bearer ${activeAccessToken}`) {
      return mockJsonResponse(401, {
        status: 'error',
        data: null,
        message: 'Invalid or expired access token',
      });
    }

    if (url.endsWith('/me')) {
      return mockJsonResponse(200, {
        status: 'success',
        data: { name: 'Dimas', email: 'dimas@example.com' },
        message: 'Success',
      });
    }
    if (url.endsWith('/days/today')) {
      return mockJsonResponse(200, {
        status: 'success',
        data: { streak: 12 },
        message: 'Success',
      });
    }
    if (url.endsWith('/apps')) {
      return mockJsonResponse(200, {
        status: 'success',
        data: [{ id: 'tiktok', limitMinutes: 30 }],
        message: 'Success',
      });
    }

    return mockJsonResponse(404, {
      status: 'error',
      data: null,
      message: 'Not found',
    });
  });

  return {
    fetchMock,
    getRefreshCalls: () => refreshCalls,
    isFamilyRevoked: () => familyRevoked,
  };
}

describe('apiRequest auth refresh interceptor', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    resetTokenCache();
    resetAuthRefreshQueue();
    queryClient.clear();
    useSessionStore.setState({
      status: 'ready',
      user: { name: 'Dimas', email: 'dimas@example.com' },
    });
    jest.clearAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    queryClient.clear();
  });

  it('queues 3 parallel 401 requests behind 1 refresh call and keeps the user signed in', async () => {
    await saveTokens({
      accessToken: 'expired-access-v1',
      refreshToken: 'refresh-v1',
    });

    const server = createRotatingBackendMock('refresh-v1');
    globalThis.fetch = server.fetchMock as unknown as typeof fetch;

    const [profile, today, apps] = await Promise.all([
      apiRequest<{ name: string; email: string }>('/me', { authenticated: true }),
      apiRequest<{ streak: number }>('/days/today', { authenticated: true }),
      apiRequest<Array<{ id: string }>>('/apps', { authenticated: true }),
    ]);

    expect(profile).toEqual({ name: 'Dimas', email: 'dimas@example.com' });
    expect(today).toEqual({ streak: 12 });
    expect(apps).toEqual([{ id: 'tiktok', limitMinutes: 30 }]);

    expect(server.getRefreshCalls()).toBe(1);
    expect(server.isFamilyRevoked()).toBe(false);
    expect(useSessionStore.getState().status).toBe('ready');
    expect(getCachedTokens()).toEqual({
      accessToken: 'access-v2',
      refreshToken: 'refresh-v2',
    });
  });

  it('handles staggered 5 parallel 401s with a single refresh even when late 401s arrive after rotation', async () => {
    await saveTokens({
      accessToken: 'expired-access-v1',
      refreshToken: 'refresh-v1',
    });

    const server = createRotatingBackendMock('refresh-v1');
    const baseFetch = server.fetchMock;
    let delayedOnce = false;

    globalThis.fetch = jest.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const headers = (init?.headers ?? {}) as Record<string, string>;
      // Delay one request's initial 401 past the refresh completion window
      if (
        url.endsWith('/apps') &&
        headers.Authorization === 'Bearer expired-access-v1' &&
        !delayedOnce
      ) {
        delayedOnce = true;
        await new Promise((resolve) => setTimeout(resolve, 45));
      }
      return baseFetch(input, init);
    }) as unknown as typeof fetch;

    const results = await Promise.all([
      apiRequest('/me', { authenticated: true }),
      apiRequest('/days/today', { authenticated: true }),
      apiRequest('/me', { authenticated: true }),
      apiRequest('/days/today', { authenticated: true }),
      apiRequest('/apps', { authenticated: true }),
    ]);

    expect(results).toHaveLength(5);
    expect(server.getRefreshCalls()).toBe(1);
    expect(server.isFamilyRevoked()).toBe(false);
    expect(useSessionStore.getState().status).toBe('ready');
  });

  it('signs out cleanly and clears cached queries when refresh token is rejected with 401', async () => {
    await saveTokens({
      accessToken: 'expired-access-v1',
      refreshToken: 'already-revoked',
    });
    queryClient.setQueryData(['today'], { streak: 12 });

    const server = createRotatingBackendMock('different-valid-refresh');
    globalThis.fetch = server.fetchMock as unknown as typeof fetch;

    const settled = await Promise.allSettled([
      apiRequest('/me', { authenticated: true }),
      apiRequest('/days/today', { authenticated: true }),
      apiRequest('/apps', { authenticated: true }),
    ]);

    expect(server.getRefreshCalls()).toBe(1);
    expect(settled.every((item) => item.status === 'rejected')).toBe(true);
    expect(getCachedTokens()).toBeNull();
    expect(queryClient.getQueryData(['today'])).toBeUndefined();
    expect(useSessionStore.getState().status).toBe('unauthenticated');
  });

  it('does not loop infinitely if the retried request still returns 401', async () => {
    await saveTokens({
      accessToken: 'expired-access-v1',
      refreshToken: 'refresh-v1',
    });

    let refreshCount = 0;
    globalThis.fetch = jest.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/refresh-token')) {
        refreshCount += 1;
        return mockJsonResponse(200, {
          status: 'success',
          data: { accessToken: 'still-rejected-token', refreshToken: 'refresh-v2' },
          message: 'Token refreshed',
        });
      }
      return mockJsonResponse(401, {
        status: 'error',
        data: null,
        message: 'Unauthorized',
      });
    }) as unknown as typeof fetch;

    await expect(
      apiRequest('/me', { authenticated: true }),
    ).rejects.toMatchObject({ status: 401 });

    expect(refreshCount).toBe(1);
  });

  it('never triggers token refresh for public auth endpoints like /sign-in', async () => {
    await saveTokens({
      accessToken: 'expired-access-v1',
      refreshToken: 'refresh-v1',
    });

    const fetchMock = jest.fn().mockResolvedValueOnce(
      mockJsonResponse(401, {
        status: 'error',
        data: null,
        message: 'Invalid email or password',
      }),
    );
    globalThis.fetch = fetchMock as typeof fetch;

    await expect(
      apiRequest('/sign-in', {
        method: 'POST',
        body: { email: 'dimas@example.com', password: 'wrong' },
      }),
    ).rejects.toMatchObject({ status: 401 });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
