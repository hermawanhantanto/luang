/** Standard API response envelope returned by the NestJS backend. */
export type ApiEnvelope<T> = {
  status: 'success' | 'error';
  data: T | null;
  message: string;
};

/** Optional gender values accepted by PATCH /api/me. */
export type Gender = 'MALE' | 'FEMALE';

/** Public profile returned by POST /api/sign-up, GET /api/me and PATCH /api/me. */
export type AuthUser = {
  name: string;
  email: string;
  dateOfBirth?: string | null;
  gender?: Gender | null;
  remainingHours?: number | null;
};

/** Access and refresh token pair returned by sign-in and refresh-token endpoints. */
export type TokenPair = {
  accessToken: string;
  refreshToken: string;
};
