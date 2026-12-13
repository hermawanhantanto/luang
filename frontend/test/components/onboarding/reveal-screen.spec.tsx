import { fireEvent } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { useSessionStore } from '@/features/auth/session.store';
import { RevealScreen } from '@/features/onboarding/screens/reveal-screen';
import { DARK_COLORS, LIGHT_COLORS } from '@/theme/tokens';
import { renderWithProviders } from '../../helpers/render-with-providers';

describe('RevealScreen', () => {
  beforeEach(() => {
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
  });

  it('renders the formatted balance, 72-year grid, BPS caption, and continue CTA', async () => {
    const onBack = jest.fn();
    const onContinue = jest.fn();

    const { getByText, getByTestId } = await renderWithProviders(
      <RevealScreen onBack={onBack} onContinue={onContinue} />,
    );

    expect(getByText('Langkah 1 dari 4')).toBeTruthy();
    expect(getByText('Sisa waktu sadarmu')).toBeTruthy();
    expect(getByTestId('reveal-hours-value').props.children).toBe('270.280');
    expect(getByText('jam')).toBeTruthy();
    expect(getByTestId('life-year-grid')).toBeTruthy();
    expect(getByTestId('life-cell-now')).toBeTruthy();
    expect(getByText('Mau dipakai buat apa?')).toBeTruthy();

    await fireEvent.press(getByTestId('reveal-continue-button'));
    expect(onContinue).toHaveBeenCalledTimes(1);

    await fireEvent.press(getByTestId('appbar-back-button'));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('supports dark and light themes', async () => {
    const darkRender = await renderWithProviders(
      <RevealScreen onBack={jest.fn()} onContinue={jest.fn()} />,
      { themePreference: 'dark' },
    );
    expect(
      StyleSheet.flatten(darkRender.getByTestId('reveal-screen').props.style)
        .backgroundColor,
    ).toBe(DARK_COLORS.background);
    await darkRender.unmount();

    const lightRender = await renderWithProviders(
      <RevealScreen onBack={jest.fn()} onContinue={jest.fn()} />,
      { themePreference: 'light' },
    );
    expect(
      StyleSheet.flatten(lightRender.getByTestId('reveal-screen').props.style)
        .backgroundColor,
    ).toBe(LIGHT_COLORS.background);
  });
});
