import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { ActivityActionsSheet } from '@/features/activities/components/activity-actions-sheet';
import type { TodayActivity } from '@/features/activities/types';
import { saveTokens } from '@/features/auth/token-storage';
import { useToastStore } from '@/lib/toast.store';
import { renderWithProviders } from '../../helpers/render-with-providers';

function jsonResponse(status: number, data: unknown): Response {
  const response = {
    ok: status >= 200 && status < 300,
    status,
    json: async () => ({ status: status < 400 ? 'success' : 'error', data, message: 'mock' }),
  } as Response;
  return response;
}

const routineActivity: TodayActivity = {
  id: 'act-9',
  name: 'Baca buku',
  isPrio: false,
  status: 'PLANNED',
  plannedTime: null,
  plannedMinutes: 30,
  actualMinutes: null,
  routine: { id: 'r', daysOfWeek: [1, 2, 3, 4, 5, 6, 7] },
};

describe('ActivityActionsSheet', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(async () => {
    await saveTokens({ accessToken: 'access', refreshToken: 'refresh' });
    useToastStore.setState({ message: null });
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('shows the routine note for a routine activity and nothing when closed', async () => {
    globalThis.fetch = jest.fn() as unknown as typeof fetch;
    const { rerender } = await renderWithProviders(<ActivityActionsSheet activity={routineActivity} onClose={jest.fn()} />);

    expect(screen.getByText('Rencana 30m · Tiap hari')).toBeTruthy();
    expect(screen.getByText('Bagian dari rutinitas Tiap hari')).toBeTruthy();

    await rerender(<ActivityActionsSheet activity={null} onClose={jest.fn()} />);
    expect(screen.queryByTestId('activity-delete-button')).toBeNull();
  });

  it('hides the routine note for a one-off activity and cancels without calling the server', async () => {
    const fetchMock = jest.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const onClose = jest.fn();
    await renderWithProviders(<ActivityActionsSheet activity={{ ...routineActivity, routine: null }} onClose={onClose} />);

    expect(screen.queryByTestId('activity-routine-notice')).toBeNull();
    await fireEvent.press(screen.getByTestId('activity-actions-cancel'));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('deletes, closes at once and confirms with a toast', async () => {
    const fetchMock = jest.fn(async () => jsonResponse(200, null));
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const onClose = jest.fn();
    await renderWithProviders(<ActivityActionsSheet activity={routineActivity} onClose={onClose} />);

    await fireEvent.press(screen.getByTestId('activity-delete-button'));

    expect(onClose).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(useToastStore.getState().message).toBe('Baca buku dihapus');
    });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/\/activities\/act-9$/);
    expect(init.method).toBe('DELETE');
  });
});
