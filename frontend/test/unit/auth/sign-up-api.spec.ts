import * as SecureStore from 'expo-secure-store';
import { signUpAndSignIn } from '@/features/auth/api';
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

describe('signUpAndSignIn', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    resetTokenCache();
    jest.clearAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('registers the user, signs in immediately, and saves tokens', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce(
        mockJsonResponse(201, {
          status: 'success',
          data: { name: 'Dimas', email: 'dimas@example.com' },
          message: 'Successfully signed up',
        }),
      )
      .mockResolvedValueOnce(
        mockJsonResponse(200, {
          status: 'success',
          data: { accessToken: 'access-new', refreshToken: 'refresh-new' },
          message: 'Successfully signed in',
        }),
      );
    globalThis.fetch = fetchMock as typeof fetch;

    const outcome = await signUpAndSignIn({
      name: 'Dimas',
      email: 'dimas@example.com',
      password: 'Waktuku2026!',
    });

    expect(outcome).toEqual({
      user: { name: 'Dimas', email: 'dimas@example.com' },
      signedIn: true,
    });
    expect(getCachedTokens()).toEqual({
      accessToken: 'access-new',
      refreshToken: 'refresh-new',
    });
    expect(SecureStore.setItemAsync).toHaveBeenCalledTimes(2);
  });

  it('throws 409 conflict without attempting sign-in when email is taken', async () => {
    const fetchMock = jest.fn().mockResolvedValueOnce(
      mockJsonResponse(409, {
        status: 'error',
        data: null,
        message: 'Email is already registered',
      }),
    );
    globalThis.fetch = fetchMock as typeof fetch;

    await expect(
      signUpAndSignIn({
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

  it('returns signedIn: false if account creation succeeded but auto sign-in failed', async () => {
    globalThis.fetch = jest
      .fn()
      .mockResolvedValueOnce(
        mockJsonResponse(201, {
          status: 'success',
          data: { name: 'Dimas', email: 'dimas@example.com' },
          message: 'Successfully signed up',
        }),
      )
      .mockRejectedValueOnce(new TypeError('Network failed')) as typeof fetch;

    const outcome = await signUpAndSignIn({
      name: 'Dimas',
      email: 'dimas@example.com',
      password: 'Waktuku2026!',
    });

    expect(outcome).toEqual({
      user: { name: 'Dimas', email: 'dimas@example.com' },
      signedIn: false,
    });
    expect(getCachedTokens()).toBeNull();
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
