import { fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { useSessionStore } from '@/features/auth/session.store';

describe('Welcome screen router integration', () => {
  beforeEach(() => {
    useSessionStore.setState({ status: 'unauthenticated', user: null });
  });

  it(
    'renders Welcome first and navigates to Sign-in and Sign-up',
    async () => {
      await renderRouter('./src/app');

      await waitFor(() => {
        expect(screen.getByTestId('welcome-screen')).toBeTruthy();
      });

      await fireEvent.press(screen.getByTestId('welcome-signin-link'));
      await waitFor(() => {
        expect(screen).toHavePathname('/sign-in');
      });

      await fireEvent.press(screen.getByTestId('appbar-back-button'));
      await waitFor(() => {
        expect(screen.getByTestId('welcome-screen')).toBeTruthy();
      });

      await fireEvent.press(screen.getByTestId('welcome-start-button'));
      await waitFor(() => {
        expect(screen).toHavePathname('/sign-up');
      });
    },
    30_000,
  );
});
