import { useIsFocused } from 'expo-router';
import { getStarProgress, sumDoneMinutes } from '@/features/activities/activities.helpers';
import { useTodayActivitiesQuery } from '@/features/activities/queries';
import {
  buildLimitRows,
  countSafeLimits,
  isUsageKnown,
  sumUsedMinutes,
} from '@/features/limits/limits.helpers';
import {
  useAppIconsQuery,
  useTodayUsageQuery,
  useTrackedAppsQuery,
} from '@/features/limits/queries';
import type { UsageSource } from '@/features/limits/types';
import { toLocalDateKey } from '@/lib/format';
import { buildSpendBreakdown } from './home.helpers';
import { useProfileQuery } from './queries';

/**
 * Loads everything Home shows (profile, today's activities, limited apps,
 * phone usage and icons) and derives the balance split and streak pills.
 */
export function useHomeData(now: Date) {
  const isFocused = useIsFocused();
  const dayKey = toLocalDateKey(now);
  const profileQuery = useProfileQuery(dayKey);
  const activitiesQuery = useTodayActivitiesQuery(dayKey);
  const appsQuery = useTrackedAppsQuery();

  const activeApps = (appsQuery.data ?? []).filter((app) => app.isActive);
  const packageNames = activeApps.map((app) => app.packageName);
  const usageQuery = useTodayUsageQuery(dayKey, packageNames, isFocused);
  const iconsQuery = useAppIconsQuery(packageNames);

  const activities = activitiesQuery.data ?? [];
  const limitRows = buildLimitRows(activeApps, usageQuery.data);
  const usageSource: UsageSource | undefined =
    packageNames.length === 0
      ? undefined
      : usageQuery.isError
        ? 'unavailable'
        : usageQuery.data?.source;
  const limitsKnown = isUsageKnown(usageSource);
  const spend = buildSpendBreakdown(now, sumDoneMinutes(activities), sumUsedMinutes(limitRows));

  const isLoading = activitiesQuery.isPending || appsQuery.isPending || !profileQuery.data;
  const isError = activitiesQuery.isError || appsQuery.isError || profileQuery.isError;

  const refetch = () => {
    void profileQuery.refetch();
    void activitiesQuery.refetch();
    void appsQuery.refetch();
    if (packageNames.length > 0) {
      void usageQuery.refetch();
    }
  };

  const homeData = {
    profile: profileQuery.data,
    activities,
    limitRows,
    iconsByPackage: iconsQuery.data ?? {},
    usageSource,
    limitsKnown,
    spend,
    starProgress: getStarProgress(activities),
    safeLimitCount: countSafeLimits(limitRows),
    hasOverLimit: limitsKnown && limitRows.some((row) => row.status === 'over'),
    isLoading,
    isError,
    isRefreshing: profileQuery.isRefetching || activitiesQuery.isRefetching || appsQuery.isRefetching,
    refetch,
  };
  return homeData;
}
