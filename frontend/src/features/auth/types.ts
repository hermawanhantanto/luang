/** Standard API response envelope returned by the NestJS backend. */
export type ApiEnvelope<T> = {
  status: 'success' | 'error';
  data: T | null;
  message: string;
};

/** Public profile returned by POST /api/sign-up and GET /api/me. */
export type AuthUser = {
  name: string;
  email: string;
};

/** Access and refresh token pair returned by sign-in and refresh-token endpoints. */
export type TokenPair = {
  accessToken: string;
  refreshToken: string;
};
