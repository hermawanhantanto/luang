import { useQuery } from '@tanstack/react-query';
import { fetchTrackedAppsRequest } from './api';
import { loadAppIcons } from './app-icons';
import { USAGE_REFRESH_MS } from './constants';
import { loadTodayUsage } from './usage-source';

/** Query keys for the limits feature. */
export const limitsKeys = {
  all: ['limits'] as const,
  apps: () => [...limitsKeys.all, 'apps'] as const,
  todayUsage: (dayKey: string, packageNames: string[]) =>
    [...limitsKeys.all, 'today-usage', dayKey, packageNames] as const,
  icons: (packageNames: string[]) => [...limitsKeys.all, 'icons', packageNames] as const,
};

/** The user's limited apps from GET /api/apps. */
export function useTrackedAppsQuery() {
  const query = useQuery({
    queryKey: limitsKeys.apps(),
    queryFn: fetchTrackedAppsRequest,
    staleTime: 5 * 60_000,
  });
  return query;
}

/**
 * Today's phone usage for the given packages. Re-read every minute only while
 * `active` (the Home tab is focused), so other tabs don't keep reading UsageEvents.
 */
export function useTodayUsageQuery(dayKey: string, packageNames: string[], active: boolean) {
  const readUsage = async () => {
    const snapshot = await loadTodayUsage(packageNames);
    return snapshot;
  };

  const query = useQuery({
    queryKey: limitsKeys.todayUsage(dayKey, packageNames),
    queryFn: readUsage,
    enabled: packageNames.length > 0,
    staleTime: 0,
    refetchInterval: active ? USAGE_REFRESH_MS : false,
  });
  return query;
}

/** Launcher icons for the given packages; they rarely change, so they never go stale. */
export function useAppIconsQuery(packageNames: string[]) {
  const readIcons = async () => {
    const icons = await loadAppIcons(packageNames);
    return icons;
  };

  const query = useQuery({
    queryKey: limitsKeys.icons(packageNames),
    queryFn: readIcons,
    enabled: packageNames.length > 0,
    staleTime: Infinity,
  });
  return query;
}
