import type { DeviceAppUsage } from '@/modules/usage-stats';
import type { OnboardingAppCandidate } from './default-apps';
import { PACKAGE_NAME_PATTERN } from './schemas';

/** Ratio applied to a user's 7-day average to suggest a realistic starting limit (~40% lower). */
export const SUGGESTED_LIMIT_RATIO = 0.6;

/** Minimum suggested daily limit in minutes. */
export const MIN_SUGGESTED_LIMIT_MINUTES = 15;

/** Maximum suggested daily limit in minutes. */
export const MAX_SUGGESTED_LIMIT_MINUTES = 180;

/** Default suggested limit for an installed app with zero recent foreground usage. */
export const UNUSED_APP_DEFAULT_LIMIT_MINUTES = 30;

/** Rounding increment in minutes for suggested limits. */
export const LIMIT_ROUND_INCREMENT = 5;

/** Number of top apps pre-enabled by default on the Batas aplikasi screen. */
export const DEFAULT_AUTO_ENABLE_COUNT = 3;

const MAX_APP_LABEL_LENGTH = 100;

/** Suggests a realistic daily limit roughly 40% below the user's 7-day daily average. */
export function suggestLimitMinutes(averageMinutes: number): number {
  if (!Number.isFinite(averageMinutes) || averageMinutes <= 0) {
    return UNUSED_APP_DEFAULT_LIMIT_MINUTES;
  }

  const rawTarget = averageMinutes * SUGGESTED_LIMIT_RATIO;
  const rounded =
    Math.round(rawTarget / LIMIT_ROUND_INCREMENT) * LIMIT_ROUND_INCREMENT;
  const clamped = Math.min(
    MAX_SUGGESTED_LIMIT_MINUTES,
    Math.max(MIN_SUGGESTED_LIMIT_MINUTES, rounded),
  );
  return clamped;
}

type NormalizedDeviceApp = {
  packageName: string;
  label: string;
  averageMinutes: number;
  iconUri: string | null;
};

/**
 * Maps raw Android installed-app usage records into validated, sorted onboarding
 * candidates ready for Batas aplikasi and POST /api/apps.
 */
export function buildOnboardingCandidates(
  deviceApps: DeviceAppUsage[],
): OnboardingAppCandidate[] {
  const seenPackages = new Set<string>();
  const validEntries: NormalizedDeviceApp[] = [];

  for (const app of deviceApps) {
    const packageName = app.packageName.trim();
    const label = app.label.trim().slice(0, MAX_APP_LABEL_LENGTH);
    if (!packageName || !label) continue;
    if (!PACKAGE_NAME_PATTERN.test(packageName)) continue;
    if (seenPackages.has(packageName)) continue;

    seenPackages.add(packageName);
    const averageMinutes = Number.isFinite(app.averageMinutes)
      ? Math.max(0, Math.round(app.averageMinutes))
      : 0;

    validEntries.push({
      packageName,
      label,
      averageMinutes,
      iconUri: app.iconUri ?? null,
    });
  }

  validEntries.sort((first, second) => {
    if (second.averageMinutes !== first.averageMinutes) {
      return second.averageMinutes - first.averageMinutes;
    }
    const labelComparison = first.label.localeCompare(second.label);
    return labelComparison;
  });

  const hasAnyUsage = validEntries.some((entry) => entry.averageMinutes > 0);

  const candidates: OnboardingAppCandidate[] = validEntries.map(
    (entry, index) => {
      const autoEnable =
        index < DEFAULT_AUTO_ENABLE_COUNT &&
        (hasAnyUsage ? entry.averageMinutes > 0 : true);

      return {
        id: entry.packageName,
        packageName: entry.packageName,
        label: entry.label,
        iconUri: entry.iconUri,
        averageMinutes: entry.averageMinutes,
        limitMinutes: suggestLimitMinutes(entry.averageMinutes),
        enabled: autoEnable,
      };
    },
  );

  return candidates;
}
