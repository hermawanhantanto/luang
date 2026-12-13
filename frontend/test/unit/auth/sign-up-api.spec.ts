import * as SecureStore from 'expo-secure-store';
import { signUpRequest } from '@/features/auth/api';
import { getCachedTokens, resetTokenCache } from '@/features/auth/token-storage';
import { mapSignUpError } from '@/features/auth/use-sign-up';
import { ApiError } from '@/lib/api-error';

function mockJsonResponse(status: number, body: unknown): Response {
  const response = {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
  return response;
}

describe('signUpRequest', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    resetTokenCache();
    jest.clearAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('registers the user without signing in or saving tokens', async () => {
    const fetchMock = jest.fn().mockResolvedValueOnce(
      mockJsonResponse(201, {
        status: 'success',
        data: { name: 'Dimas', email: 'dimas@example.com' },
        message: 'Successfully signed up',
      }),
    );
    globalThis.fetch = fetchMock as typeof fetch;

    const user = await signUpRequest({
      name: 'Dimas',
      email: 'dimas@example.com',
      password: 'Waktuku2026!',
    });

    expect(user).toEqual({ name: 'Dimas', email: 'dimas@example.com' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(getCachedTokens()).toBeNull();
    expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
  });

  it('throws 409 conflict when email is already registered', async () => {
    const fetchMock = jest.fn().mockResolvedValueOnce(
      mockJsonResponse(409, {
        status: 'error',
        data: null,
        message: 'Email is already registered',
      }),
    );
    globalThis.fetch = fetchMock as typeof fetch;

    await expect(
      signUpRequest({
        name: 'Dimas',
        email: 'dimas@example.com',
        password: 'Waktuku2026!',
      }),
    ).rejects.toMatchObject({
      status: 409,
      isConflict: true,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(getCachedTokens()).toBeNull();
  });

  it('throws a network ApiError when offline', async () => {
    globalThis.fetch = jest
      .fn()
      .mockRejectedValueOnce(new TypeError('Network failed')) as typeof fetch;

    await expect(
      signUpRequest({
        name: 'Dimas',
        email: 'dimas@example.com',
        password: 'Waktuku2026!',
      }),
    ).rejects.toMatchObject({
      status: 0,
      isNetworkError: true,
    });
  });

  it('maps 409, network, and generic errors cleanly', () => {
    expect(mapSignUpError(new ApiError('Email taken', 409))).toEqual({
      field: 'email',
      message: 'Email ini sudah punya akun.',
      isEmailTaken: true,
    });
    expect(mapSignUpError(new ApiError('Offline', 0, true)).message).toContain(
      'Tidak bisa terhubung ke server',
    );
    expect(mapSignUpError(new ApiError('Server error', 500)).message).toContain(
      'Gagal membuat akun',
    );
  });
});
