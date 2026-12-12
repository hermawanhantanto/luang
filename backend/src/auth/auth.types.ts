/** Claims inside an access token. `sub` is the user's id. */
export type AccessTokenPayload = {
  sub: string;
};

/** The signed-in user the JWT guard attaches to each request. */
export type AuthUser = {
  id: string;
  name: string;
  email: string;
};

/** What sign-in and refresh return to the client. */
export type TokenPair = {
  accessToken: string;
  refreshToken: string;
};
