import { formatClock, formatDuration } from '@/lib/format';
import { SHORT_DAY_NAMES, WEEKDAYS, WEEKEND_DAYS } from './constants';
import type { StarProgress, TodayActivity } from './types';

function sameDays(days: number[], expected: number[]): boolean {
  const matches =
    days.length === expected.length && expected.every((day) => days.includes(day));
  return matches;
}

/** "Tiap hari", "Hari kerja", "Weekend", or short day names such as "Sen, Rab". */
export function formatRepeatDays(days: number[]): string {
  if (days.length === 7) {
    return 'Tiap hari';
  }
  if (sameDays(days, WEEKDAYS)) {
    return 'Hari kerja';
  }
  if (sameDays(days, WEEKEND_DAYS)) {
    return 'Weekend';
  }
  const label = [...days]
    .sort((first, second) => first - second)
    .map((day) => SHORT_DAY_NAMES[day])
    .filter(Boolean)
    .join(', ');
  return label;
}

/** True once the activity is ticked as done. */
export function isDone(activity: TodayActivity): boolean {
  const done = activity.status === 'DONE';
  return done;
}

/** Minutes shown on the right of a row: time spent when done, otherwise the plan. */
export function activityMinutes(activity: TodayActivity): number | null {
  const minutes = isDone(activity) ? activity.actualMinutes : activity.plannedMinutes;
  return minutes;
}

/** "06.45 · Tercatat 1j · Hari kerja" line under an activity name. */
export function describeActivityMeta(activity: TodayActivity): string {
  const timeText = activity.plannedTime ? formatClock(activity.plannedTime) : null;
  const minutesText = isDone(activity)
    ? activity.actualMinutes
      ? `Tercatat ${formatDuration(activity.actualMinutes)}`
      : 'Selesai'
    : activity.plannedMinutes
      ? `Rencana ${formatDuration(activity.plannedMinutes)}`
      : null;
  const repeatText = activity.routine ? formatRepeatDays(activity.routine.daysOfWeek) : null;
  const meta = [timeText, minutesText, repeatText].filter(Boolean).join(' · ');
  return meta;
}

/** Minutes recorded on activities ticked as done today. */
export function sumDoneMinutes(activities: TodayActivity[]): number {
  const total = activities
    .filter(isDone)
    .reduce((sum, activity) => sum + (activity.actualMinutes ?? 0), 0);
  return total;
}

/** Done starred activities out of all starred ones. */
export function getStarProgress(activities: TodayActivity[]): StarProgress {
  const starred = activities.filter((activity) => activity.isPrio);
  const progress: StarProgress = {
    done: starred.filter(isDone).length,
    total: starred.length,
  };
  return progress;
}
