import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { AddActivityForm } from '@/features/activities/components/add-activity-form';
import { activitiesKeys } from '@/features/activities/queries';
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

const MONDAY = 1;

describe('AddActivityForm', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(async () => {
    await saveTokens({ accessToken: 'access', refreshToken: 'refresh' });
    useToastStore.setState({ message: null });
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('shows the name error and sends nothing when the name is empty', async () => {
    const fetchMock = jest.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    await renderWithProviders(<AddActivityForm today={MONDAY} onSaved={jest.fn()} />);

    await fireEvent.press(screen.getByTestId('add-activity-submit'));

    await waitFor(() => {
      expect(screen.getByText('Kasih nama dulu, misalnya "Baca 20 halaman".')).toBeTruthy();
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('validates custom duration and start time inline', async () => {
    globalThis.fetch = jest.fn() as unknown as typeof fetch;
    await renderWithProviders(<AddActivityForm today={MONDAY} onSaved={jest.fn()} />);

    await fireEvent.changeText(screen.getByTestId('add-name-input'), 'Lari');
    await fireEvent.press(screen.getByTestId('add-duration-custom'));
    await fireEvent.changeText(screen.getByTestId('add-duration-hours'), '25');
    await fireEvent.changeText(screen.getByTestId('add-time-input'), '99');
    await fireEvent.press(screen.getByTestId('add-activity-submit'));

    await waitFor(() => {
      expect(screen.getByTestId('add-duration-error')).toHaveTextContent('Maksimal 24 jam.');
      expect(screen.getByText('Isi jam dengan format 06:45.')).toBeTruthy();
    });
  });

  it('saves a starred one-off activity, refreshes today and closes with a toast', async () => {
    const fetchMock = jest.fn(async () =>
      jsonResponse(201, { activity: { id: 'new', name: 'Baca 20 halaman' }, routine: null }),
    );
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const onSaved = jest.fn();
    const { queryClient } = await renderWithProviders(<AddActivityForm today={MONDAY} onSaved={onSaved} />);
    const invalidate = jest.spyOn(queryClient, 'invalidateQueries');

    await fireEvent.changeText(screen.getByTestId('add-name-input'), '  Baca 20 halaman ');
    await fireEvent.press(screen.getByTestId('add-duration-60'));
    await fireEvent.changeText(screen.getByTestId('add-time-input'), '0645');
    expect(screen.getByTestId('add-time-input')).toHaveDisplayValue('06:45');
    await fireEvent.press(screen.getByTestId('add-star-switch'));
    await fireEvent.press(screen.getByTestId('add-activity-submit'));

    await waitFor(() => {
      expect(onSaved).toHaveBeenCalledTimes(1);
    });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/\/activities$/);
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toEqual({
      name: 'Baca 20 halaman',
      plannedMinutes: 60,
      plannedTime: '06:45',
      isPrio: true,
    });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: activitiesKeys.all });
    expect(useToastStore.getState().message).toBe('Baca 20 halaman ditambahkan');
  });

  it('saves a weekend routine and says when it first appears', async () => {
    const fetchMock = jest.fn(async () =>
      jsonResponse(201, { activity: null, routine: { id: 'r', daysOfWeek: [6, 7] } }),
    );
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    await renderWithProviders(<AddActivityForm today={MONDAY} onSaved={jest.fn()} />);

    await fireEvent.changeText(screen.getByTestId('add-name-input'), 'Bersih rumah');
    await fireEvent.press(screen.getByTestId('add-repeat-switch'));
    await fireEvent.press(screen.getByTestId('add-repeat-weekend'));
    expect(screen.getByTestId('add-repeat-hint')).toHaveTextContent(
      'Hari ini bukan jadwalnya, jadi belum masuk daftar. Muncul pertama hari Sabtu.',
    );
    await fireEvent.press(screen.getByTestId('add-activity-submit'));

    await waitFor(() => {
      expect(useToastStore.getState().message).toBe('Bersih rumah jadi rutinitas Weekend. Muncul pertama hari Sabtu.');
    });
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(String(init.body))).toMatchObject({ repeatDays: [6, 7], plannedMinutes: 30 });
  });

  it('keeps the form open with a calm error when the server refuses', async () => {
    globalThis.fetch = jest.fn(async () => jsonResponse(409, null)) as unknown as typeof fetch;
    const onSaved = jest.fn();
    await renderWithProviders(<AddActivityForm today={MONDAY} onSaved={onSaved} />);

    await fireEvent.changeText(screen.getByTestId('add-name-input'), 'Lari');
    await fireEvent.press(screen.getByTestId('add-activity-submit'));

    await waitFor(() => {
      expect(screen.getByTestId('add-activity-error')).toHaveTextContent(
        'Hari ini sudah ditutup, jadi aktivitas baru tidak bisa ditambahkan.',
      );
    });
    expect(onSaved).not.toHaveBeenCalled();
  });
});
