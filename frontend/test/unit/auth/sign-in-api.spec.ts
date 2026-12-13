import * as SecureStore from 'expo-secure-store';
import { signInWithCredentials } from '@/features/auth/api';
import { getCachedTokens, resetTokenCache } from '@/features/auth/token-storage';
import { getSignInErrorMessage } from '@/features/auth/use-sign-in';
import { ApiError } from '@/lib/api-error';

function mockJsonResponse(status: number, body: unknown): Response {
  const response = {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
  return response;
}

describe('signInWithCredentials', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    resetTokenCache();
    jest.clearAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('signs in, persists tokens, and returns the /me profile', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce(
        mockJsonResponse(200, {
          status: 'success',
          data: { accessToken: 'access-1', refreshToken: 'refresh-1' },
          message: 'Successfully signed in',
        }),
      )
      .mockResolvedValueOnce(
        mockJsonResponse(200, {
          status: 'success',
          data: { name: 'Dimas', email: 'dimas@example.com' },
          message: 'Success',
        }),
      );
    globalThis.fetch = fetchMock as typeof fetch;

    const user = await signInWithCredentials({
      email: 'dimas@example.com',
      password: 'Password1!',
    });

    expect(user).toEqual({ name: 'Dimas', email: 'dimas@example.com' });
    expect(getCachedTokens()).toEqual({
      accessToken: 'access-1',
      refreshToken: 'refresh-1',
    });
    expect(SecureStore.setItemAsync).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      expect.stringMatching(/\/me$/),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer access-1',
        }),
      }),
    );
  });

  it('throws 401 ApiError and stores nothing on wrong credentials', async () => {
    globalThis.fetch = jest.fn().mockResolvedValueOnce(
      mockJsonResponse(401, {
        status: 'error',
        data: null,
        message: 'Invalid email or password',
      }),
    ) as typeof fetch;

    await expect(
      signInWithCredentials({ email: 'dimas@example.com', password: 'wrong' }),
    ).rejects.toMatchObject({
      status: 401,
      isUnauthorized: true,
    });

    expect(getCachedTokens()).toBeNull();
    expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
  });

  it('clears persisted tokens when /me fails right after sign-in', async () => {
    globalThis.fetch = jest
      .fn()
      .mockResolvedValueOnce(
        mockJsonResponse(200, {
          status: 'success',
          data: { accessToken: 'access-1', refreshToken: 'refresh-1' },
          message: 'Successfully signed in',
        }),
      )
      .mockResolvedValueOnce(
        mockJsonResponse(500, {
          status: 'error',
          data: null,
          message: 'Internal server error',
        }),
      ) as typeof fetch;

    await expect(
      signInWithCredentials({ email: 'dimas@example.com', password: 'Password1!' }),
    ).rejects.toMatchObject({ status: 500 });

    expect(getCachedTokens()).toBeNull();
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledTimes(2);
  });

  it('maps API errors to calm Indonesian messages', () => {
    expect(getSignInErrorMessage(new ApiError('Invalid', 401))).toBe(
      'Email atau kata sandi tidak cocok. Coba ketik ulang kata sandinya.',
    );
    expect(getSignInErrorMessage(new ApiError('Offline', 0, true))).toContain(
      'Tidak bisa terhubung ke server',
    );
    expect(getSignInErrorMessage(new ApiError('Server error', 500))).toContain(
      'Gagal masuk',
    );
  });
});
