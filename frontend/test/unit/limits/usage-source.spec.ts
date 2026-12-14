import { Platform } from 'react-native';
import { loadAppIcons } from '@/features/limits/app-icons';
import { loadTodayUsage } from '@/features/limits/usage-source';
import * as usageStats from '@/modules/usage-stats';

jest.mock('@/modules/usage-stats', () => ({
  isUsageStatsModuleAvailable: jest.fn(() => false),
  hasUsageAccess: jest.fn(async () => false),
  getTodayUsage: jest.fn(async () => []),
  getAppIcons: jest.fn(async () => []),
  openUsageAccessSettings: jest.fn(async () => true),
}));

const mocked = jest.mocked(usageStats);
const packages = ['com.zhiliaoapp.musically', 'com.example.unknown'];

describe('loadTodayUsage', () => {
  const originalOs = Platform.OS;

  afterEach(() => {
    Platform.OS = originalOs;
    jest.clearAllMocks();
  });

  it('returns sample minutes when the native module is not compiled in', async () => {
    Platform.OS = 'web';
    const snapshot = await loadTodayUsage(packages);
    expect(snapshot).toEqual({
      source: 'mock',
      minutesByPackage: { 'com.zhiliaoapp.musically': 34, 'com.example.unknown': 12 },
    });
    expect(mocked.getTodayUsage).not.toHaveBeenCalled();
  });

  it('reports no-access on Android when Usage Access is off', async () => {
    Platform.OS = 'android';
    mocked.isUsageStatsModuleAvailable.mockReturnValue(true);
    mocked.hasUsageAccess.mockResolvedValue(false);
    const snapshot = await loadTodayUsage(packages);
    expect(snapshot).toEqual({ source: 'no-access', minutesByPackage: {} });
  });

  it('reads real usage since local midnight on Android with access', async () => {
    Platform.OS = 'android';
    mocked.isUsageStatsModuleAvailable.mockReturnValue(true);
    mocked.hasUsageAccess.mockResolvedValue(true);
    mocked.getTodayUsage.mockResolvedValue([{ packageName: 'com.zhiliaoapp.musically', usedMinutes: 41 }]);

    const now = new Date(2026, 11, 14, 16, 30);
    const snapshot = await loadTodayUsage(packages, now);

    expect(mocked.getTodayUsage).toHaveBeenCalledWith(new Date(2026, 11, 14).getTime());
    expect(snapshot).toEqual({ source: 'device', minutesByPackage: { 'com.zhiliaoapp.musically': 41 } });
  });
});

describe('loadAppIcons', () => {
  const originalOs = Platform.OS;

  afterEach(() => {
    Platform.OS = originalOs;
  });

  it('returns no icons off-device', async () => {
    Platform.OS = 'web';
    await expect(loadAppIcons(packages)).resolves.toEqual({});
  });

  it('keys native icons by package name on Android', async () => {
    Platform.OS = 'android';
    mocked.isUsageStatsModuleAvailable.mockReturnValue(true);
    mocked.getAppIcons.mockResolvedValue([
      { packageName: 'com.zhiliaoapp.musically', iconUri: 'data:image/png;base64,AAA' },
      { packageName: 'com.example.unknown', iconUri: null },
    ]);
    await expect(loadAppIcons(packages)).resolves.toEqual({
      'com.zhiliaoapp.musically': 'data:image/png;base64,AAA',
      'com.example.unknown': null,
    });
  });
});
