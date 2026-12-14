import { useQuery } from '@tanstack/react-query';
import { fetchTodayActivitiesRequest } from './api';

/** Query keys for the activities feature; today's list is keyed by local date so it rolls over at midnight. */
export const activitiesKeys = {
  all: ['activities'] as const,
  today: (dayKey: string) => [...activitiesKeys.all, 'today', dayKey] as const,
};

/** Today's activities from GET /api/activities/today. */
export function useTodayActivitiesQuery(dayKey: string) {
  const query = useQuery({
    queryKey: activitiesKeys.today(dayKey),
    queryFn: fetchTodayActivitiesRequest,
    staleTime: 30_000,
  });
  return query;
}

/** Mutation keys for changes to today's activities; the shared prefix lets them wait for each other before refetching. */
export const activityMutationKeys = {
  all: ['activities', 'mutation'] as const,
  status: ['activities', 'mutation', 'status'] as const,
  remove: ['activities', 'mutation', 'remove'] as const,
};
