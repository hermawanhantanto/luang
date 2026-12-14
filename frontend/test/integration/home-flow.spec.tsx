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
    useHomeUiStore.setState({ hideBalance: false });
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
