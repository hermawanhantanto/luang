/** Whether an activity is still planned or ticked as done. */
export type ActivityStatus = 'PLANNED' | 'DONE';

/** One activity in today's list, as GET /api/activities/today returns it. */
export type TodayActivity = {
  id: string;
  name: string;
  isPrio: boolean;
  status: ActivityStatus;
  plannedTime: string | null;
  plannedMinutes: number | null;
  actualMinutes: number | null;
  routine: { id: string; daysOfWeek: number[] } | null;
};

/** Starred activities done today out of all starred ones. */
export type StarProgress = {
  done: number;
  total: number;
};

/** What POST /api/activities returns: today's activity (null when today is not a routine day) and the routine if it repeats. */
export type CreatedActivity = {
  activity: { id: string; name: string } | null;
  routine: { id: string; daysOfWeek: number[] } | null;
};
