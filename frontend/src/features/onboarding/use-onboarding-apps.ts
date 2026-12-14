import { useQuery } from '@tanstack/react-query';
import { Platform } from 'react-native';
import {
  getAppUsageAverages,
  hasUsageAccess,
  isUsageStatsModuleAvailable,
} from '@/modules/usage-stats';
import {
  DEFAULT_ONBOARDING_APPS,
  type OnboardingAppCandidate,
} from './default-apps';
import { buildOnboardingCandidates } from './usage-stats-mapper';

/** TanStack Query key for onboarding app candidates read from Android UsageStatsManager. */
export const ONBOARDING_APPS_QUERY_KEY = ['onboarding', 'device-apps'] as const;

/** Result describing which app list powers the Batas aplikasi screen. */
export type OnboardingAppsResult = {
  apps: OnboardingAppCandidate[];
  source: 'device' | 'fallback';
};

const USAGE_LOOKBACK_DAYS = 7;

const FALLBACK_RESULT: OnboardingAppsResult = {
  apps: DEFAULT_ONBOARDING_APPS,
  source: 'fallback',
};

/** Loads real 7-day app usage on Android when Usage Access is granted, or returns defaults. */
export async function loadOnboardingApps(): Promise<OnboardingAppsResult> {
  if (Platform.OS !== 'android' || !isUsageStatsModuleAvailable()) {
    return FALLBACK_RESULT;
  }

  const granted = await hasUsageAccess();
  if (!granted) {
    return FALLBACK_RESULT;
  }

  const deviceApps = await getAppUsageAverages(USAGE_LOOKBACK_DAYS);
  const candidates = buildOnboardingCandidates(deviceApps);
  if (candidates.length === 0) {
    return FALLBACK_RESULT;
  }

  const result: OnboardingAppsResult = {
    apps: candidates,
    source: 'device',
  };
  return result;
}

/** Queries installed Android apps and 7-day averages for the Batas aplikasi screen. */
export function useOnboardingAppsQuery(enabled = true) {
  const canQueryNative =
    Platform.OS === 'android' && isUsageStatsModuleAvailable();

  const query = useQuery({
    queryKey: ONBOARDING_APPS_QUERY_KEY,
    queryFn: loadOnboardingApps,
    enabled: enabled && canQueryNative,
    initialData: canQueryNative ? undefined : FALLBACK_RESULT,
    staleTime: 60_000,
  });

  return query;
}
