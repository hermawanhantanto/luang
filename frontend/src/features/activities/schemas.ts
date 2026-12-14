import { z } from 'zod';
import {
  MAX_ACTIVITY_NAME_LENGTH,
  MAX_PLANNED_MINUTES,
  TIME_PATTERN,
  WHOLE_NUMBER_PATTERN,
} from './constants';

/** Duration choices on the add form: a preset in minutes, or "custom" for hours and minutes. */
export const durationChoiceSchema = z.enum(['15', '30', '60', '120', 'custom']);

/** Duration fields shared by the add form and the tick sheet. */
export type DurationValues = {
  duration: z.infer<typeof durationChoiceSchema>;
  customHours: string;
  customMinutes: string;
};

/** Checks the "Lainnya" hours and minutes: whole numbers, minutes under 60, 1 minute to 24 hours. */
export function refineCustomDuration(values: DurationValues, context: z.RefinementCtx): void {
  if (values.duration !== 'custom') {
    return;
  }
  const addIssue = (message: string) => {
    context.addIssue({ code: 'custom', path: ['customHours'], message });
  };
  if (!WHOLE_NUMBER_PATTERN.test(values.customHours) || !WHOLE_NUMBER_PATTERN.test(values.customMinutes)) {
    addIssue('Isi jam dan menit dengan angka bulat.');
    return;
  }
  const hours = Number(values.customHours || 0);
  const minutes = Number(values.customMinutes || 0);
  if (minutes > 59) {
    addIssue('Menit maksimal 59. Ubah sisanya jadi jam.');
    return;
  }
  const total = hours * 60 + minutes;
  if (total > MAX_PLANNED_MINUTES) {
    addIssue('Maksimal 24 jam.');
    return;
  }
  if (total < 1) {
    addIssue('Isi minimal 1 menit.');
  }
}

/** Repeat schedule keys on the add form. */
export const repeatPresetSchema = z.enum(['daily', 'weekdays', 'weekend']);

/**
 * "Aktivitas baru" form. Mirrors the backend rules for POST /api/activities:
 * name 1-100 characters, planned minutes 1-1440, start time as HH:MM.
 */
export const addActivityFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Kasih nama dulu, misalnya "Baca 20 halaman".')
      .max(MAX_ACTIVITY_NAME_LENGTH, `Nama maksimal ${MAX_ACTIVITY_NAME_LENGTH} karakter.`),
    duration: durationChoiceSchema,
    customHours: z.string(),
    customMinutes: z.string(),
    plannedTime: z
      .string()
      .refine((value) => value === '' || TIME_PATTERN.test(value), 'Isi jam dengan format 06:45.'),
    repeat: z.boolean(),
    repeatPreset: repeatPresetSchema,
    isPrio: z.boolean(),
  })
  .superRefine(refineCustomDuration);

/** Values held by the "Aktivitas baru" form. */
export type AddActivityFormValues = z.infer<typeof addActivityFormSchema>;

/** Body of POST /api/activities. */
export type CreateActivityPayload = {
  name: string;
  plannedMinutes: number;
  plannedTime?: string;
  isPrio: boolean;
  repeatDays?: number[];
};

/** "Berapa lama tadi?" sheet shown when ticking an activity. */
export const tickActivityFormSchema = z
  .object({
    duration: durationChoiceSchema,
    customHours: z.string(),
    customMinutes: z.string(),
  })
  .superRefine(refineCustomDuration);

/** Values held by the tick sheet. */
export type TickActivityFormValues = z.infer<typeof tickActivityFormSchema>;

/** Body of PATCH /api/activities/:id: tick with the minutes spent, or untick. */
export type UpdateActivityStatusPayload =
  | { status: 'DONE'; actualMinutes: number }
  | { status: 'PLANNED' };
