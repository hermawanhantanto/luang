import { apiRequest } from '@/lib/api-client';
import type { TrackedApp } from './types';

/** Calls GET /api/apps and returns the user's limited apps, paused ones included. */
export async function fetchTrackedAppsRequest(): Promise<TrackedApp[]> {
  const apps = await apiRequest<TrackedApp[]>('/apps', {
    method: 'GET',
    authenticated: true,
  });
  return apps;
}
