import { z } from 'zod';

/** bcrypt only reads the first 72 bytes of a password and ignores the rest. */
const BCRYPT_MAX_BYTES = 72;

/** A string field that reports `<label> is required` when it is missing. */
const requiredString = (label: string) =>
  z.string({
    error: (issue) =>
      issue.input === undefined
        ? `${label} is required`
        : `${label} must be a string`,
  });

/** Body of `POST /api/sign-up`. Email is trimmed and lowercased. */
export const signUpSchema = z.object({
  name: requiredString('Name')
    .trim()
    .min(1, 'Name is required')
    .max(100, 'Name must be at most 100 characters'),
  email: requiredString('Email')
    .trim()
    .toLowerCase()
    .pipe(z.email('Email must be a valid email address')),
  password: requiredString('Password')
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/\d/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one symbol')
    .refine(
      (value) => Buffer.byteLength(value, 'utf8') <= BCRYPT_MAX_BYTES,
      `Password must be at most ${BCRYPT_MAX_BYTES} bytes`,
    ),
});

export type SignUp = z.infer<typeof signUpSchema>;
