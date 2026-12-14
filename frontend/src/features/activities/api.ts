import { apiRequest } from '@/lib/api-client';
import type { CreateActivityPayload, UpdateActivityStatusPayload } from './schemas';
import type { CreatedActivity, TodayActivity } from './types';

/** Calls GET /api/activities/today: starred first, then by planned time. */
export async function fetchTodayActivitiesRequest(): Promise<TodayActivity[]> {
  const activities = await apiRequest<TodayActivity[]>('/activities/today', {
    method: 'GET',
    authenticated: true,
  });
  return activities;
}

/** Calls POST /api/activities; with repeatDays it saves a routine too. */
export async function createActivityRequest(
  payload: CreateActivityPayload,
): Promise<CreatedActivity> {
  const created = await apiRequest<CreatedActivity>('/activities', {
    method: 'POST',
    body: payload,
    authenticated: true,
  });
  return created;
}

/** Calls PATCH /api/activities/:id to tick an activity with its minutes, or untick it. */
export async function updateActivityStatusRequest(
  id: string,
  payload: UpdateActivityStatusPayload,
): Promise<TodayActivity> {
  const activity = await apiRequest<TodayActivity>(`/activities/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: payload,
    authenticated: true,
  });
  return activity;
}

/** Calls DELETE /api/activities/:id; for a routine it only removes today's copy. */
export async function deleteActivityRequest(id: string): Promise<void> {
  await apiRequest<null>(`/activities/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    authenticated: true,
  });
}
