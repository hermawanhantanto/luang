import type { TodayActivity } from '@/features/activities/types';
import type { TrackedApp } from '@/features/limits/types';

/** Backend data served by the mocked fetch for Home tests. */
export type HomeApiData = {
  apps: TrackedApp[];
  activities: TodayActivity[];
  failApps?: boolean;
  closedIds?: string[];
};

/** Profile returned by GET /api/me in Home tests. */
export const HOME_PROFILE = {
  name: 'Dimas',
  email: 'dimas@example.com',
  dateOfBirth: '2001-03-14',
  gender: 'MALE',
  remainingHours: 270264,
};

/** Two limited apps: TikTok ends up over its limit with sample usage, Instagram stays safe. */
export const HOME_APPS: TrackedApp[] = [
  { id: 'app-1', packageName: 'com.zhiliaoapp.musically', label: 'TikTok', limitMinutes: 30, isActive: true },
  { id: 'app-2', packageName: 'com.instagram.android', label: 'Instagram', limitMinutes: 45, isActive: true },
  { id: 'app-3', packageName: 'com.twitter.android', label: 'X', limitMinutes: 20, isActive: false },
];

/** A done starred activity, a planned starred routine one, and a done unstarred one. */
export const HOME_ACTIVITIES: TodayActivity[] = [
  { id: 'act-1', name: 'Kerja', isPrio: true, status: 'DONE', plannedTime: '09:00', plannedMinutes: 180, actualMinutes: 180, routine: { id: 'r-1', daysOfWeek: [1, 2, 3, 4, 5] } },
  { id: 'act-2', name: 'Baca buku', isPrio: true, status: 'PLANNED', plannedTime: '21:00', plannedMinutes: 30, actualMinutes: null, routine: null },
  { id: 'act-3', name: 'Lari sore', isPrio: false, status: 'DONE', plannedTime: null, plannedMinutes: 30, actualMinutes: 35, routine: null },
];

function jsonResponse(status: number, data: unknown): Response {
  const response = {
    ok: status >= 200 && status < 300,
    status,
    json: async () => ({ status: status < 400 ? 'success' : 'error', data, message: 'mock' }),
  } as Response;
  return response;
}

/**
 * Builds a fetch mock that serves GET /me, /apps and /activities/today from `data`,
 * appends POST /activities to today's list unless it repeats on other days, and applies
 * PATCH /activities/:id ticks and unticks, and DELETE /activities/:id removes one
 * (both answer 409 for ids listed in `closedIds`).
 */
export function createHomeFetch(data: HomeApiData, today = 1) {
  const fetchMock = jest.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const deleteMatch = init?.method === 'DELETE' ? url.match(/\/activities\/([^/]+)$/) : null;
    if (deleteMatch) {
      const id = decodeURIComponent(deleteMatch[1]);
      if (data.closedIds?.includes(id)) {
        return jsonResponse(409, null);
      }
      data.activities = data.activities.filter((activity) => activity.id !== id);
      return jsonResponse(200, null);
    }
    const patchMatch = init?.method === 'PATCH' ? url.match(/\/activities\/([^/]+)$/) : null;
    if (patchMatch) {
      const id = decodeURIComponent(patchMatch[1]);
      if (data.closedIds?.includes(id)) {
        return jsonResponse(409, null);
      }
      const body = JSON.parse(String(init?.body)) as { status: 'DONE' | 'PLANNED'; actualMinutes?: number };
      data.activities = data.activities.map((activity) =>
        activity.id === id
          ? { ...activity, status: body.status, actualMinutes: body.status === 'DONE' ? (body.actualMinutes ?? null) : null }
          : activity,
      );
      return jsonResponse(200, data.activities.find((activity) => activity.id === id));
    }
    if (url.endsWith('/activities') && init?.method === 'POST') {
      const body = JSON.parse(String(init.body)) as {
        name: string;
        plannedMinutes: number;
        plannedTime?: string;
        isPrio: boolean;
        repeatDays?: number[];
      };
      const routine = body.repeatDays ? { id: `r-${data.activities.length}`, daysOfWeek: body.repeatDays } : null;
      const showsToday = !body.repeatDays || body.repeatDays.includes(today);
      const activity: TodayActivity = {
        id: `new-${data.activities.length}`,
        name: body.name,
        isPrio: body.isPrio,
        status: 'PLANNED',
        plannedTime: body.plannedTime ?? null,
        plannedMinutes: body.plannedMinutes,
        actualMinutes: null,
        routine,
      };
      if (showsToday) {
        data.activities = [...data.activities, activity];
      }
      return jsonResponse(201, { activity: showsToday ? activity : null, routine });
    }
    if (url.endsWith('/me')) {
      return jsonResponse(200, HOME_PROFILE);
    }
    if (url.endsWith('/apps')) {
      return data.failApps ? jsonResponse(500, null) : jsonResponse(200, data.apps);
    }
    if (url.endsWith('/activities/today')) {
      return jsonResponse(200, data.activities);
    }
    return jsonResponse(404, null);
  });
  return fetchMock;
}
