import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import type { TokenPair } from './types';

const ACCESS_TOKEN_KEY = 'luang.auth.access_token';
const REFRESH_TOKEN_KEY = 'luang.auth.refresh_token';

let cachedTokens: TokenPair | null = null;

async function readStoredValue(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    const value = globalThis.localStorage?.getItem(key) ?? null;
    return value;
  }
  const value = await SecureStore.getItemAsync(key);
  return value;
}

async function writeStoredValue(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function deleteStoredValue(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

/** Returns the currently cached tokens without hitting device storage. */
export function getCachedTokens(): TokenPair | null {
  return cachedTokens;
}

/** Reads stored tokens from SecureStore (or localStorage on web) into memory. */
export async function loadTokens(): Promise<TokenPair | null> {
  const [accessToken, refreshToken] = await Promise.all([
    readStoredValue(ACCESS_TOKEN_KEY),
    readStoredValue(REFRESH_TOKEN_KEY),
  ]);

  if (!accessToken || !refreshToken) {
    cachedTokens = null;
    return null;
  }

  const pair: TokenPair = { accessToken, refreshToken };
  cachedTokens = pair;
  return pair;
}

/** Saves a token pair to SecureStore (or localStorage on web) and memory cache. */
export async function saveTokens(tokens: TokenPair): Promise<void> {
  cachedTokens = tokens;
  await Promise.all([
    writeStoredValue(ACCESS_TOKEN_KEY, tokens.accessToken),
    writeStoredValue(REFRESH_TOKEN_KEY, tokens.refreshToken),
  ]);
}

/** Removes tokens from both memory and device storage. */
export async function clearTokens(): Promise<void> {
  cachedTokens = null;
  await Promise.all([
    deleteStoredValue(ACCESS_TOKEN_KEY),
    deleteStoredValue(REFRESH_TOKEN_KEY),
  ]);
}

/** Resets only the in-memory token cache (useful in tests). */
export function resetTokenCache(): void {
  cachedTokens = null;
}
