import { fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { useSessionStore } from '@/features/auth/session.store';
import { resetTokenCache } from '@/features/auth/token-storage';
import { resetAuthRefreshQueue } from '@/lib/api-client';

function mockJsonResponse(status: number, body: unknown): Response {
  const response = {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
  return response;
}

describe('Post-login onboarding end-to-end flow', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    resetTokenCache();
    resetAuthRefreshQueue();
    useSessionStore.setState({ status: 'unauthenticated', user: null });
    jest.clearAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it(
    'runs Sign-in -> Data diri (PATCH /api/me) -> Sisa waktu -> Izin -> Batas aplikasi (POST /api/apps) -> Home',
    async () => {
      let profileSaved = false;
      const fetchMock = jest.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        const method = init?.method ?? 'GET';

        if (url.endsWith('/sign-in') && method === 'POST') {
          return mockJsonResponse(200, {
            status: 'success',
            data: { accessToken: 'access-1', refreshToken: 'refresh-1' },
            message: 'Successfully signed in',
          });
        }

        if (url.endsWith('/me') && method === 'GET') {
          return mockJsonResponse(200, {
            status: 'success',
            data: {
              name: 'Dimas',
              email: 'dimas@example.com',
              dateOfBirth: profileSaved ? '2001-03-14' : null,
              gender: profileSaved ? 'MALE' : null,
              remainingHours: profileSaved ? 270280 : null,
            },
            message: 'Success',
          });
        }

        if (url.endsWith('/me') && method === 'PATCH') {
          profileSaved = true;
          return mockJsonResponse(200, {
            status: 'success',
            data: {
              name: 'Dimas',
              email: 'dimas@example.com',
              dateOfBirth: '2001-03-14',
              gender: 'MALE',
              remainingHours: 270280,
            },
            message: 'Profile updated',
          });
        }

        if (url.endsWith('/apps') && method === 'POST') {
          return mockJsonResponse(201, {
            status: 'success',
            data: [
              {
                id: 'app-1',
                packageName: 'com.zhiliaoapp.musically',
                label: 'TikTok',
                limitMinutes: 30,
                isActive: true,
              },
              {
                id: 'app-2',
                packageName: 'com.instagram.android',
                label: 'Instagram',
                limitMinutes: 45,
                isActive: true,
              },
              {
                id: 'app-3',
                packageName: 'com.google.android.youtube',
                label: 'YouTube',
                limitMinutes: 60,
                isActive: true,
              },
            ],
            message: 'Apps added',
          });
        }

        if (url.endsWith('/apps') && method === 'GET') {
          return mockJsonResponse(200, {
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
            message: 'Success',
          });
        }

        if (url.endsWith('/activities/today') && method === 'GET') {
          return mockJsonResponse(200, { status: 'success', data: [], message: 'Success' });
        }

        return mockJsonResponse(404, {
          status: 'error',
          data: null,
          message: 'Not found',
        });
      });
      globalThis.fetch = fetchMock as unknown as typeof fetch;

      await renderRouter('./src/app', { initialUrl: '/sign-in' });

      await waitFor(() => {
        expect(screen.getByTestId('signin-screen')).toBeTruthy();
      });

      await fireEvent.changeText(
        screen.getByTestId('signin-email-input'),
        'dimas@example.com',
      );
      await fireEvent.changeText(
        screen.getByTestId('signin-password-input'),
        'Waktuku2026!',
      );
      await fireEvent.press(screen.getByTestId('signin-submit-button'));

      await waitFor(() => {
        expect(screen.getByTestId('life-setup-screen')).toBeTruthy();
      });

      await fireEvent.changeText(screen.getByTestId('dob-day-input'), '14');
      await fireEvent.changeText(screen.getByTestId('dob-month-input'), '03');
      await fireEvent.changeText(screen.getByTestId('dob-year-input'), '2001');
      await fireEvent.press(screen.getByTestId('gender-option-male'));
      await fireEvent.press(screen.getByTestId('life-setup-submit-button'));

      await waitFor(() => {
        expect(screen.getByTestId('reveal-screen')).toBeTruthy();
        expect(screen.getByText('270.280')).toBeTruthy();
      });

      await fireEvent.press(screen.getByTestId('reveal-continue-button'));
      await waitFor(() => {
        expect(screen.getByTestId('permissions-screen')).toBeTruthy();
      });

      await fireEvent.press(screen.getByTestId('permission-allow-usage'));
      await fireEvent.press(screen.getByTestId('permissions-continue-button'));

      await waitFor(() => {
        expect(screen.getByTestId('limits-setup-screen')).toBeTruthy();
      });

      await fireEvent.press(screen.getByTestId('limits-submit-button'));

      await waitFor(() => {
        expect(screen.getByTestId('home-screen')).toBeTruthy();
        expect(screen.getByTestId('home-greeting')).toHaveTextContent(/, Dimas$/);
        expect(screen.getByTestId('balance-value')).toHaveTextContent('270.280');
      });
    },
    30_000,
  );
});
