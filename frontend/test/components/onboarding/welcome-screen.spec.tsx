import { fireEvent } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { WelcomeScreen } from '@/features/onboarding/screens/welcome-screen';
import { DARK_COLORS, LIGHT_COLORS } from '@/theme/tokens';
import { renderWithProviders } from '../../helpers/render-with-providers';

describe('WelcomeScreen', () => {
  it('renders the statement preview, copy, and primary actions', async () => {
    const onStart = jest.fn();
    const onSignIn = jest.fn();

    const { getByText, getByRole, getByTestId } = await renderWithProviders(
      <WelcomeScreen onStart={onStart} onSignIn={onSignIn} />,
    );

    expect(getByTestId('welcome-statement-card')).toBeTruthy();
    expect(getByText('Mutasi waktu · Kamis')).toBeTruthy();
    expect(getByText('16j 0m')).toBeTruthy();
    expect(getByText('Kerja')).toBeTruthy();
    expect(getByText('-3j 15m')).toBeTruthy();
    expect(getByText('TikTok')).toBeTruthy();
    expect(getByText('-1j 04m')).toBeTruthy();
    expect(getByText('Baca buku')).toBeTruthy();
    expect(getByText('Lari sore')).toBeTruthy();
    expect(getByText('Belum tercatat')).toBeTruthy();

    expect(getByRole('header', { name: /Waktumu itu saldo/i })).toBeTruthy();
    expect(getByRole('button', { name: 'Mulai' })).toBeTruthy();
    expect(getByRole('link', { name: 'Masuk' })).toBeTruthy();
  });

  it('triggers onStart and onSignIn when buttons are pressed', async () => {
    const onStart = jest.fn();
    const onSignIn = jest.fn();

    const { getByRole } = await renderWithProviders(
      <WelcomeScreen onStart={onStart} onSignIn={onSignIn} />,
    );

    await fireEvent.press(getByRole('button', { name: 'Mulai' }));
    expect(onStart).toHaveBeenCalledTimes(1);

    await fireEvent.press(getByRole('link', { name: 'Masuk' }));
    expect(onSignIn).toHaveBeenCalledTimes(1);
  });

  it('supports both dark and light theme palettes', async () => {
    const darkRender = await renderWithProviders(
      <WelcomeScreen onStart={jest.fn()} onSignIn={jest.fn()} />,
      { themePreference: 'dark' },
    );
    const darkStyle = StyleSheet.flatten(
      darkRender.getByTestId('welcome-screen').props.style,
    );
    expect(darkStyle.backgroundColor).toBe(DARK_COLORS.background);
    await darkRender.unmount();

    const lightRender = await renderWithProviders(
      <WelcomeScreen onStart={jest.fn()} onSignIn={jest.fn()} />,
      { themePreference: 'light' },
    );
    const lightStyle = StyleSheet.flatten(
      lightRender.getByTestId('welcome-screen').props.style,
    );
    expect(lightStyle.backgroundColor).toBe(LIGHT_COLORS.background);
  });
});
