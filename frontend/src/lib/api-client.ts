import { useSessionStore } from '@/features/auth/session.store';
import {
  clearTokens,
  getCachedTokens,
  loadTokens,
  saveTokens,
} from '@/features/auth/token-storage';
import type { ApiEnvelope, TokenPair } from '@/features/auth/types';
import { ApiError } from './api-error';
import { getAppEnv } from './env';
import { queryClient } from './query-client';
import { TokenRefreshQueue } from './token-refresh-queue';

const PUBLIC_AUTH_PATHS = new Set(['/sign-in', '/sign-up', '/refresh-token']);

/** Options supported by apiRequest. */
export type ApiRequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  authenticated?: boolean;
  headers?: Record<string, string>;
};

async function parseEnvelope<T>(response: Response): Promise<ApiEnvelope<T> | null> {
  try {
    const parsed = (await response.json()) as ApiEnvelope<T>;
    return parsed;
  } catch {
    return null;
  }
}

async function resolveActiveTokens(): Promise<TokenPair | null> {
  const cached = getCachedTokens();
  if (cached) {
    return cached;
  }
  const stored = await loadTokens();
  return stored;
}

async function executeHttpRequest<T>(
  normalizedPath: string,
  options: ApiRequestOptions,
  accessTokenOverride?: string,
): Promise<T> {
  const { method = 'GET', body, authenticated = false, headers = {} } = options;
  const { apiUrl } = getAppEnv();
  const url = `${apiUrl}${normalizedPath}`;

  const requestHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...headers,
  };

  if (body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  if (authenticated) {
    const token = accessTokenOverride ?? (await resolveActiveTokens())?.accessToken;
    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Tidak dapat terhubung ke server', 0, true);
  }

  const envelope = await parseEnvelope<T>(response);

  if (!response.ok || !envelope || envelope.status === 'error') {
    const message = envelope?.message ?? `Request failed (${response.status})`;
    throw new ApiError(message, response.status);
  }

  const data = envelope.data as T;
  return data;
}

/** Clears local auth state and cached queries when the refresh token is no longer valid. */
async function expireSession(): Promise<void> {
  await clearTokens();
  queryClient.clear();
  useSessionStore.getState().setUnauthenticated();
}

/** Calls POST /api/refresh-token directly without re-entering the refresh interceptor. */
async function refreshTokenWithServer(refreshToken: string): Promise<TokenPair> {
  const rotated = await executeHttpRequest<TokenPair>('/refresh-token', {
    method: 'POST',
    body: { refreshToken },
    authenticated: false,
  });
  return rotated;
}

const tokenRefreshQueue = new TokenRefreshQueue({
  getTokens: resolveActiveTokens,
  saveTokens,
  refreshWithServer: refreshTokenWithServer,
  onAuthExpired: expireSession,
});

/** Resets the shared refresh queue state between tests. */
export function resetAuthRefreshQueue(): void {
  tokenRefreshQueue.reset();
}

/**
 * Sends an HTTP request to the Luang backend, unwraps its standard envelope,
 * and transparently queues token refreshes when authenticated calls get 401.
 */
export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const isAuthenticated = Boolean(options.authenticated);
  const canRefresh = isAuthenticated && !PUBLIC_AUTH_PATHS.has(normalizedPath);

  const initialTokens = canRefresh ? await resolveActiveTokens() : null;
  const initialAccessToken = initialTokens?.accessToken ?? null;

  try {
    const data = await executeHttpRequest<T>(
      normalizedPath,
      options,
      initialAccessToken ?? undefined,
    );
    return data;
  } catch (error) {
    const shouldRefresh =
      canRefresh && error instanceof ApiError && error.isUnauthorized;
    if (!shouldRefresh) {
      throw error;
    }

    const freshAccessToken = await tokenRefreshQueue.enqueueRefresh(
      initialAccessToken,
    );
    const retriedData = await executeHttpRequest<T>(
      normalizedPath,
      options,
      freshAccessToken,
    );
    return retriedData;
  }
}
