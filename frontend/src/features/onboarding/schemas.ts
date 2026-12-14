import { z } from 'zod';
import { validateBirthDateParts } from './life-hours';

/** Android package name regex matching backend POST /api/apps validation. */
export const PACKAGE_NAME_PATTERN =
  /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*)+$/;

/** Optional gender selector value on Data diri ("SKIP" maps to null on PATCH /api/me). */
export type GenderChoice = 'MALE' | 'FEMALE' | 'SKIP';

/** Payload sent to PATCH /api/me from the Data diri screen. */
export type UpdateProfilePayload = {
  dateOfBirth: string;
  gender: 'MALE' | 'FEMALE' | null;
};

/** Form values for the Data diri screen. */
export type LifeSetupFormValues = {
  day: string;
  month: string;
  year: string;
  gender: GenderChoice;
};

/** Validates Data diri DD/MM/YYYY inputs and gender selection. */
export const lifeSetupSchema = z
  .object({
    day: z.string(),
    month: z.string(),
    year: z.string(),
    gender: z.enum(['MALE', 'FEMALE', 'SKIP']),
  })
  .superRefine((values, ctx) => {
    const check = validateBirthDateParts(values.day, values.month, values.year);
    if (!check.ok) {
      ctx.addIssue({
        code: 'custom',
        path: ['year'],
        message: check.message,
      });
    }
  });

/** Schema for one app item matching POST /api/apps backend rules. */
export const trackedAppInputSchema = z.object({
  packageName: z
    .string()
    .trim()
    .max(255)
    .regex(PACKAGE_NAME_PATTERN, 'Format package Android tidak valid.'),
  label: z.string().trim().min(1).max(100),
  limitMinutes: z
    .number()
    .int('Batas harus berupa bilangan bulat.')
    .min(1, 'Batas minimal 1 menit.')
    .max(1440, 'Batas maksimal 1440 menit (24 jam).'),
});

/** Schema for POST /api/apps payload matching backend validation rules. */
export const createAppsSchema = z.object({
  apps: z
    .array(trackedAppInputSchema)
    .min(1, 'Pilih minimal 1 aplikasi untuk dibatasi.')
    .max(50, 'Maksimal 50 aplikasi sekaligus.')
    .refine(
      (apps) => new Set(apps.map((app) => app.packageName)).size === apps.length,
      'Setiap aplikasi hanya boleh dipilih sekali.',
    ),
});

/** One tracked app item accepted by POST /api/apps. */
export type TrackedAppInput = z.infer<typeof trackedAppInputSchema>;

/** Request body for POST /api/apps. */
export type CreateAppsPayload = z.infer<typeof createAppsSchema>;

/** Tracked app row returned by POST /api/apps. */
export type TrackedApp = {
  id: string;
  packageName: string;
  label: string;
  limitMinutes: number;
  isActive: boolean;
};
