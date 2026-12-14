import { apiRequest } from '@/lib/api-client';
import type { TodayActivity } from './types';

/** Calls GET /api/activities/today: starred first, then by planned time. */
export async function fetchTodayActivitiesRequest(): Promise<TodayActivity[]> {
  const activities = await apiRequest<TodayActivity[]>('/activities/today', {
    method: 'GET',
    authenticated: true,
  });
  return activities;
}
