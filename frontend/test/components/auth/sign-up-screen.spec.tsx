import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { SignUpScreen } from '@/features/auth/screens/sign-up-screen';
import { useSessionStore } from '@/features/auth/session.store';
import { resetTokenCache } from '@/features/auth/token-storage';
import { useOnboardingDraftStore } from '@/features/onboarding/draft.store';
import { useToastStore } from '@/lib/toast.store';
import { DARK_COLORS, LIGHT_COLORS } from '@/theme/tokens';
import { renderWithProviders } from '../../helpers/render-with-providers';

function mockJsonResponse(status: number, body: unknown): Response {
  const response = {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
  return response;
}

describe('SignUpScreen', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    resetTokenCache();
    useSessionStore.setState({ status: 'unauthenticated', user: null });
    useOnboardingDraftStore.getState().resetDraft();
    jest.clearAllMocks();
  });

  afterEach(async () => {
    globalThis.fetch = originalFetch;
    await act(async () => {
      useToastStore.getState().hideToast();
    });
  });

  it('renders step label, saved-balance card, and all fields', async () => {
    const { getByText, getByTestId } = await renderWithProviders(
      <SignUpScreen onBack={jest.fn()} onGoToSignIn={jest.fn()} />,
    );

    expect(getByText('Langkah 2 dari 4')).toBeTruthy();
    expect(getByTestId('saved-balance-card')).toBeTruthy();
    expect(getByText('270.280')).toBeTruthy();
    expect(getByText('jam sadar')).toBeTruthy();
    expect(getByText('Simpan sisa waktumu')).toBeTruthy();
    expect(getByText('Dipakai untuk sapaan di Beranda.')).toBeTruthy();
  });

  it('validates empty fields and short password before submitting', async () => {
    const fetchMock = jest.fn();
    globalThis.fetch = fetchMock as typeof fetch;

    const { getByTestId, getByText } = await renderWithProviders(
      <SignUpScreen onBack={jest.fn()} onGoToSignIn={jest.fn()} />,
    );

    await fireEvent.press(getByTestId('signup-submit-button'));
    await waitFor(() => {
      expect(getByText('Isi nama panggilanmu dulu.')).toBeTruthy();
      expect(getByText('Isi emailmu dulu.')).toBeTruthy();
      expect(getByText('Isi kata sandimu dulu.')).toBeTruthy();
    });

    await fireEvent.changeText(getByTestId('signup-name-input'), 'Dimas');
    await fireEvent.changeText(getByTestId('signup-email-input'), 'dimas@example.com');
    await fireEvent.changeText(getByTestId('signup-password-input'), 'luang');
    await fireEvent.press(getByTestId('signup-submit-button'));

    await waitFor(() => {
      expect(
        getByText('Kurang 3 karakter lagi. Minimal 8 karakter.'),
      ).toBeTruthy();
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('creates an account, shows loading label, and authenticates the session', async () => {
    let resolveSignUp!: (value: Response) => void;
    const signUpPromise = new Promise<Response>((resolve) => {
      resolveSignUp = resolve;
    });

    globalThis.fetch = jest
      .fn()
      .mockReturnValueOnce(signUpPromise)
      .mockResolvedValueOnce(
        mockJsonResponse(200, {
          status: 'success',
          data: { accessToken: 'access-new', refreshToken: 'refresh-new' },
          message: 'Successfully signed in',
        }),
      ) as typeof fetch;

    const { getByTestId, getByText } = await renderWithProviders(
      <SignUpScreen onBack={jest.fn()} onGoToSignIn={jest.fn()} />,
    );

    await fireEvent.changeText(getByTestId('signup-name-input'), 'Dimas');
    await fireEvent.changeText(getByTestId('signup-email-input'), 'Dimas@Example.com');
    await fireEvent.changeText(getByTestId('signup-password-input'), 'Waktuku2026!');
    await fireEvent.press(getByTestId('signup-submit-button'));

    await waitFor(() => {
      expect(getByText('Membuat akun...')).toBeTruthy();
    });

    resolveSignUp(
      mockJsonResponse(201, {
        status: 'success',
        data: { name: 'Dimas', email: 'dimas@example.com' },
        message: 'Successfully signed up',
      }),
    );

    await waitFor(() => {
      expect(useSessionStore.getState()).toMatchObject({
        status: 'ready',
        user: { name: 'Dimas', email: 'dimas@example.com' },
      });
    });
  });

  it('shows Masuk saja action on 409 email conflict and forwards email to Sign-in', async () => {
    const onGoToSignIn = jest.fn();
    globalThis.fetch = jest.fn().mockResolvedValueOnce(
      mockJsonResponse(409, {
        status: 'error',
        data: null,
        message: 'Email is already registered',
      }),
    ) as typeof fetch;

    const { getByTestId, getByText } = await renderWithProviders(
      <SignUpScreen onBack={jest.fn()} onGoToSignIn={onGoToSignIn} />,
    );

    await fireEvent.changeText(getByTestId('signup-name-input'), 'Dimas');
    await fireEvent.changeText(getByTestId('signup-email-input'), 'Dimas@Example.com');
    await fireEvent.changeText(getByTestId('signup-password-input'), 'Waktuku2026!');
    await fireEvent.press(getByTestId('signup-submit-button'));

    await waitFor(() => {
      expect(getByText('Email ini sudah punya akun.')).toBeTruthy();
      expect(getByTestId('signup-email-taken-signin-link')).toBeTruthy();
    });

    await fireEvent.press(getByTestId('signup-email-taken-signin-link'));
    expect(onGoToSignIn).toHaveBeenCalledWith('dimas@example.com');
  });

  it('redirects to Sign-in with toast when sign-up succeeds but auto sign-in fails', async () => {
    const onGoToSignIn = jest.fn();
    globalThis.fetch = jest
      .fn()
      .mockResolvedValueOnce(
        mockJsonResponse(201, {
          status: 'success',
          data: { name: 'Dimas', email: 'dimas@example.com' },
          message: 'Successfully signed up',
        }),
      )
      .mockRejectedValueOnce(new TypeError('Offline')) as typeof fetch;

    const { getByTestId, getByText } = await renderWithProviders(
      <SignUpScreen onBack={jest.fn()} onGoToSignIn={onGoToSignIn} />,
    );

    await fireEvent.changeText(getByTestId('signup-name-input'), 'Dimas');
    await fireEvent.changeText(getByTestId('signup-email-input'), 'dimas@example.com');
    await fireEvent.changeText(getByTestId('signup-password-input'), 'Waktuku2026!');
    await fireEvent.press(getByTestId('signup-submit-button'));

    await waitFor(() => {
      expect(onGoToSignIn).toHaveBeenCalledWith('dimas@example.com');
      expect(
        getByText('Akun berhasil dibuat. Silakan masuk dengan emailmu.'),
      ).toBeTruthy();
    });
  });

  it('supports dark and light theme palettes', async () => {
    const darkRender = await renderWithProviders(
      <SignUpScreen onBack={jest.fn()} onGoToSignIn={jest.fn()} />,
      { themePreference: 'dark' },
    );
    const darkStyle = StyleSheet.flatten(
      darkRender.getByTestId('signup-screen').props.style,
    );
    expect(darkStyle.backgroundColor).toBe(DARK_COLORS.background);
    await darkRender.unmount();

    const lightRender = await renderWithProviders(
      <SignUpScreen onBack={jest.fn()} onGoToSignIn={jest.fn()} />,
      { themePreference: 'light' },
    );
    const lightStyle = StyleSheet.flatten(
      lightRender.getByTestId('signup-screen').props.style,
    );
    expect(lightStyle.backgroundColor).toBe(LIGHT_COLORS.background);
  });
});
