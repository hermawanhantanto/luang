import { fireEvent, screen } from '@testing-library/react-native';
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
    await renderWithProviders(<ActivityRow activity={base} onCheck={jest.fn()} onOpen={jest.fn()} />);
    expect(screen.getByText('Baca buku')).toBeTruthy();
    expect(screen.getByTestId('activity-star-act-1')).toBeTruthy();
    expect(screen.getByText('21.00 · Rencana 30m · Tiap hari')).toBeTruthy();
    expect(screen.getByText('30m')).toBeTruthy();
    expect(screen.getByLabelText('Baca buku, berbintang, belum selesai, 21.00 · Rencana 30m · Tiap hari')).toBeTruthy();
  });

  it('shows a done activity with its recorded time and a check', async () => {
    await renderWithProviders(
      <ActivityRow activity={{ ...base, isPrio: false, status: 'DONE', actualMinutes: 45, routine: null }} onCheck={jest.fn()} onOpen={jest.fn()} />,
    );
    expect(screen.getByText('21.00 · Tercatat 45m')).toBeTruthy();
    expect(screen.getByTestId('icon-CheckIcon')).toBeTruthy();
    expect(screen.queryByTestId('activity-star-act-1')).toBeNull();
  });

  it('reports a tap on the check circle with its activity and labels it for TalkBack', async () => {
    const onCheck = jest.fn();
    await renderWithProviders(<ActivityRow activity={base} onCheck={onCheck} onOpen={jest.fn()} />);
    const check = screen.getByLabelText('Centang: Baca buku');
    expect(check).not.toBeChecked();
    await fireEvent.press(check);
    expect(onCheck).toHaveBeenCalledWith(base);
  });

  it('offers to undo the tick on a done activity', async () => {
    await renderWithProviders(<ActivityRow activity={{ ...base, status: 'DONE', actualMinutes: 30 }} onCheck={jest.fn()} onOpen={jest.fn()} />);
    expect(screen.getByLabelText('Batalkan centang: Baca buku')).toBeChecked();
  });

  it('opens the options when the rest of the row is tapped', async () => {
    const onOpen = jest.fn();
    const onCheck = jest.fn();
    await renderWithProviders(<ActivityRow activity={base} onCheck={onCheck} onOpen={onOpen} />);
    await fireEvent.press(screen.getByTestId('activity-open-act-1'));
    expect(onOpen).toHaveBeenCalledWith(base);
    expect(onCheck).not.toHaveBeenCalled();
  });
});
