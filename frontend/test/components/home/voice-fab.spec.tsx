import { fireEvent, screen } from '@testing-library/react-native';
import { VoiceFab } from '@/features/home/components/voice-fab';
import { DARK_COLORS, LIGHT_COLORS } from '@/theme/tokens';
import { renderWithProviders } from '../../helpers/render-with-providers';

describe('VoiceFab', () => {
  it.each([
    ['morning', 'Rencanakan hari'],
    ['afternoon', 'Tambah lewat suara'],
    ['night', 'Cerita hari ini'],
  ] as const)('is lime with the %s label', async (dayPart, label) => {
    const onPress = jest.fn();
    await renderWithProviders(<VoiceFab dayPart={dayPart} onPress={onPress} />, { themePreference: 'dark' });

    const fab = screen.getByTestId('voice-fab');
    expect(fab).toHaveTextContent(label);
    expect(fab).toHaveStyle({ backgroundColor: DARK_COLORS.primary });
    expect(DARK_COLORS.primary).toBe(LIGHT_COLORS.primary);

    await fireEvent.press(fab);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
