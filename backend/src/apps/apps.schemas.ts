import { z } from 'zod';
import {
  MAX_APPS_PER_REQUEST,
  MAX_LABEL_LENGTH,
  MAX_LIMIT_MINUTES,
  MAX_PACKAGE_NAME_LENGTH,
  PACKAGE_NAME_PATTERN,
} from './apps.constants.js';

const appSchema = z.object({
  packageName: z
    .string('Package name must be a string')
    .trim()
    .max(
      MAX_PACKAGE_NAME_LENGTH,
      `Package name must be at most ${MAX_PACKAGE_NAME_LENGTH} characters`,
    )
    .regex(
      PACKAGE_NAME_PATTERN,
      'Package name must be a valid Android package name',
    ),
  label: z
    .string('Label must be a string')
    .trim()
    .min(1, 'Label cannot be empty')
    .max(
      MAX_LABEL_LENGTH,
      `Label must be at most ${MAX_LABEL_LENGTH} characters`,
    ),
  limitMinutes: z
    .int('Limit must be a whole number of minutes')
    .min(1, 'Limit must be at least 1 minute')
    .max(
      MAX_LIMIT_MINUTES,
      `Limit must be at most ${MAX_LIMIT_MINUTES} minutes`,
    ),
});

/**
 * Body of `POST /api/apps`: the apps to start limiting. Apps the user
 * already has are skipped, so the client sends only new ones.
 */
export const createAppsSchema = z.object({
  apps: z
    .array(appSchema, 'Apps must be a list')
    .min(1, 'Send at least one app')
    .max(
      MAX_APPS_PER_REQUEST,
      `Send at most ${MAX_APPS_PER_REQUEST} apps at once`,
    )
    .refine(
      (apps) =>
        new Set(apps.map((app) => app.packageName)).size === apps.length,
      'Each app can only be sent once',
    ),
});

export type CreateApps = z.infer<typeof createAppsSchema>;
