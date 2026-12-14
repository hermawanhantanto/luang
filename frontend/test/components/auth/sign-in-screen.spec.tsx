import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { SignInScreen } from '@/features/auth/screens/sign-in-screen';
import { useSessionStore } from '@/features/auth/session.store';
import { resetTokenCache } from '@/features/auth/token-storage';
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

describe('SignInScreen', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    resetTokenCache();
    useSessionStore.setState({ status: 'unauthenticated', user: null });
    useToastStore.getState().hideToast();
    jest.clearAllMocks();
  });

  afterEach(async () => {
    globalThis.fetch = originalFetch;
    await act(async () => {
      useToastStore.getState().hideToast();
    });
  });

  it('validates required and malformed fields before calling the API', async () => {
    const fetchMock = jest.fn();
    globalThis.fetch = fetchMock as typeof fetch;

    const { getByTestId, getByText } = await renderWithProviders(
      <SignInScreen onBack={jest.fn()} onStartOver={jest.fn()} />,
    );

    await fireEvent.press(getByTestId('signin-submit-button'));

    await waitFor(() => {
      expect(getByText('Isi emailmu dulu.')).toBeTruthy();
      expect(getByText('Isi kata sandimu dulu.')).toBeTruthy();
    });
    expect(fetchMock).not.toHaveBeenCalled();

    await fireEvent.changeText(getByTestId('signin-email-input'), 'bukan-email');
    await fireEvent.changeText(getByTestId('signin-password-input'), 'Password1!');
    await fireEvent.press(getByTestId('signin-submit-button'));

    await waitFor(() => {
      expect(
        getByText('Format email kurang tepat. Contoh: nama@email.com'),
      ).toBeTruthy();
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('signs in successfully and updates the session store', async () => {
    let resolveSignIn!: (value: Response) => void;
    const signInPromise = new Promise<Response>((resolve) => {
      resolveSignIn = resolve;
    });

    const fetchMock = jest
      .fn()
      .mockReturnValueOnce(signInPromise)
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
      );
    globalThis.fetch = fetchMock as typeof fetch;

    const { getByTestId, getByText } = await renderWithProviders(
      <SignInScreen onBack={jest.fn()} onStartOver={jest.fn()} />,
    );

    await fireEvent.changeText(getByTestId('signin-email-input'), 'Dimas@Example.com');
    await fireEvent.changeText(getByTestId('signin-password-input'), 'Password1!');
    await fireEvent.press(getByTestId('signin-submit-button'));

    await waitFor(() => {
      expect(getByText('Masuk...')).toBeTruthy();
    });

    resolveSignIn(
      mockJsonResponse(200, {
        status: 'success',
        data: { accessToken: 'access-1', refreshToken: 'refresh-1' },
        message: 'Successfully signed in',
      }),
    );

    await waitFor(() => {
      expect(useSessionStore.getState()).toMatchObject({
        status: 'ready',
        user: { name: 'Dimas', email: 'dimas@example.com' },
      });
    });
  });

  it('shows a non-leaking error on 401 and keeps the email filled', async () => {
    globalThis.fetch = jest.fn().mockResolvedValueOnce(
      mockJsonResponse(401, {
        status: 'error',
        data: null,
        message: 'Invalid email or password',
      }),
    ) as typeof fetch;

    const { getByTestId, getByText } = await renderWithProviders(
      <SignInScreen onBack={jest.fn()} onStartOver={jest.fn()} />,
    );

    await fireEvent.changeText(getByTestId('signin-email-input'), 'dimas@example.com');
    await fireEvent.changeText(getByTestId('signin-password-input'), 'wrongpass');
    await fireEvent.press(getByTestId('signin-submit-button'));

    await waitFor(() => {
      expect(
        getByText('Email atau kata sandi tidak cocok. Coba ketik ulang kata sandinya.'),
      ).toBeTruthy();
    });
    expect(getByTestId('signin-email-input').props.value).toBe('dimas@example.com');
  });

  it('toggles password visibility and shows toast for Lupa kata sandi', async () => {
    const { getByTestId, getByLabelText, getByText } = await renderWithProviders(
      <SignInScreen onBack={jest.fn()} onStartOver={jest.fn()} />,
    );

    const passwordInput = getByTestId('signin-password-input');
    expect(passwordInput.props.secureTextEntry).toBe(true);

    await fireEvent.press(getByLabelText('Tampilkan kata sandi'));
    expect(getByTestId('signin-password-input').props.secureTextEntry).toBe(false);

    await fireEvent.press(getByLabelText('Sembunyikan kata sandi'));
    expect(getByTestId('signin-password-input').props.secureTextEntry).toBe(true);

    await fireEvent.press(getByTestId('signin-forgot-password-link'));
    await waitFor(() => {
      expect(
        getByText('Atur ulang kata sandi lewat email belum tersedia di v1.'),
      ).toBeTruthy();
    });
  });

  it('renders cleanly in dark and light themes', async () => {
    const darkRender = await renderWithProviders(
      <SignInScreen onBack={jest.fn()} onStartOver={jest.fn()} />,
      { themePreference: 'dark' },
    );
    const darkStyle = StyleSheet.flatten(
      darkRender.getByTestId('signin-screen').props.style,
    );
    expect(darkStyle.backgroundColor).toBe(DARK_COLORS.background);
    await darkRender.unmount();

    const lightRender = await renderWithProviders(
      <SignInScreen onBack={jest.fn()} onStartOver={jest.fn()} />,
      { themePreference: 'light' },
    );
    const lightStyle = StyleSheet.flatten(
      lightRender.getByTestId('signin-screen').props.style,
    );
    expect(lightStyle.backgroundColor).toBe(LIGHT_COLORS.background);
  });
});
