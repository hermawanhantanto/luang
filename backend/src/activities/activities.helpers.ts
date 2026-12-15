import { toIsoDate } from '../common/utils/dates.js';
import { normalizeName } from '../common/utils/names.js';
import type { CreateActivity, UpdateActivity } from './activities.schemas.js';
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

/** The columns a tick or untick writes: ticking records the time and when. */
export function statusChange(input: UpdateActivity, now: Date) {
  const change =
    input.status === 'DONE'
      ? {
          status: input.status,
          actualMinutes: input.actualMinutes,
          doneAt: now,
        }
      : { status: input.status, actualMinutes: null, doneAt: null };
  return change;
}

/**
 * Splits a batch into what is new and what the user already has, by name.
 * A name repeated inside the batch is kept once.
 */
export function splitNewActivities(
  inputs: CreateActivity[],
  existingNames: string[],
) {
  const seen = new Set(existingNames.map(normalizeName));
  const fresh: CreateActivity[] = [];
  const skipped: string[] = [];
  for (const input of inputs) {
    const name = normalizeName(input.name);
    if (seen.has(name)) {
      skipped.push(input.name);
    } else {
      seen.add(name);
      fresh.push(input);
    }
  }
  const split = { fresh, skipped };
  return split;
}
