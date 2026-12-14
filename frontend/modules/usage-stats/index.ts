import { requireOptionalNativeModule } from 'expo-modules-core';

/** One installed Android app with its recent daily average usage and encoded icon URI. */
export type DeviceAppUsage = {
  packageName: string;
  label: string;
  averageMinutes: number;
  iconUri: string | null;
};

/** One app's foreground usage duration in minutes since a given start timestamp. */
export type TodayAppUsage = {
  packageName: string;
  usedMinutes: number;
};

/** One installed Android app's launcher icon as a PNG data URI, or null when unavailable. */
export type AppIcon = {
  packageName: string;
  iconUri: string | null;
};

type UsageStatsNativeModule = {
  hasUsageAccess: () => Promise<boolean>;
  openUsageAccessSettings: () => Promise<boolean>;
  getAppUsageAverages: (days: number) => Promise<DeviceAppUsage[]>;
  getTodayUsage: (sinceEpochMs: number) => Promise<TodayAppUsage[]>;
  getAppIcons: (packageNames: string[]) => Promise<AppIcon[]>;
};

const nativeModule =
  requireOptionalNativeModule<UsageStatsNativeModule>('UsageStats');

/** Returns true when the native Android UsageStats module is compiled into the current runtime. */
export function isUsageStatsModuleAvailable(): boolean {
  const available = nativeModule !== null;
  return available;
}

/** Checks whether Android Usage Access (PACKAGE_USAGE_STATS) is currently granted to Luang. */
export async function hasUsageAccess(): Promise<boolean> {
  if (!nativeModule) {
    return false;
  }
  const granted = await nativeModule.hasUsageAccess();
  return granted;
}

/** Opens Android's Usage Access settings page so the user can toggle Luang on. */
export async function openUsageAccessSettings(): Promise<boolean> {
  if (!nativeModule) {
    return false;
  }
  const opened = await nativeModule.openUsageAccessSettings();
  return opened;
}

/** Queries installed launchable Android apps sorted by average daily foreground minutes. */
export async function getAppUsageAverages(
  days = 7,
): Promise<DeviceAppUsage[]> {
  if (!nativeModule) {
    return [];
  }
  const apps = await nativeModule.getAppUsageAverages(days);
  return apps;
}

/** Queries foreground usage minutes per Android package since the provided epoch timestamp. */
export async function getTodayUsage(
  sinceEpochMs: number,
): Promise<TodayAppUsage[]> {
  if (!nativeModule) {
    return [];
  }
  const usage = await nativeModule.getTodayUsage(sinceEpochMs);
  return usage;
}

/** Loads launcher icons for the given Android package names; missing apps get a null icon. */
export async function getAppIcons(packageNames: string[]): Promise<AppIcon[]> {
  if (!nativeModule || packageNames.length === 0) {
    return [];
  }
  const icons = await nativeModule.getAppIcons(packageNames);
  return icons;
}
