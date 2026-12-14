import { getAppIcons } from '@/modules/usage-stats';
import { canReadDeviceUsage } from './usage-source';

/** Loads launcher icons for the tracked packages, keyed by package name. Empty off-device. */
export async function loadAppIcons(
  packageNames: string[],
): Promise<Record<string, string | null>> {
  if (!canReadDeviceUsage()) {
    const empty: Record<string, string | null> = {};
    return empty;
  }
  const icons = await getAppIcons(packageNames);
  const iconsByPackage = Object.fromEntries(
    icons.map((icon) => [icon.packageName, icon.iconUri]),
  );
  return iconsByPackage;
}
