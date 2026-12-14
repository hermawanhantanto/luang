import { resetTokenCache, saveTokens } from '@/features/auth/token-storage';
import {
  createAppsRequest,
  updateProfileRequest,
} from '@/features/onboarding/api';
import { createAppsSchema } from '@/features/onboarding/schemas';
import { resetAuthRefreshQueue } from '@/lib/api-client';

function mockJsonResponse(status: number, body: unknown): Response {
  const response = {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
  return response;
}

describe('onboarding API and schemas', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(async () => {
    resetTokenCache();
    resetAuthRefreshQueue();
    await saveTokens({ accessToken: 'access-1', refreshToken: 'refresh-1' });
    jest.clearAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('sends PATCH /api/me with Bearer token and returns updated profile', async () => {
    const fetchMock = jest.fn().mockResolvedValueOnce(
      mockJsonResponse(200, {
        status: 'success',
        data: {
          name: 'Dimas',
          email: 'dimas@example.com',
          dateOfBirth: '2001-03-14',
          gender: 'MALE',
          remainingHours: 270280,
        },
        message: 'Profile updated',
      }),
    );
    globalThis.fetch = fetchMock as typeof fetch;

    const profile = await updateProfileRequest({
      dateOfBirth: '2001-03-14',
      gender: 'MALE',
    });

    expect(profile.remainingHours).toBe(270280);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/me$/),
      expect.objectContaining({
        method: 'PATCH',
        headers: expect.objectContaining({
          Authorization: 'Bearer access-1',
        }),
        body: JSON.stringify({ dateOfBirth: '2001-03-14', gender: 'MALE' }),
      }),
    );
  });

  it('sends POST /api/apps with Bearer token and returns created apps', async () => {
    const fetchMock = jest.fn().mockResolvedValueOnce(
      mockJsonResponse(201, {
        status: 'success',
        data: [
          {
            id: 'app-1',
            packageName: 'com.zhiliaoapp.musically',
            label: 'TikTok',
            limitMinutes: 30,
            isActive: true,
          },
        ],
        message: 'Apps added',
      }),
    );
    globalThis.fetch = fetchMock as typeof fetch;

    const created = await createAppsRequest({
      apps: [
        {
          packageName: 'com.zhiliaoapp.musically',
          label: 'TikTok',
          limitMinutes: 30,
        },
      ],
    });

    expect(created).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/apps$/),
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer access-1',
        }),
      }),
    );
  });

  it('validates createAppsSchema bounds and duplicate packages', () => {
    expect(createAppsSchema.safeParse({ apps: [] }).success).toBe(false);

    const duplicate = createAppsSchema.safeParse({
      apps: [
        { packageName: 'com.instagram.android', label: 'Instagram', limitMinutes: 30 },
        { packageName: 'com.instagram.android', label: 'IG', limitMinutes: 45 },
      ],
    });
    expect(duplicate.success).toBe(false);

    const outOfRange = createAppsSchema.safeParse({
      apps: [
        { packageName: 'com.instagram.android', label: 'Instagram', limitMinutes: 1500 },
      ],
    });
    expect(outOfRange.success).toBe(false);

    const badPackage = createAppsSchema.safeParse({
      apps: [{ packageName: 'tiktok', label: 'TikTok', limitMinutes: 30 }],
    });
    expect(badPackage.success).toBe(false);
  });
});
