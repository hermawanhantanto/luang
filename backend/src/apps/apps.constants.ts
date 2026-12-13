/** Android package name: two or more dot-separated parts, each starting with a letter. */
export const PACKAGE_NAME_PATTERN =
  /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*)+$/;

/** Longest package name accepted. */
export const MAX_PACKAGE_NAME_LENGTH = 255;

/** Longest app label accepted. */
export const MAX_LABEL_LENGTH = 100;

/** A daily limit can't be longer than a day. */
export const MAX_LIMIT_MINUTES = 1440;

/** Most apps accepted in one request. */
export const MAX_APPS_PER_REQUEST = 50;
