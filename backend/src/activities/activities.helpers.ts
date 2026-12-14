import { toIsoDate } from '../common/utils/dates.js';
import type { CreateActivity } from './activities.schemas.js';
import type {
  ActivityRow,
  ActivityView,
  RoutineCopy,
} from './activities.types.js';

/** The fields an activity and its routine share, without `repeatDays`. */
export function sharedFields({
  name,
  plannedTime,
  plannedMinutes,
  isPrio,
}: CreateActivity) {
  const fields = { name, plannedTime, plannedMinutes, isPrio };
  return fields;
}

/** Turns an activity row into what the client receives. */
export function toActivityView(row: ActivityRow): ActivityView {
  const view = { ...row, date: toIsoDate(row.date) };
  return view;
}

/** The activity a routine creates on `date`, copying its plan and star. */
export function routineToActivity(
  { id, ...fields }: RoutineCopy,
  userId: string,
  date: Date,
) {
  const activity = { ...fields, routineId: id, userId, date };
  return activity;
}
