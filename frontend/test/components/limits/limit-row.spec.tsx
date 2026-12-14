import { screen } from '@testing-library/react-native';
import { LimitRow } from '@/features/limits/components/limit-row';
import type { LimitRowModel } from '@/features/limits/types';
import { renderWithProviders } from '../../helpers/render-with-providers';

const row = (overrides: Partial<LimitRowModel>): LimitRowModel => ({
  id: 'a',
  packageName: 'com.zhiliaoapp.musically',
  label: 'TikTok',
  usedMinutes: 34,
  limitMinutes: 30,
  percent: 100,
  status: 'over',
  ...overrides,
});

describe('LimitRow', () => {
  it('shows an over-limit app with how far over it is', async () => {
    await renderWithProviders(<LimitRow row={row({})} />);
    expect(screen.getByText('TikTok')).toBeTruthy();
    expect(screen.getByText('Lewat 4m')).toBeTruthy();
    expect(screen.getByLabelText('TikTok 100 persen dari batas')).toBeTruthy();
    expect(screen.getByText('T')).toBeTruthy();
  });

  it('shows what is left for a safe app and uses the native icon when given', async () => {
    await renderWithProviders(
      <LimitRow
        row={row({ label: 'Instagram', usedMinutes: 33, limitMinutes: 45, percent: 73, status: 'safe' })}
        iconUri="data:image/png;base64,AAA"
      />,
    );
    expect(screen.getByText('Sisa 12m')).toBeTruthy();
    expect(screen.queryByText('I')).toBeNull();
  });
});
