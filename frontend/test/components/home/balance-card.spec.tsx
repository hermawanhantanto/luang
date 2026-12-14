import { fireEvent, screen } from '@testing-library/react-native';
import { BalanceCard } from '@/features/home/components/balance-card';
import { renderWithProviders } from '../../helpers/render-with-providers';

const spend = { totalMinutes: 470, activityMinutes: 215, appUsageMinutes: 89, untrackedMinutes: 166 };

describe('BalanceCard', () => {
  it('shows the balance, life left and the spend split with "Aplikasi", never "Scroll"', async () => {
    await renderWithProviders(
      <BalanceCard
        remainingHours={270264}
        lifeLeftText="Sekitar 46 tahun 2 bulan lagi, sampai usia 72"
        hidden={false}
        spend={spend}
        onToggleHidden={jest.fn()}
      />,
    );

    expect(screen.getByTestId('balance-value')).toHaveTextContent('270.264');
    expect(screen.getByText('Sekitar 46 tahun 2 bulan lagi, sampai usia 72')).toBeTruthy();
    expect(screen.getByTestId('spend-total')).toHaveTextContent('7j 50m');
    expect(screen.getByText('Aktivitas 3j 35m')).toBeTruthy();
    expect(screen.getByText('Aplikasi 1j 29m')).toBeTruthy();
    expect(screen.getByText('Belum tercatat 2j 46m')).toBeTruthy();
    expect(screen.queryByText(/Scroll/)).toBeNull();
  });

  it('hides the number and tells TalkBack it is hidden', async () => {
    const onToggle = jest.fn();
    await renderWithProviders(
      <BalanceCard remainingHours={270264} lifeLeftText="x" hidden spend={spend} onToggleHidden={onToggle} />,
    );

    expect(screen.getByLabelText('Sisa waktu disembunyikan')).toBeTruthy();
    expect(screen.queryByText('270.264')).toBeNull();
    expect(screen.getByText('Disembunyikan. Ketuk ikon mata untuk melihat.')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Tampilkan sisa waktu'));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('skips empty segments in the bar', async () => {
    await renderWithProviders(
      <BalanceCard
        remainingHours={1}
        lifeLeftText={null}
        hidden={false}
        spend={{ totalMinutes: 60, activityMinutes: 0, appUsageMinutes: 0, untrackedMinutes: 60 }}
        onToggleHidden={jest.fn()}
      />,
    );
    expect(screen.queryByTestId('spend-segment-activity')).toBeNull();
    expect(screen.getByTestId('spend-segment-untracked')).toBeTruthy();
  });
});
