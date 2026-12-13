import type { TokenPair } from '@/features/auth/types';
import { ApiError } from './api-error';

type QueuedSubscriber = {
  resolve: (accessToken: string) => void;
  reject: (error: unknown) => void;
};

/** Dependencies injected into TokenRefreshQueue for testability and SRP isolation. */
export type TokenRefreshQueueDeps = {
  getTokens: () => Promise<TokenPair | null> | TokenPair | null;
  saveTokens: (tokens: TokenPair) => Promise<void>;
  refreshWithServer: (refreshToken: string) => Promise<TokenPair>;
  onAuthExpired: () => Promise<void> | void;
};

/**
 * Serializes access-token refreshes behind a single-flight queue.
 * Parallel 401 responses share one POST /api/refresh-token call so two
 * requests never submit the same rotating refresh token and trip backend
 * token-family reuse revocation.
 */
export class TokenRefreshQueue {
  private readonly deps: TokenRefreshQueueDeps;
  private isRefreshing = false;
  private queue: QueuedSubscriber[] = [];

  constructor(deps: TokenRefreshQueueDeps) {
    this.deps = deps;
  }

  /**
   * Returns a fresh access token, queuing behind any in-flight refresh.
   * Acquires the lock synchronously before any await so concurrent callers
   * in the same tick can never launch duplicate refresh requests.
   */
  enqueueRefresh(failedAccessToken: string | null): Promise<string> {
    if (this.isRefreshing) {
      const queuedPromise = this.waitForActiveRefresh();
      return queuedPromise;
    }

    this.isRefreshing = true;
    const refreshPromise = this.performRefresh(failedAccessToken);
    return refreshPromise;
  }

  /** Clears internal queue state (for test isolation). */
  reset(): void {
    this.isRefreshing = false;
    this.queue = [];
  }

  private async performRefresh(failedAccessToken: string | null): Promise<string> {
    try {
      const currentTokens = await this.deps.getTokens();
      if (
        failedAccessToken &&
        currentTokens?.accessToken &&
        currentTokens.accessToken !== failedAccessToken
      ) {
        this.isRefreshing = false;
        this.flushQueueWithToken(currentTokens.accessToken);
        return currentTokens.accessToken;
      }

      if (!currentTokens?.refreshToken) {
        throw new ApiError('Sesi berakhir. Silakan masuk lagi.', 401);
      }

      const freshTokens = await this.deps.refreshWithServer(
        currentTokens.refreshToken,
      );
      await this.deps.saveTokens(freshTokens);
      this.isRefreshing = false;
      this.flushQueueWithToken(freshTokens.accessToken);
      return freshTokens.accessToken;
    } catch (error) {
      const isAuthRejection =
        error instanceof ApiError &&
        (error.status === 401 || error.status === 403);
      if (isAuthRejection) {
        await this.deps.onAuthExpired();
      }
      this.isRefreshing = false;
      this.flushQueueWithError(error);
      throw error;
    }
  }

  private waitForActiveRefresh(): Promise<string> {
    const promise = new Promise<string>((resolve, reject) => {
      this.queue.push({ resolve, reject });
    });
    return promise;
  }

  private flushQueueWithToken(accessToken: string): void {
    const pending = this.queue;
    this.queue = [];
    for (const subscriber of pending) {
      subscriber.resolve(accessToken);
    }
  }

  private flushQueueWithError(error: unknown): void {
    const pending = this.queue;
    this.queue = [];
    for (const subscriber of pending) {
      subscriber.reject(error);
    }
  }
}
