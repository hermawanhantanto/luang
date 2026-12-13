import { Linking, Platform } from 'react-native';
import {
  checkUsagePermission,
  openUsagePermissionSettings,
  requestUsagePermission,
} from '@/features/onboarding/permissions-adapter';
import * as usageStatsModule from '@/modules/usage-stats';

jest.mock('@/modules/usage-stats', () => ({
  isUsageStatsModuleAvailable: jest.fn(() => false),
  hasUsageAccess: jest.fn(async () => false),
  openUsageAccessSettings: jest.fn(async () => false),
  getAppUsageAverages: jest.fn(async () => []),
  getTodayUsage: jest.fn(async () => []),
}));

const mockedUsageStats = jest.mocked(usageStatsModule);

describe('permissions-adapter (usage access)', () => {
  const originalOS = Platform.OS;

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', {
      configurable: true,
      value: originalOS,
    });
    jest.clearAllMocks();
  });

  it('returns granted immediately on non-Android runtimes', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });

    const granted = await checkUsagePermission();
    const outcome = await requestUsagePermission();

    expect(granted).toBe(false);
    expect(outcome).toBe('granted');
  });

  it('delegates checkUsagePermission to native UsageStats module on Android', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
    mockedUsageStats.isUsageStatsModuleAvailable.mockReturnValue(true);
    mockedUsageStats.hasUsageAccess.mockResolvedValueOnce(true);

    const granted = await checkUsagePermission();

    expect(granted).toBe(true);
    expect(mockedUsageStats.hasUsageAccess).toHaveBeenCalledTimes(1);
  });

  it('returns granted without opening settings if Android Usage Access is already enabled', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
    mockedUsageStats.isUsageStatsModuleAvailable.mockReturnValue(true);
    mockedUsageStats.hasUsageAccess.mockResolvedValueOnce(true);

    const outcome = await requestUsagePermission();

    expect(outcome).toBe('granted');
    expect(mockedUsageStats.openUsageAccessSettings).not.toHaveBeenCalled();
  });

  it('opens Android Usage Access settings and returns pending when not yet granted', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
    mockedUsageStats.isUsageStatsModuleAvailable.mockReturnValue(true);
    mockedUsageStats.hasUsageAccess.mockResolvedValueOnce(false);
    mockedUsageStats.openUsageAccessSettings.mockResolvedValueOnce(true);

    const outcome = await requestUsagePermission();

    expect(outcome).toBe('pending');
    expect(mockedUsageStats.openUsageAccessSettings).toHaveBeenCalledTimes(1);
  });

  it('falls back to Linking.sendIntent when native module is unavailable on Android', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
    mockedUsageStats.isUsageStatsModuleAvailable.mockReturnValue(false);
    const sendIntentSpy = jest
      .spyOn(Linking, 'sendIntent')
      .mockResolvedValueOnce(undefined);

    const opened = await openUsagePermissionSettings();

    expect(opened).toBe(true);
    expect(sendIntentSpy).toHaveBeenCalledWith(
      'android.settings.USAGE_ACCESS_SETTINGS',
    );
    sendIntentSpy.mockRestore();
  });
});
