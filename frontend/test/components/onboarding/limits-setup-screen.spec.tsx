import { fireEvent, waitFor } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { useSessionStore } from '@/features/auth/session.store';
import { resetTokenCache, saveTokens } from '@/features/auth/token-storage';
import { LimitsSetupScreen } from '@/features/onboarding/screens/limits-setup-screen';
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

describe('LimitsSetupScreen', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(async () => {
    resetTokenCache();
    await saveTokens({ accessToken: 'access-1', refreshToken: 'refresh-1' });
    useSessionStore.setState({
      status: 'setup',
      user: {
        name: 'Dimas',
        email: 'dimas@example.com',
        dateOfBirth: '2001-03-14',
        gender: 'MALE',
        remainingHours: 270280,
      },
    });
    jest.clearAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('toggles apps, edits limits via bottom sheet, and saves via POST /api/apps', async () => {
    const fetchMock = jest.fn().mockResolvedValueOnce(
      mockJsonResponse(201, {
        status: 'success',
        data: [
          {
            id: '1',
            packageName: 'com.zhiliaoapp.musically',
            label: 'TikTok',
            limitMinutes: 60,
            isActive: true,
          },
          {
            id: '2',
            packageName: 'com.instagram.android',
            label: 'Instagram',
            limitMinutes: 45,
            isActive: true,
          },
          {
            id: '3',
            packageName: 'com.google.android.youtube',
            label: 'YouTube',
            limitMinutes: 60,
            isActive: true,
          },
          {
            id: '4',
            packageName: 'com.twitter.android',
            label: 'X',
            limitMinutes: 15,
            isActive: true,
          },
        ],
        message: 'Apps added',
      }),
    );
    globalThis.fetch = fetchMock as typeof fetch;

    const { getByTestId, getByText } = await renderWithProviders(
      <LimitsSetupScreen onBack={jest.fn()} />,
    );

    expect(getByText('Simpan 3 batas')).toBeTruthy();

    await fireEvent.press(getByTestId('app-limit-pill-tiktok'));
    await waitFor(() => {
      expect(getByTestId('edit-limit-sheet')).toBeTruthy();
    });
    await fireEvent.press(getByTestId('limit-chip-60'));
    await fireEvent.press(getByTestId('edit-limit-save-button'));

    await fireEvent.press(getByTestId('app-limit-switch-x'));
    expect(getByText('Simpan 4 batas')).toBeTruthy();

    await fireEvent.press(getByTestId('limits-submit-button'));

    await waitFor(() => {
      expect(useSessionStore.getState().status).toBe('ready');
    });

    const submittedBody = JSON.parse(
      String((fetchMock.mock.calls[0]?.[1] as RequestInit).body),
    ) as { apps: Array<{ packageName: string; limitMinutes: number }> };
    expect(submittedBody.apps).toHaveLength(4);
    expect(submittedBody.apps[0]).toMatchObject({
      packageName: 'com.zhiliaoapp.musically',
      limitMinutes: 60,
    });
  });

  it('prevents submitting zero apps and shows validation error', async () => {
    const fetchMock = jest.fn();
    globalThis.fetch = fetchMock as typeof fetch;

    const { getByTestId, getByText } = await renderWithProviders(
      <LimitsSetupScreen onBack={jest.fn()} />,
    );

    await fireEvent.press(getByTestId('app-limit-switch-tiktok'));
    await fireEvent.press(getByTestId('app-limit-switch-instagram'));
    await fireEvent.press(getByTestId('app-limit-switch-youtube'));

    await fireEvent.press(getByTestId('limits-submit-button'));

    await waitFor(() => {
      expect(getByText('Pilih minimal 1 aplikasi untuk dibatasi.')).toBeTruthy();
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('validates custom limit minutes in EditLimitSheet', async () => {
    const { getByTestId, getByText } = await renderWithProviders(
      <LimitsSetupScreen onBack={jest.fn()} />,
    );

    await fireEvent.press(getByTestId('app-limit-pill-tiktok'));
    await fireEvent.press(getByTestId('limit-chip-custom'));
    await fireEvent.changeText(getByTestId('limit-custom-input'), '0');
    await fireEvent.press(getByTestId('edit-limit-save-button'));

    await waitFor(() => {
      expect(getByText(/antara 1 sampai 1440 menit/)).toBeTruthy();
    });

    await fireEvent.changeText(getByTestId('limit-custom-input'), '45');
    await fireEvent.press(getByTestId('edit-limit-save-button'));

    await waitFor(() => {
      expect(getByTestId('app-limit-pill-tiktok')).toBeTruthy();
    });
  });

  it('supports dark and light themes', async () => {
    const darkRender = await renderWithProviders(
      <LimitsSetupScreen onBack={jest.fn()} />,
      { themePreference: 'dark' },
    );
    expect(
      StyleSheet.flatten(
        darkRender.getByTestId('limits-setup-screen').props.style,
      ).backgroundColor,
    ).toBe(DARK_COLORS.background);
    await darkRender.unmount();

    const lightRender = await renderWithProviders(
      <LimitsSetupScreen onBack={jest.fn()} />,
      { themePreference: 'light' },
    );
    expect(
      StyleSheet.flatten(
        lightRender.getByTestId('limits-setup-screen').props.style,
      ).backgroundColor,
    ).toBe(LIGHT_COLORS.background);
  });
});
