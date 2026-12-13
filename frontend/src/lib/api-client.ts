import { getCachedTokens } from '@/features/auth/token-storage';
import type { ApiEnvelope } from '@/features/auth/types';
import { ApiError } from './api-error';
import { getAppEnv } from './env';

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

/** Sends an HTTP request to the Luang backend and unwraps its standard envelope. */
export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { method = 'GET', body, authenticated = false, headers = {} } = options;
  const { apiUrl } = getAppEnv();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${apiUrl}${normalizedPath}`;

  const requestHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...headers,
  };

  if (body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  if (authenticated) {
    const tokens = getCachedTokens();
    if (tokens?.accessToken) {
      requestHeaders.Authorization = `Bearer ${tokens.accessToken}`;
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
