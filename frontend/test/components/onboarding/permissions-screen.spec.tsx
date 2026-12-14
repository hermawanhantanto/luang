import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { AppState, type AppStateStatus, StyleSheet } from 'react-native';
import { PermissionsScreen } from '@/features/onboarding/screens/permissions-screen';
import { DARK_COLORS, LIGHT_COLORS } from '@/theme/tokens';
import { renderWithProviders } from '../../helpers/render-with-providers';

describe('PermissionsScreen', () => {
  it('grants permissions on Izinkan tap and advances on Lanjut', async () => {
    const onContinue = jest.fn();
    const requestPermission = jest.fn(async () => 'granted' as const);

    const { getByTestId, getByText } = await renderWithProviders(
      <PermissionsScreen
        onBack={jest.fn()}
        onContinue={onContinue}
        requestPermission={requestPermission}
      />,
    );

    expect(getByText('Biar Luang bisa bantu')).toBeTruthy();
    expect(getByText('Wajib')).toBeTruthy();
    expect(getByText('Akses penggunaan')).toBeTruthy();
    expect(getByText('Notifikasi')).toBeTruthy();
    expect(getByText('Mikrofon')).toBeTruthy();

    await fireEvent.press(getByTestId('permission-allow-usage'));
    await waitFor(() => {
      expect(getByTestId('permission-granted-usage')).toBeTruthy();
    });

    await fireEvent.press(getByTestId('permissions-continue-button'));
    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it('shows honest warning notice and Lanjut tanpa akses when usage access is denied', async () => {
    const requestPermission = jest.fn(async () => 'denied' as const);

    const { getByTestId, getByText } = await renderWithProviders(
      <PermissionsScreen
        onBack={jest.fn()}
        onContinue={jest.fn()}
        requestPermission={requestPermission}
      />,
    );

    await fireEvent.press(getByTestId('permission-allow-usage'));

    await waitFor(() => {
      expect(getByTestId('permissions-denied-notice')).toBeTruthy();
      expect(getByTestId('permission-open-usage')).toBeTruthy();
      expect(getByText('Lanjut tanpa akses')).toBeTruthy();
    });
  });

  it('re-checks real Usage Access when returning to foreground from Android Settings', async () => {
    let appStateListener: ((state: AppStateStatus) => void) | null = null;
    const addListenerSpy = jest
      .spyOn(AppState, 'addEventListener')
      .mockImplementation((_type, handler) => {
        appStateListener = handler;
        return { remove: jest.fn() };
      });

    const requestPermission = jest.fn(async () => 'pending' as const);
    const checkUsageGranted = jest.fn(async () => true);

    const { getByTestId } = await renderWithProviders(
      <PermissionsScreen
        onBack={jest.fn()}
        onContinue={jest.fn()}
        requestPermission={requestPermission}
        checkUsageGranted={checkUsageGranted}
      />,
    );

    await fireEvent.press(getByTestId('permission-allow-usage'));
    expect(requestPermission).toHaveBeenCalledWith('usage');

    await act(async () => {
      appStateListener?.('active');
    });

    await waitFor(() => {
      expect(getByTestId('permission-granted-usage')).toBeTruthy();
    });
    expect(checkUsageGranted).toHaveBeenCalledTimes(1);

    addListenerSpy.mockRestore();
  });

  it('marks usage access denied if user returns from Android Settings without toggling it on', async () => {
    let appStateListener: ((state: AppStateStatus) => void) | null = null;
    const addListenerSpy = jest
      .spyOn(AppState, 'addEventListener')
      .mockImplementation((_type, handler) => {
        appStateListener = handler;
        return { remove: jest.fn() };
      });

    const requestPermission = jest.fn(async () => 'pending' as const);
    const checkUsageGranted = jest.fn(async () => false);

    const { getByTestId, getByText } = await renderWithProviders(
      <PermissionsScreen
        onBack={jest.fn()}
        onContinue={jest.fn()}
        requestPermission={requestPermission}
        checkUsageGranted={checkUsageGranted}
      />,
    );

    await fireEvent.press(getByTestId('permission-allow-usage'));

    await act(async () => {
      appStateListener?.('active');
    });

    await waitFor(() => {
      expect(getByTestId('permissions-denied-notice')).toBeTruthy();
      expect(getByText('Lanjut tanpa akses')).toBeTruthy();
    });

    addListenerSpy.mockRestore();
  });

  it('supports dark and light themes', async () => {
    const darkRender = await renderWithProviders(
      <PermissionsScreen onBack={jest.fn()} onContinue={jest.fn()} />,
      { themePreference: 'dark' },
    );
    expect(
      StyleSheet.flatten(darkRender.getByTestId('permissions-screen').props.style)
        .backgroundColor,
    ).toBe(DARK_COLORS.background);
    await darkRender.unmount();

    const lightRender = await renderWithProviders(
      <PermissionsScreen onBack={jest.fn()} onContinue={jest.fn()} />,
      { themePreference: 'light' },
    );
    expect(
      StyleSheet.flatten(lightRender.getByTestId('permissions-screen').props.style)
        .backgroundColor,
    ).toBe(LIGHT_COLORS.background);
  });
});
