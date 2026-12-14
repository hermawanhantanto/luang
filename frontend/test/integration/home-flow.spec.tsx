import { fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { useSessionStore } from '@/features/auth/session.store';
import { resetTokenCache, saveTokens } from '@/features/auth/token-storage';
import { useHomeUiStore } from '@/features/home/ui.store';
import { resetAuthRefreshQueue } from '@/lib/api-client';
import { queryClient } from '@/lib/query-client';
import {
  createHomeFetch,
  HOME_ACTIVITIES,
  HOME_APPS,
  type HomeApiData,
} from '../helpers/mock-home-api';

/** Fetch calls made so far, as `[url, init]`. */
function fetchCalls(): [string, RequestInit | undefined][] {
  const calls = (globalThis.fetch as jest.Mock).mock.calls as [string, RequestInit | undefined][];
  return calls;
}

async function launchSignedIn(data: HomeApiData, now: Date) {
  jest.useFakeTimers({ now, advanceTimers: true });
  globalThis.fetch = createHomeFetch(data) as unknown as typeof fetch;
  await saveTokens({ accessToken: 'access', refreshToken: 'refresh' });
  resetTokenCache();
  useSessionStore.setState({ status: 'loading', user: null });
  await renderRouter('./src/app');
  await waitFor(() => {
    expect(screen.getByTestId('home-screen')).toBeTruthy();
  });
}

describe('Home (Beranda) integration with the backend', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    queryClient.clear();
    resetAuthRefreshQueue();
    useHomeUiStore.setState({ hideBalance: false, activeSheet: null });
  });

  afterEach(() => {
    jest.useRealTimers();
    globalThis.fetch = originalFetch;
  });

  it(
    'shows balance, streak conditions, limits with sample usage and activities in the afternoon',
    async () => {
      await launchSignedIn({ apps: HOME_APPS, activities: HOME_ACTIVITIES }, new Date(2026, 11, 14, 16, 30));

      await waitFor(() => {
        expect(screen.getByTestId('balance-value')).toHaveTextContent('270.264');
      });
      expect(screen.getByText('Senin, 14 Desember')).toBeTruthy();
      expect(screen.getByTestId('home-greeting')).toHaveTextContent('Sore, Dimas');
      expect(screen.getByText('Sekitar 46 tahun 2 bulan lagi, sampai usia 72')).toBeTruthy();

      await waitFor(() => {
        expect(screen.getByTestId('limit-row-com.zhiliaoapp.musically')).toBeTruthy();
      });
      expect(screen.queryByTestId('limit-row-com.twitter.android')).toBeNull();
      expect(screen.getByText('Lewat 4m')).toBeTruthy();
      expect(screen.getByText('Sisa 12m')).toBeTruthy();
      expect(screen.getByTestId('usage-notice-mock')).toBeTruthy();
      expect(screen.getByText('Bintang 1/2')).toBeTruthy();
      expect(screen.getByText('Batas aman 1/2')).toBeTruthy();
      expect(screen.getByTestId('freeze-notice')).toBeTruthy();

      expect(screen.getByText('Aktivitas 3j 35m')).toBeTruthy();
      expect(screen.getByText('Aplikasi 1j 7m')).toBeTruthy();
      expect(screen.getByTestId('spend-total')).toHaveTextContent('10j 30m');
      expect(screen.getByText('09.00 · Tercatat 3j · Hari kerja')).toBeTruthy();
      expect(screen.getByText('1/2 bintang')).toBeTruthy();

      await fireEvent.press(screen.getByTestId('balance-eye-button'));
      expect(screen.getByLabelText('Sisa waktu disembunyikan')).toBeTruthy();

      expect(screen.getByTestId('voice-fab')).toHaveTextContent('Tambah lewat suara');
      await fireEvent.press(screen.getByTestId('voice-fab'));
      await waitFor(() => {
        expect(screen.getByTestId('voice-plan-screen')).toBeTruthy();
      });
    },
    30_000,
  );

  it(
    'offers the night recap and the voice plan prompt on an empty day',
    async () => {
      await launchSignedIn({ apps: HOME_APPS, activities: [] }, new Date(2026, 11, 14, 20, 15));

      await waitFor(() => {
        expect(screen.getByTestId('activities-empty')).toBeTruthy();
      });
      expect(screen.getByTestId('home-greeting')).toHaveTextContent('Malam, Dimas');
      expect(screen.getByText('Bintang 0/0')).toBeTruthy();
      expect(screen.getByTestId('voice-fab')).toHaveTextContent('Cerita hari ini');

      await fireEvent.press(screen.getByTestId('voice-fab'));
      await waitFor(() => {
        expect(screen.getByTestId('voice-recap-screen')).toBeTruthy();
      });
    },
    30_000,
  );

  it(
    'shows an error with retry when the apps request fails, then recovers',
    async () => {
      const data: HomeApiData = { apps: HOME_APPS, activities: HOME_ACTIVITIES, failApps: true };
      await launchSignedIn(data, new Date(2026, 11, 14, 9, 0));

      await waitFor(
        () => {
          expect(screen.getByTestId('home-error')).toBeTruthy();
        },
        { timeout: 10_000 },
      );
      expect(screen.queryByTestId('voice-fab')).toBeNull();

      data.failApps = false;
      await fireEvent.press(screen.getByTestId('home-retry-button'));
      await waitFor(() => {
        expect(screen.getByTestId('balance-card')).toBeTruthy();
      });
      expect(screen.getByTestId('voice-fab')).toHaveTextContent('Rencanakan hari');
    },
    30_000,
  );

  it(
    'adds an activity and a routine from Home and shows them in today\'s list',
    async () => {
      const data: HomeApiData = { apps: HOME_APPS, activities: [...HOME_ACTIVITIES] };
      await launchSignedIn(data, new Date(2026, 11, 14, 16, 30));

      await waitFor(() => {
        expect(screen.getByTestId('add-activity-button')).toBeTruthy();
      });
      await fireEvent.press(screen.getByTestId('add-activity-button'));
      await waitFor(() => {
        expect(screen.getByText('Aktivitas baru')).toBeTruthy();
      });

      await fireEvent.changeText(screen.getByTestId('add-name-input'), 'Belajar gitar');
      await fireEvent.press(screen.getByTestId('add-duration-custom'));
      await fireEvent.changeText(screen.getByTestId('add-duration-hours'), '1');
      await fireEvent.changeText(screen.getByTestId('add-duration-minutes'), '15');
      await fireEvent.changeText(screen.getByTestId('add-time-input'), '1930');
      await fireEvent.press(screen.getByTestId('add-star-switch'));
      await fireEvent.press(screen.getByTestId('add-activity-submit'));

      await waitFor(() => {
        expect(screen.getByText('19.30 · Rencana 1j 15m')).toBeTruthy();
      });
      expect(screen.queryByTestId('add-activity-sheet')).toBeNull();
      expect(screen.getByText('Belajar gitar ditambahkan')).toBeTruthy();
      expect(screen.getByText('Bintang 1/3')).toBeTruthy();

      await fireEvent.press(screen.getByTestId('add-activity-button'));
      await waitFor(() => {
        expect(screen.getByTestId('add-name-input')).toHaveDisplayValue('');
      });
      await fireEvent.changeText(screen.getByTestId('add-name-input'), 'Bersih rumah');
      await fireEvent.press(screen.getByTestId('add-repeat-switch'));
      await fireEvent.press(screen.getByTestId('add-repeat-weekend'));
      await fireEvent.press(screen.getByTestId('add-activity-submit'));

      await waitFor(() => {
        expect(screen.getByText('Bersih rumah jadi rutinitas Weekend. Muncul pertama hari Sabtu.')).toBeTruthy();
      });
      expect(screen.queryByText('Bersih rumah')).toBeNull();
    },
    30_000,
  );

  it(
    'ticks an activity with how long it took, then unticks it',
    async () => {
      const data: HomeApiData = { apps: HOME_APPS, activities: [...HOME_ACTIVITIES] };
      await launchSignedIn(data, new Date(2026, 11, 14, 16, 30));

      await waitFor(() => {
        expect(screen.getByText('1/2 bintang')).toBeTruthy();
      });
      await fireEvent.press(screen.getByLabelText('Centang: Baca buku'));
      await waitFor(() => {
        expect(screen.getByText('Berapa lama tadi? Rencananya 30m.')).toBeTruthy();
      });
      await fireEvent.press(screen.getByTestId('tick-duration-60'));
      await fireEvent.press(screen.getByTestId('tick-activity-submit'));

      await waitFor(() => {
        expect(screen.getByText('Semua bintang selesai. Tinggal jaga batas sampai malam.')).toBeTruthy();
      });
      expect(screen.queryByTestId('tick-activity-sheet')).toBeNull();
      expect(screen.getByText('2/2 bintang')).toBeTruthy();
      expect(screen.getByText('21.00 · Tercatat 1j')).toBeTruthy();
      const patch = fetchCalls().find(([, init]) => init?.method === 'PATCH');
      expect(patch?.[0]).toMatch(/\/activities\/act-2$/);
      expect(JSON.parse(String(patch?.[1]?.body))).toEqual({ status: 'DONE', actualMinutes: 60 });

      await fireEvent.press(screen.getByLabelText('Batalkan centang: Baca buku'));
      await waitFor(() => {
        expect(screen.getByText('Baca buku batal dicentang')).toBeTruthy();
      });
      await waitFor(() => {
        expect(screen.getByText('1/2 bintang')).toBeTruthy();
      });
      expect(screen.getByText('21.00 · Rencana 30m')).toBeTruthy();
    },
    30_000,
  );

  it(
    'rolls the tick back and explains when the day is already closed',
    async () => {
      const data: HomeApiData = { apps: HOME_APPS, activities: [...HOME_ACTIVITIES], closedIds: ['act-3'] };
      await launchSignedIn(data, new Date(2026, 11, 14, 16, 30));

      await waitFor(() => {
        expect(screen.getByLabelText('Batalkan centang: Lari sore')).toBeTruthy();
      });
      await fireEvent.press(screen.getByLabelText('Batalkan centang: Lari sore'));

      await waitFor(() => {
        expect(screen.getByText('Hari ini sudah ditutup, jadi aktivitasnya tidak bisa diubah lagi.')).toBeTruthy();
      });
      expect(screen.getByLabelText('Batalkan centang: Lari sore')).toBeChecked();
    },
    30_000,
  );

  it(
    'deletes a routine activity for today from its options sheet',
    async () => {
      const data: HomeApiData = { apps: HOME_APPS, activities: [...HOME_ACTIVITIES] };
      await launchSignedIn(data, new Date(2026, 11, 14, 16, 30));

      await waitFor(() => {
        expect(screen.getByTestId('activity-open-act-1')).toBeTruthy();
      });
      await fireEvent.press(screen.getByTestId('activity-open-act-1'));
      await waitFor(() => {
        expect(screen.getByText('Bagian dari rutinitas Hari kerja')).toBeTruthy();
      });
      expect(screen.getAllByText('09.00 · Tercatat 3j · Hari kerja')).toHaveLength(2);

      await fireEvent.press(screen.getByTestId('activity-actions-cancel'));
      await waitFor(() => {
        expect(screen.queryByTestId('activity-actions-sheet')).toBeNull();
      });
      expect(fetchCalls().some(([, init]) => init?.method === 'DELETE')).toBe(false);

      await fireEvent.press(screen.getByTestId('activity-open-act-1'));
      await waitFor(() => {
        expect(screen.getByTestId('activity-delete-button')).toBeTruthy();
      });
      await fireEvent.press(screen.getByTestId('activity-delete-button'));

      await waitFor(() => {
        expect(screen.getByText('Kerja dihapus')).toBeTruthy();
      });
      await waitFor(() => {
        expect(screen.queryByTestId('activity-row-act-1')).toBeNull();
      });
      expect(screen.getByText('0/1 bintang')).toBeTruthy();
      const remove = fetchCalls().find(([, init]) => init?.method === 'DELETE');
      expect(remove?.[0]).toMatch(/\/activities\/act-1$/);
    },
    30_000,
  );

  it(
    'puts a deleted activity back when the day is already closed',
    async () => {
      const data: HomeApiData = { apps: HOME_APPS, activities: [...HOME_ACTIVITIES], closedIds: ['act-3'] };
      await launchSignedIn(data, new Date(2026, 11, 14, 16, 30));

      await waitFor(() => {
        expect(screen.getByTestId('activity-open-act-3')).toBeTruthy();
      });
      await fireEvent.press(screen.getByTestId('activity-open-act-3'));
      await waitFor(() => {
        expect(screen.getByTestId('activity-delete-button')).toBeTruthy();
      });
      expect(screen.queryByTestId('activity-routine-notice')).toBeNull();
      await fireEvent.press(screen.getByTestId('activity-delete-button'));

      await waitFor(() => {
        expect(screen.getByText('Hari ini sudah ditutup, jadi aktivitasnya tidak bisa dihapus lagi.')).toBeTruthy();
      });
      await waitFor(() => {
        expect(screen.getByTestId('activity-row-act-3')).toBeTruthy();
      });
    },
    30_000,
  );

  it(
    'opens the add form from the empty day with "Ketik saja"',
    async () => {
      await launchSignedIn({ apps: HOME_APPS, activities: [] }, new Date(2026, 11, 14, 9, 0));
      await waitFor(() => {
        expect(screen.getByTestId('activities-empty-type-button')).toBeTruthy();
      });
      await fireEvent.press(screen.getByTestId('activities-empty-type-button'));
      await waitFor(() => {
        expect(screen.getByTestId('add-activity-form')).toBeTruthy();
      });
    },
    30_000,
  );

  it(
    'switches between Beranda, Riwayat and Atur, and "Ubah" opens Atur',
    async () => {
      await launchSignedIn({ apps: HOME_APPS, activities: HOME_ACTIVITIES }, new Date(2026, 11, 14, 13, 0));

      await fireEvent.press(screen.getByTestId('tab-history'));
      await waitFor(() => {
        expect(screen.getByTestId('history-screen')).toBeTruthy();
      });

      await fireEvent.press(screen.getByTestId('tab-home'));
      await waitFor(() => {
        expect(screen.getByTestId('limits-edit-link')).toBeTruthy();
      });
      await fireEvent.press(screen.getByTestId('limits-edit-link'));
      await waitFor(() => {
        expect(screen.getByTestId('settings-screen')).toBeTruthy();
      });
    },
    30_000,
  );
});
