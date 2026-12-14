import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { useSessionStore } from '@/features/auth/session.store';
import { resetTokenCache } from '@/features/auth/token-storage';
import { useToastStore } from '@/lib/toast.store';

function mockJsonResponse(status: number, body: unknown): Response {
  const response = {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
  return response;
}

describe('Sign-up end-to-end navigation flow', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    resetTokenCache();
    useSessionStore.setState({ status: 'unauthenticated', user: null });
    jest.clearAllMocks();
  });

  afterEach(async () => {
    globalThis.fetch = originalFetch;
    await act(async () => {
      useToastStore.getState().hideToast();
    });
  });

  it(
    'navigates Welcome -> Sign-up -> Sign-in (email pre-filled) -> Home after sign-in',
    async () => {
      globalThis.fetch = jest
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
        )
        .mockResolvedValueOnce(
          mockJsonResponse(200, {
            status: 'success',
            data: {
              name: 'Dimas',
              email: 'dimas@example.com',
              dateOfBirth: null,
              gender: null,
              remainingHours: null,
            },
            message: 'Success',
          }),
        ) as typeof fetch;

      await renderRouter('./src/app');

      await waitFor(() => {
        expect(screen.getByTestId('welcome-screen')).toBeTruthy();
      });

      await fireEvent.press(screen.getByTestId('welcome-start-button'));
      await waitFor(() => {
        expect(screen.getByTestId('signup-screen')).toBeTruthy();
      });

      await fireEvent.changeText(screen.getByTestId('signup-name-input'), 'Dimas');
      await fireEvent.changeText(
        screen.getByTestId('signup-email-input'),
        'dimas@example.com',
      );
      await fireEvent.changeText(
        screen.getByTestId('signup-password-input'),
        'Waktuku2026!',
      );
      await fireEvent.press(screen.getByTestId('signup-submit-button'));

      await waitFor(() => {
        expect(screen.getByTestId('signin-screen')).toBeTruthy();
        expect(screen.getByTestId('signin-email-input').props.value).toBe(
          'dimas@example.com',
        );
      });
      expect(useSessionStore.getState().status).toBe('unauthenticated');

      await fireEvent.changeText(
        screen.getByTestId('signin-password-input'),
        'Waktuku2026!',
      );
      await fireEvent.press(screen.getByTestId('signin-submit-button'));

      await waitFor(() => {
        expect(screen.getByTestId('life-setup-screen')).toBeTruthy();
        expect(screen.getByText('Kapan kamu lahir?')).toBeTruthy();
      });
    },
    30_000,
  );

  it(
    'forwards taken email to Sign-in pre-filled when tapping Masuk saja',
    async () => {
      globalThis.fetch = jest.fn().mockResolvedValueOnce(
        mockJsonResponse(409, {
          status: 'error',
          data: null,
          message: 'Email is already registered',
        }),
      ) as typeof fetch;

      await renderRouter('./src/app', { initialUrl: '/sign-up' });

      await waitFor(() => {
        expect(screen.getByTestId('signup-screen')).toBeTruthy();
      });

      await fireEvent.changeText(screen.getByTestId('signup-name-input'), 'Dimas');
      await fireEvent.changeText(
        screen.getByTestId('signup-email-input'),
        'Dimas@Example.com',
      );
      await fireEvent.changeText(
        screen.getByTestId('signup-password-input'),
        'Waktuku2026!',
      );
      await fireEvent.press(screen.getByTestId('signup-submit-button'));

      await waitFor(() => {
        expect(screen.getByTestId('signup-email-taken-signin-link')).toBeTruthy();
      });

      await fireEvent.press(screen.getByTestId('signup-email-taken-signin-link'));

      await waitFor(() => {
        expect(screen.getByTestId('signin-screen')).toBeTruthy();
        expect(screen.getByTestId('signin-email-input').props.value).toBe(
          'dimas@example.com',
        );
      });
    },
    30_000,
  );
});
