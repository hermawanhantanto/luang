import { apiRequest } from '@/lib/api-client';
import type { SignInInput } from './schemas';
import { clearTokens, saveTokens } from './token-storage';
import type { AuthUser, TokenPair } from './types';

/** Calls POST /api/sign-in and returns a fresh access/refresh token pair. */
export async function signInRequest(input: SignInInput): Promise<TokenPair> {
  const tokens = await apiRequest<TokenPair>('/sign-in', {
    method: 'POST',
    body: input,
  });
  return tokens;
}

/** Calls GET /api/me using the active access token. */
export async function fetchCurrentUserRequest(): Promise<AuthUser> {
  const user = await apiRequest<AuthUser>('/me', {
    method: 'GET',
    authenticated: true,
  });
  return user;
}

/** Signs in with email and password, stores tokens in SecureStore, and loads profile. */
export async function signInWithCredentials(input: SignInInput): Promise<AuthUser> {
  const tokens = await signInRequest(input);
  await saveTokens(tokens);

  try {
    const user = await fetchCurrentUserRequest();
    return user;
  } catch (error) {
    await clearTokens();
    throw error;
  }
}
