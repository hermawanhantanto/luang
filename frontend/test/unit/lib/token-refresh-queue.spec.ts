import type { TokenPair } from '@/features/auth/types';
import { ApiError } from '@/lib/api-error';
import { TokenRefreshQueue } from '@/lib/token-refresh-queue';

describe('TokenRefreshQueue', () => {
  it('processes 3 parallel refresh requests through one server call without signing out', async () => {
    let stored: TokenPair | null = {
      accessToken: 'access-1',
      refreshToken: 'refresh-1',
    };

    let resolveServer!: (pair: TokenPair) => void;
    const refreshWithServer = jest.fn(
      () =>
        new Promise<TokenPair>((resolve) => {
          resolveServer = resolve;
        }),
    );
    const saveTokens = jest.fn(async (next: TokenPair) => {
      stored = next;
    });
    const onAuthExpired = jest.fn();

    const queue = new TokenRefreshQueue({
      getTokens: async () => {
        await Promise.resolve();
        return stored;
      },
      saveTokens,
      refreshWithServer,
      onAuthExpired,
    });

    const p1 = queue.enqueueRefresh('access-1');
    const p2 = queue.enqueueRefresh('access-1');
    const p3 = queue.enqueueRefresh('access-1');

    // Wait a tick for async getTokens inside leader to start server call
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(refreshWithServer).toHaveBeenCalledTimes(1);
    expect(refreshWithServer).toHaveBeenCalledWith('refresh-1');

    resolveServer({ accessToken: 'access-2', refreshToken: 'refresh-2' });

    const results = await Promise.all([p1, p2, p3]);
    expect(results).toEqual(['access-2', 'access-2', 'access-2']);
    expect(saveTokens).toHaveBeenCalledTimes(1);
    expect(onAuthExpired).not.toHaveBeenCalled();
  });

  it('returns the already-rotated token immediately for late-arriving stale 401s', async () => {
    const stored: TokenPair = {
      accessToken: 'access-2',
      refreshToken: 'refresh-2',
    };
    const refreshWithServer = jest.fn();
    const queue = new TokenRefreshQueue({
      getTokens: () => stored,
      saveTokens: jest.fn(),
      refreshWithServer,
      onAuthExpired: jest.fn(),
    });

    const token = await queue.enqueueRefresh('access-1');
    expect(token).toBe('access-2');
    expect(refreshWithServer).not.toHaveBeenCalled();
  });

  it('supports sequential refresh batches after a previous cycle completes', async () => {
    let stored: TokenPair = {
      accessToken: 'access-1',
      refreshToken: 'refresh-1',
    };

    const refreshWithServer = jest
      .fn()
      .mockResolvedValueOnce({ accessToken: 'access-2', refreshToken: 'refresh-2' })
      .mockResolvedValueOnce({ accessToken: 'access-3', refreshToken: 'refresh-3' });

    const queue = new TokenRefreshQueue({
      getTokens: () => stored,
      saveTokens: async (next) => {
        stored = next;
      },
      refreshWithServer,
      onAuthExpired: jest.fn(),
    });

    const firstBatch = await Promise.all([
      queue.enqueueRefresh('access-1'),
      queue.enqueueRefresh('access-1'),
      queue.enqueueRefresh('access-1'),
    ]);
    expect(firstBatch).toEqual(['access-2', 'access-2', 'access-2']);

    const secondBatch = await Promise.all([
      queue.enqueueRefresh('access-2'),
      queue.enqueueRefresh('access-2'),
      queue.enqueueRefresh('access-2'),
    ]);
    expect(secondBatch).toEqual(['access-3', 'access-3', 'access-3']);
    expect(refreshWithServer).toHaveBeenCalledTimes(2);
    expect(refreshWithServer).toHaveBeenNthCalledWith(1, 'refresh-1');
    expect(refreshWithServer).toHaveBeenNthCalledWith(2, 'refresh-2');
  });

  it('expires the session once and rejects all queued callers when refresh returns 401', async () => {
    const stored: TokenPair = {
      accessToken: 'access-1',
      refreshToken: 'revoked-refresh',
    };
    const onAuthExpired = jest.fn();
    const refreshWithServer = jest
      .fn()
      .mockRejectedValueOnce(new ApiError('Invalid or expired refresh token', 401));

    const queue = new TokenRefreshQueue({
      getTokens: () => stored,
      saveTokens: jest.fn(),
      refreshWithServer,
      onAuthExpired,
    });

    const settled = await Promise.allSettled([
      queue.enqueueRefresh('access-1'),
      queue.enqueueRefresh('access-1'),
      queue.enqueueRefresh('access-1'),
    ]);

    expect(refreshWithServer).toHaveBeenCalledTimes(1);
    expect(onAuthExpired).toHaveBeenCalledTimes(1);
    for (const outcome of settled) {
      expect(outcome.status).toBe('rejected');
      if (outcome.status === 'rejected') {
        expect(outcome.reason).toBeInstanceOf(ApiError);
        expect((outcome.reason as ApiError).status).toBe(401);
      }
    }
  });

  it('does NOT sign the user out on a transient network error during refresh', async () => {
    const stored: TokenPair = {
      accessToken: 'access-1',
      refreshToken: 'valid-refresh',
    };
    const onAuthExpired = jest.fn();
    const refreshWithServer = jest
      .fn()
      .mockRejectedValueOnce(new ApiError('Offline', 0, true));

    const queue = new TokenRefreshQueue({
      getTokens: () => stored,
      saveTokens: jest.fn(),
      refreshWithServer,
      onAuthExpired,
    });

    const settled = await Promise.allSettled([
      queue.enqueueRefresh('access-1'),
      queue.enqueueRefresh('access-1'),
    ]);

    expect(onAuthExpired).not.toHaveBeenCalled();
    for (const outcome of settled) {
      expect(outcome.status).toBe('rejected');
      if (outcome.status === 'rejected') {
        expect((outcome.reason as ApiError).isNetworkError).toBe(true);
      }
    }
  });

  it('expires the session when no refresh token is available', async () => {
    const onAuthExpired = jest.fn();
    const queue = new TokenRefreshQueue({
      getTokens: () => null,
      saveTokens: jest.fn(),
      refreshWithServer: jest.fn(),
      onAuthExpired,
    });

    await expect(queue.enqueueRefresh('access-1')).rejects.toMatchObject({
      status: 401,
    });
    expect(onAuthExpired).toHaveBeenCalledTimes(1);
  });
});
