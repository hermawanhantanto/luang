import { Platform } from 'react-native';
import {
  getTodayUsage,
  hasUsageAccess,
  isUsageStatsModuleAvailable,
  openUsageAccessSettings,
} from '@/modules/usage-stats';
import { MOCK_DEFAULT_MINUTES, MOCK_USAGE_MINUTES } from './constants';
import { startOfLocalDay } from './limits.helpers';
import type { TodayUsageSnapshot } from './types';

/** True when this runtime can read real Android usage (a dev or release build with the module). */
export function canReadDeviceUsage(): boolean {
  const available = Platform.OS === 'android' && isUsageStatsModuleAvailable();
  return available;
}

/** Builds sample usage for the given packages, used when the native module is missing. */
export function buildMockUsage(packageNames: string[]): TodayUsageSnapshot {
  const minutesByPackage = Object.fromEntries(
    packageNames.map((packageName) => [
      packageName,
      MOCK_USAGE_MINUTES[packageName] ?? MOCK_DEFAULT_MINUTES,
    ]),
  );
  const snapshot: TodayUsageSnapshot = { source: 'mock', minutesByPackage };
  return snapshot;
}

/**
 * Reads today's foreground minutes per package since local midnight from
 * Android UsageStatsManager. Falls back to sample data when the native module
 * is not compiled in, and to zero minutes when Usage Access is not granted.
 */
export async function loadTodayUsage(
  packageNames: string[],
  now: Date = new Date(),
): Promise<TodayUsageSnapshot> {
  if (!canReadDeviceUsage()) {
    const mock = buildMockUsage(packageNames);
    return mock;
  }

  const granted = await hasUsageAccess();
  if (!granted) {
    const noAccess: TodayUsageSnapshot = { source: 'no-access', minutesByPackage: {} };
    return noAccess;
  }

  const usage = await getTodayUsage(startOfLocalDay(now).getTime());
  const minutesByPackage = Object.fromEntries(
    usage.map((entry) => [entry.packageName, entry.usedMinutes]),
  );
  const snapshot: TodayUsageSnapshot = { source: 'device', minutesByPackage };
  return snapshot;
}

/** Opens Android's Usage Access settings so the user can turn on Luang. */
export async function openUsageAccess(): Promise<void> {
  await openUsageAccessSettings();
}
