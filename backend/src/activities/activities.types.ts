import type { Prisma } from '../generated/prisma/client.js';
import type {
  activityListSelect,
  activitySelect,
  routineCopySelect,
  routineSelect,
} from './activities.constants.js';

/** An activity row as selected by `activitySelect`. */
export type ActivityRow = Prisma.ActivityGetPayload<{
  select: typeof activitySelect;
}>;

/** An activity as sent to the client, with `date` as `YYYY-MM-DD`. */
export type ActivityView = Omit<ActivityRow, 'date'> & { date: string };

/** A routine as sent to the client. */
export type RoutineView = Prisma.RoutineGetPayload<{
  select: typeof routineSelect;
}>;

/**
 * What `POST /api/activities` returns. `routine` is set when the activity
 * repeats; `activity` is `null` when today is not one of the routine's days.
 */
export type CreatedActivity = {
  activity: ActivityView | null;
  routine: RoutineView | null;
};

/**
 * What `POST /api/activities/batch` returns. `skipped` names the activities
 * that were not saved because the user already has them, so retrying a save
 * whose answer was lost never creates duplicates.
 */
export type CreatedBatch = {
  created: CreatedActivity[];
  skipped: string[];
};

/** One activity in today's list, as `GET /api/activities/today` returns it. */
export type ActivityListItem = Prisma.ActivityGetPayload<{
  select: typeof activityListSelect;
}>;

/** The routine fields a routine copies into the activity it creates. */
export type RoutineCopy = Prisma.RoutineGetPayload<{
  select: typeof routineCopySelect;
}>;
