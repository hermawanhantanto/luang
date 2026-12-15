import { z } from 'zod';
import {
  FIRST_WEEKDAY,
  LAST_WEEKDAY,
  MAX_ACTIVITY_NAME_LENGTH,
  MAX_BATCH_ACTIVITIES,
  MAX_ACTUAL_MINUTES,
  MAX_PLANNED_MINUTES,
} from './activities.constants.js';

const weekdaySchema = z
  .int('Each repeat day must be a whole number')
  .min(FIRST_WEEKDAY, 'Repeat days go from 1 (Monday) to 7 (Sunday)')
  .max(LAST_WEEKDAY, 'Repeat days go from 1 (Monday) to 7 (Sunday)');

/**
 * Body of `POST /api/activities`: an activity for today. Sending
 * `repeatDays` saves it as a routine on those ISO weekdays instead,
 * stored sorted.
 */
export const createActivitySchema = z.object({
  name: z
    .string('Name must be a string')
    .trim()
    .min(1, 'Name cannot be empty')
    .max(
      MAX_ACTIVITY_NAME_LENGTH,
      `Name must be at most ${MAX_ACTIVITY_NAME_LENGTH} characters`,
    ),
  plannedTime: z.iso
    .time({ precision: -1, error: 'Planned time must be in HH:MM format' })
    .optional(),
  plannedMinutes: z
    .int('Planned minutes must be a whole number')
    .min(1, 'Planned minutes must be at least 1')
    .max(
      MAX_PLANNED_MINUTES,
      `Planned minutes must be at most ${MAX_PLANNED_MINUTES}`,
    )
    .optional(),
  isPrio: z.boolean('isPrio must be true or false').default(false),
  repeatDays: z
    .array(weekdaySchema, 'Repeat days must be a list')
    .min(1, 'Pick at least one repeat day')
    .refine(
      (days) => new Set(days).size === days.length,
      'Each repeat day can only be sent once',
    )
    .transform((days) => days.toSorted((a, b) => a - b))
    .optional(),
});

export type CreateActivity = z.infer<typeof createActivitySchema>;

/**
 * Body of `POST /api/activities/batch`: the activities of a confirmed voice
 * draft, saved together or not at all.
 */
export const createActivitiesBatchSchema = z.object({
  activities: z
    .array(createActivitySchema, 'Activities must be a list')
    .min(1, 'Send at least one activity')
    .max(
      MAX_BATCH_ACTIVITIES,
      `Send at most ${MAX_BATCH_ACTIVITIES} activities`,
    ),
});

export type CreateActivitiesBatch = z.infer<typeof createActivitiesBatchSchema>;

/** Route param of `PATCH` and `DELETE /api/activities/:id`. */
export const activityIdSchema = z.uuid('Activity ID must be a valid ID');

/**
 * Body of `PATCH /api/activities/:id`: tick it as done with the time spent,
 * or untick it. Only the status and time can change, never the name or plan.
 */
export const updateActivitySchema = z.discriminatedUnion(
  'status',
  [
    z.object({
      status: z.literal('DONE'),
      actualMinutes: z
        .int('Actual minutes must be a whole number')
        .min(1, 'Actual minutes must be at least 1')
        .max(
          MAX_ACTUAL_MINUTES,
          `Actual minutes must be at most ${MAX_ACTUAL_MINUTES}`,
        ),
    }),
    z.object({ status: z.literal('PLANNED') }),
  ],
  'Status must be DONE or PLANNED',
);

export type UpdateActivity = z.infer<typeof updateActivitySchema>;
