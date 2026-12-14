import type { Prisma } from '../generated/prisma/client.js';

/** Longest activity name accepted. */
export const MAX_ACTIVITY_NAME_LENGTH = 100;

/** A planned duration can't be longer than a day. */
export const MAX_PLANNED_MINUTES = 1440;

/** ISO weekday of Monday, the first repeat day. */
export const FIRST_WEEKDAY = 1;

/** ISO weekday of Sunday, the last repeat day. */
export const LAST_WEEKDAY = 7;

/** Activity fields returned to the client. */
export const activitySelect = {
  id: true,
  routineId: true,
  date: true,
  name: true,
  plannedTime: true,
  plannedMinutes: true,
  isPrio: true,
  status: true,
} satisfies Prisma.ActivitySelect;

/** Routine fields returned to the client. */
export const routineSelect = {
  id: true,
  name: true,
  plannedTime: true,
  plannedMinutes: true,
  daysOfWeek: true,
  isPrio: true,
  isActive: true,
} satisfies Prisma.RoutineSelect;
