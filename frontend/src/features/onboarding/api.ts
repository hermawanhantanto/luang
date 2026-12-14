import type { AuthUser } from '@/features/auth/types';
import { apiRequest } from '@/lib/api-client';
import type {
  CreateAppsPayload,
  TrackedApp,
  UpdateProfilePayload,
} from './schemas';

/** Calls PATCH /api/me to save birth date and optional gender, returning updated profile + remainingHours. */
export async function updateProfileRequest(
  payload: UpdateProfilePayload,
): Promise<AuthUser> {
  const profile = await apiRequest<AuthUser>('/me', {
    method: 'PATCH',
    body: payload,
    authenticated: true,
  });
  return profile;
}

/** Calls POST /api/apps to save the user's selected daily app limits. */
export async function createAppsRequest(
  payload: CreateAppsPayload,
): Promise<TrackedApp[]> {
  const apps = await apiRequest<TrackedApp[]>('/apps', {
    method: 'POST',
    body: payload,
    authenticated: true,
  });
  return apps;
}
