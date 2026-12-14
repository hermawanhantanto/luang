import { screen } from '@testing-library/react-native';
import { ActivityRow } from '@/features/activities/components/activity-row';
import type { TodayActivity } from '@/features/activities/types';
import { renderWithProviders } from '../../helpers/render-with-providers';

const base: TodayActivity = {
  id: 'act-1',
  name: 'Baca buku',
  isPrio: true,
  status: 'PLANNED',
  plannedTime: '21:00',
  plannedMinutes: 30,
  actualMinutes: null,
  routine: { id: 'r', daysOfWeek: [1, 2, 3, 4, 5, 6, 7] },
};

describe('ActivityRow', () => {
  it('shows a planned starred routine activity', async () => {
    await renderWithProviders(<ActivityRow activity={base} />);
    expect(screen.getByText('Baca buku')).toBeTruthy();
    expect(screen.getByTestId('activity-star-act-1')).toBeTruthy();
    expect(screen.getByText('21.00 · Rencana 30m · Tiap hari')).toBeTruthy();
    expect(screen.getByText('30m')).toBeTruthy();
    expect(screen.getByLabelText('Baca buku, berbintang, belum selesai')).toBeTruthy();
  });

  it('shows a done activity with its recorded time and a check', async () => {
    await renderWithProviders(
      <ActivityRow activity={{ ...base, isPrio: false, status: 'DONE', actualMinutes: 45, routine: null }} />,
    );
    expect(screen.getByText('21.00 · Tercatat 45m')).toBeTruthy();
    expect(screen.getByTestId('icon-CheckIcon')).toBeTruthy();
    expect(screen.queryByTestId('activity-star-act-1')).toBeNull();
  });
});
