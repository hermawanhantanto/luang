import { fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { useSessionStore } from '@/features/auth/session.store';
import { resetTokenCache, saveTokens } from '@/features/auth/token-storage';

function mockJsonResponse(status: number, body: unknown): Response {
  const response = {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
  return response;
}

describe('Sign-in end-to-end navigation flow', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    resetTokenCache();
    useSessionStore.setState({ status: 'unauthenticated', user: null });
    jest.clearAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it(
    'navigates Welcome -> Sign-in -> authenticated Home and signs back out cleanly',
    async () => {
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
          mockJsonResponse(200, {
            status: 'success',
            data: {
              name: 'Dimas',
              email: 'dimas@example.com',
              dateOfBirth: '2001-03-14',
              gender: 'MALE',
              remainingHours: 270280,
            },
            message: 'Success',
          }),
        ) as typeof fetch;

      await renderRouter('./src/app');

      await waitFor(() => {
        expect(screen.getByTestId('welcome-screen')).toBeTruthy();
      });

      await fireEvent.press(screen.getByTestId('welcome-signin-link'));
      await waitFor(() => {
        expect(screen.getByTestId('signin-screen')).toBeTruthy();
      });

      await fireEvent.changeText(
        screen.getByTestId('signin-email-input'),
        'dimas@example.com',
      );
      await fireEvent.changeText(
        screen.getByTestId('signin-password-input'),
        'Password1!',
      );
      await fireEvent.press(screen.getByTestId('signin-submit-button'));

      await waitFor(() => {
        expect(screen.getByTestId('home-screen')).toBeTruthy();
        expect(screen.getByTestId('home-greeting')).toHaveTextContent(/, Dimas$/);
      });

      await fireEvent.press(screen.getByTestId('tab-settings'));
      await waitFor(() => {
        expect(screen.getByTestId('settings-screen')).toBeTruthy();
      });
      await fireEvent.press(screen.getByTestId('settings-signout-button'));
      await waitFor(() => {
        expect(screen.getByTestId('welcome-screen')).toBeTruthy();
      });
    },
    30_000,
  );

  it(
    'restores an existing session on cold launch when stored tokens are valid',
    async () => {
      await saveTokens({ accessToken: 'stored-access', refreshToken: 'stored-refresh' });
      resetTokenCache();
      useSessionStore.setState({ status: 'loading', user: null });

      globalThis.fetch = jest.fn().mockResolvedValueOnce(
        mockJsonResponse(200, {
          status: 'success',
          data: {
            name: 'Dimas',
            email: 'dimas@example.com',
            dateOfBirth: '2001-03-14',
            gender: 'MALE',
            remainingHours: 270280,
          },
          message: 'Success',
        }),
      ) as typeof fetch;

      await renderRouter('./src/app');

      await waitFor(() => {
        expect(screen.getByTestId('home-screen')).toBeTruthy();
        expect(screen.getByTestId('home-greeting')).toHaveTextContent(/, Dimas$/);
      });
    },
    30_000,
  );
});
