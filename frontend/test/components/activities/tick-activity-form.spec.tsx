import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { TickActivityForm } from '@/features/activities/components/tick-activity-form';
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

const reading: TodayActivity = {
  id: 'act-2',
  name: 'Baca buku',
  isPrio: true,
  status: 'PLANNED',
  plannedTime: '21:00',
  plannedMinutes: 45,
  actualMinutes: null,
  routine: null,
};

describe('TickActivityForm', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(async () => {
    await saveTokens({ accessToken: 'access', refreshToken: 'refresh' });
    useToastStore.setState({ message: null });
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('starts on the planned duration in Lainnya when it is not a chip', async () => {
    globalThis.fetch = jest.fn() as unknown as typeof fetch;
    await renderWithProviders(<TickActivityForm activity={reading} activities={[reading]} onDone={jest.fn()} />);

    expect(screen.getByText('Berapa lama tadi? Rencananya 45m.')).toBeTruthy();
    expect(screen.getByTestId('tick-duration-hours')).toHaveDisplayValue('0');
    expect(screen.getByTestId('tick-duration-minutes')).toHaveDisplayValue('45');
  });

  it('blocks an invalid custom duration without calling the server', async () => {
    const fetchMock = jest.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const onDone = jest.fn();
    await renderWithProviders(<TickActivityForm activity={reading} activities={[reading]} onDone={onDone} />);

    await fireEvent.changeText(screen.getByTestId('tick-duration-minutes'), '75');
    await fireEvent.press(screen.getByTestId('tick-activity-submit'));

    await waitFor(() => {
      expect(screen.getByTestId('tick-duration-error')).toHaveTextContent('Menit maksimal 59. Ubah sisanya jadi jam.');
    });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
  });

  it('sends DONE with the picked minutes, closes at once and toasts when saved', async () => {
    const fetchMock = jest.fn(async () => jsonResponse(200, { ...reading, status: 'DONE', actualMinutes: 30 }));
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const onDone = jest.fn();
    await renderWithProviders(<TickActivityForm activity={reading} activities={[reading]} onDone={onDone} />);

    await fireEvent.press(screen.getByTestId('tick-duration-30'));
    await fireEvent.press(screen.getByTestId('tick-activity-submit'));

    await waitFor(() => {
      expect(onDone).toHaveBeenCalledTimes(1);
    });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/\/activities\/act-2$/);
    expect(init.method).toBe('PATCH');
    expect(JSON.parse(String(init.body))).toEqual({ status: 'DONE', actualMinutes: 30 });
    await waitFor(() => {
      expect(useToastStore.getState().message).toBe('Semua bintang selesai. Tinggal jaga batas sampai malam.');
    });
  });
});
