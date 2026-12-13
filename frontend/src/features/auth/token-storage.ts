import * as SecureStore from 'expo-secure-store';
import type { TokenPair } from './types';

const ACCESS_TOKEN_KEY = 'luang.auth.access_token';
const REFRESH_TOKEN_KEY = 'luang.auth.refresh_token';

let cachedTokens: TokenPair | null = null;

/** Returns the currently cached tokens without hitting SecureStore. */
export function getCachedTokens(): TokenPair | null {
  return cachedTokens;
}

/** Reads stored tokens from SecureStore and populates the in-memory cache. */
export async function loadTokens(): Promise<TokenPair | null> {
  const [accessToken, refreshToken] = await Promise.all([
    SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
  ]);

  if (!accessToken || !refreshToken) {
    cachedTokens = null;
    return null;
  }

  const pair: TokenPair = { accessToken, refreshToken };
  cachedTokens = pair;
  return pair;
}

/** Saves a token pair to SecureStore and updates the in-memory cache. */
export async function saveTokens(tokens: TokenPair): Promise<void> {
  cachedTokens = tokens;
  await Promise.all([
    SecureStore.setItemAsync(ACCESS_TOKEN_KEY, tokens.accessToken),
    SecureStore.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken),
  ]);
}

/** Removes tokens from both memory and SecureStore. */
export async function clearTokens(): Promise<void> {
  cachedTokens = null;
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
  ]);
}

/** Resets only the in-memory token cache (useful in tests). */
export function resetTokenCache(): void {
  cachedTokens = null;
}
