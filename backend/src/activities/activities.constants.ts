import type { Prisma } from '../generated/prisma/client.js';

/** Longest activity name accepted. */
export const MAX_ACTIVITY_NAME_LENGTH = 100;

/** A planned duration can't be longer than a day. */
export const MAX_PLANNED_MINUTES = 1440;

/** Time spent on a ticked activity can't be longer than a day. */
export const MAX_ACTUAL_MINUTES = 1440;

/** Most activities saved by one `POST /api/activities/batch`, the size of a voice draft. */
export const MAX_BATCH_ACTIVITIES = 15;

/** Error messages the activity endpoints send. */
export const ACTIVITY_ERRORS = {
  NOT_FOUND: 'Activity not found',
  DAY_CLOSED:
    'This day is already closed, so its activities can no longer change',
} as const;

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

/** Fields of an activity in today's list, with the routine's days for its repeat label. */
export const activityListSelect = {
  id: true,
  name: true,
  isPrio: true,
  status: true,
  plannedTime: true,
  plannedMinutes: true,
  actualMinutes: true,
  routine: { select: { id: true, daysOfWeek: true } },
} satisfies Prisma.ActivitySelect;

/** Starred first, then by planned time with untimed ones last, then oldest first. */
export const activityListOrder = [
  { isPrio: 'desc' },
  { plannedTime: { sort: 'asc', nulls: 'last' } },
  { createdAt: 'asc' },
] satisfies Prisma.ActivityOrderByWithRelationInput[];

/** Routine fields copied into the activity it creates. */
export const routineCopySelect = {
  id: true,
  name: true,
  plannedTime: true,
  plannedMinutes: true,
  isPrio: true,
} satisfies Prisma.RoutineSelect;
