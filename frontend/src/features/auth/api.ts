import { apiRequest } from '@/lib/api-client';
import type { SignInInput, SignUpInput } from './schemas';
import { clearTokens, saveTokens } from './token-storage';
import type { AuthUser, TokenPair } from './types';

/** Outcome of signing up and attempting immediate authentication. */
export type SignUpOutcome = {
  user: AuthUser;
  signedIn: boolean;
};

/** Calls POST /api/sign-up and returns the newly created public user profile. */
export async function signUpRequest(input: SignUpInput): Promise<AuthUser> {
  const user = await apiRequest<AuthUser>('/sign-up', {
    method: 'POST',
    body: input,
  });
  return user;
}

/** Calls POST /api/sign-in and returns a fresh access/refresh token pair. */
export async function signInRequest(input: SignInInput): Promise<TokenPair> {
  const tokens = await apiRequest<TokenPair>('/sign-in', {
    method: 'POST',
    body: input,
  });
  return tokens;
}

/** Calls POST /api/refresh-token with an explicit refresh token. */
export async function refreshTokenRequest(
  refreshToken: string,
): Promise<TokenPair> {
  const tokens = await apiRequest<TokenPair>('/refresh-token', {
    method: 'POST',
    body: { refreshToken },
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

/**
 * Registers an account and immediately signs in so the user enters the app.
 * If sign-in fails after account creation, returns `signedIn: false` so the UI
 * can send the user to Sign-in instead of hitting a duplicate-email conflict.
 */
export async function signUpAndSignIn(input: SignUpInput): Promise<SignUpOutcome> {
  const user = await signUpRequest(input);

  try {
    const tokens = await signInRequest({
      email: input.email,
      password: input.password,
    });
    await saveTokens(tokens);
    const outcome: SignUpOutcome = { user, signedIn: true };
    return outcome;
  } catch {
    await clearTokens();
    const outcome: SignUpOutcome = { user, signedIn: false };
    return outcome;
  }
}
