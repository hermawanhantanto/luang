import { z } from 'zod';
import { BCRYPT_MAX_BYTES } from './auth.constants.js';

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

/**
 * Body of `POST /api/sign-in`. The password has no strength rules here,
 * so passwords set under older rules still sign in.
 */
export const signInSchema = z.object({
  email: requiredString('Email')
    .trim()
    .toLowerCase()
    .pipe(z.email('Email must be a valid email address')),
  password: requiredString('Password').min(1, 'Password is required'),
});

export type SignIn = z.infer<typeof signInSchema>;

/** Body of `POST /api/refresh-token`. */
export const refreshTokenSchema = z.object({
  refreshToken: requiredString('Refresh token').min(
    1,
    'Refresh token is required',
  ),
});

export type RefreshTokenBody = z.infer<typeof refreshTokenSchema>;
