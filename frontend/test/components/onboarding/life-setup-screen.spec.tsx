import { fireEvent, waitFor } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { useSessionStore } from '@/features/auth/session.store';
import { resetTokenCache, saveTokens } from '@/features/auth/token-storage';
import { LifeSetupScreen } from '@/features/onboarding/screens/life-setup-screen';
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

describe('LifeSetupScreen', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(async () => {
    resetTokenCache();
    await saveTokens({ accessToken: 'access-1', refreshToken: 'refresh-1' });
    useSessionStore.setState({
      status: 'setup',
      user: {
        name: 'Dimas',
        email: 'dimas@example.com',
        dateOfBirth: null,
        gender: null,
        remainingHours: null,
      },
    });
    jest.clearAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('rejects empty and future birth dates without calling PATCH /api/me', async () => {
    const fetchMock = jest.fn();
    globalThis.fetch = fetchMock as typeof fetch;

    const { getByTestId, getByText } = await renderWithProviders(
      <LifeSetupScreen onSuccess={jest.fn()} />,
    );

    await fireEvent.press(getByTestId('life-setup-submit-button'));
    await waitFor(() => {
      expect(getByText(/Isi tanggal, bulan, dan tahun lahirmu/)).toBeTruthy();
    });

    await fireEvent.changeText(getByTestId('dob-day-input'), '14');
    await fireEvent.changeText(getByTestId('dob-month-input'), '03');
    await fireEvent.changeText(getByTestId('dob-year-input'), '2031');
    await fireEvent.press(getByTestId('life-setup-submit-button'));

    await waitFor(() => {
      expect(
        getByText('Tahun 2031 belum datang. Cek lagi tahun lahirmu.'),
      ).toBeTruthy();
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('submits PATCH /api/me, stores remainingHours, keeps status setup, and invokes onSuccess', async () => {
    const onSuccess = jest.fn();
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

    const { getByTestId } = await renderWithProviders(
      <LifeSetupScreen onSuccess={onSuccess} />,
    );

    await fireEvent.changeText(getByTestId('dob-day-input'), '14');
    await fireEvent.changeText(getByTestId('dob-month-input'), '03');
    await fireEvent.changeText(getByTestId('dob-year-input'), '2001');
    await fireEvent.press(getByTestId('gender-option-male'));
    await fireEvent.press(getByTestId('life-setup-submit-button'));

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalledTimes(1);
    });

    expect(useSessionStore.getState()).toMatchObject({
      status: 'setup',
      user: {
        dateOfBirth: '2001-03-14',
        gender: 'MALE',
        remainingHours: 270280,
      },
    });
  });

  it('supports dark and light themes', async () => {
    const darkRender = await renderWithProviders(
      <LifeSetupScreen onSuccess={jest.fn()} />,
      { themePreference: 'dark' },
    );
    expect(
      StyleSheet.flatten(darkRender.getByTestId('life-setup-screen').props.style)
        .backgroundColor,
    ).toBe(DARK_COLORS.background);
    await darkRender.unmount();

    const lightRender = await renderWithProviders(
      <LifeSetupScreen onSuccess={jest.fn()} />,
      { themePreference: 'light' },
    );
    expect(
      StyleSheet.flatten(lightRender.getByTestId('life-setup-screen').props.style)
        .backgroundColor,
    ).toBe(LIGHT_COLORS.background);
  });
});
