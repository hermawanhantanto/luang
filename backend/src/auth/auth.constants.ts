/** bcrypt cost factor: 2^12 rounds, about 250 ms per hash. */
export const SALT_ROUNDS = 12;

/** bcrypt only reads the first 72 bytes of a password and ignores the rest. */
export const BCRYPT_MAX_BYTES = 72;

/**
 * A bcrypt hash of a random value nobody knows, compared when the email is
 * not registered so that case takes as long as a wrong password.
 */
export const DUMMY_PASSWORD_HASH =
  '$2b$12$O.psGxl44MK/0BcNqIoPFO9Yr.XPptcY2h5Kt5aq5DTPRxxNZCUqW';

/** One day in milliseconds, for refresh token expiry. */
export const DAY_MS = 24 * 60 * 60 * 1000;

/** Error messages the auth endpoints and the JWT guard send. */
export const AUTH_ERRORS = {
  EMAIL_TAKEN: 'Email is already registered',
  INVALID_CREDENTIALS: 'Invalid email or password',
  MISSING_ACCESS_TOKEN: 'Missing access token',
  INVALID_ACCESS_TOKEN: 'Invalid or expired access token',
  INVALID_REFRESH_TOKEN: 'Invalid or expired refresh token',
} as const;
