import { z } from 'zod';
import { yearsAgo } from '../common/utils/dates.js';
import { Gender } from '../generated/prisma/enums.js';
import { MAX_AGE_YEARS, MIN_AGE_YEARS } from './users.constants.js';

/**
 * Body of `PATCH /api/me`. Every field is optional: only the ones sent are
 * changed, and an empty body changes nothing. Unknown fields are dropped.
 */
export const updateProfileSchema = z
  .object({
    name: z
      .string('Name must be a string')
      .trim()
      .min(1, 'Name cannot be empty')
      .max(100, 'Name must be at most 100 characters')
      .optional(),
    dateOfBirth: z.iso
      .date('Date of birth must be a valid date in YYYY-MM-DD format')
      .refine(
        (value) => new Date(value) <= yearsAgo(0),
        'Date of birth cannot be in the future',
      )
      .refine(
        (value) => new Date(value) <= yearsAgo(MIN_AGE_YEARS),
        `You must be at least ${MIN_AGE_YEARS} years old`,
      )
      .refine(
        (value) => new Date(value) >= yearsAgo(MAX_AGE_YEARS),
        `Date of birth must be within the last ${MAX_AGE_YEARS} years`,
      )
      .optional(),
    gender: z
      .enum(Gender, 'Gender must be MALE or FEMALE')
      .nullable()
      .optional(),
  })
  .default({});

export type UpdateProfile = z.infer<typeof updateProfileSchema>;
