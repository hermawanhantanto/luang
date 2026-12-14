import { fireEvent, screen } from '@testing-library/react-native';
import { UsageAccessNotice } from '@/features/limits/components/usage-access-notice';
import { renderWithProviders } from '../../helpers/render-with-providers';

describe('UsageAccessNotice', () => {
  it('renders nothing for real device usage', async () => {
    await renderWithProviders(<UsageAccessNotice source="device" onOpenSettings={jest.fn()} />);
    expect(screen.queryByTestId('usage-notice-device')).toBeNull();
  });

  it('offers to open Usage Access settings when access is off', async () => {
    const onOpen = jest.fn();
    await renderWithProviders(<UsageAccessNotice source="no-access" onOpenSettings={onOpen} />);
    await fireEvent.press(screen.getByTestId('usage-notice-open-settings'));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('labels sample data without a settings button', async () => {
    await renderWithProviders(<UsageAccessNotice source="mock" onOpenSettings={jest.fn()} />);
    expect(screen.getByText(/Contoh data/)).toBeTruthy();
    expect(screen.queryByTestId('usage-notice-open-settings')).toBeNull();
  });
});
