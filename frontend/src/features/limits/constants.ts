/** Share of the limit at which a row turns to the warning color. */
export const WARN_RATIO = 0.8;

/** How often today's phone usage is re-read while Home is open. */
export const USAGE_REFRESH_MS = 60_000;

/**
 * Sample minutes shown when the native UsageStats module is not compiled in
 * (web preview, Expo Go, tests), so the screen can be designed without a device build.
 */
export const MOCK_USAGE_MINUTES: Record<string, number> = {
  'com.zhiliaoapp.musically': 34,
  'com.ss.android.ugc.trill': 34,
  'com.instagram.android': 33,
  'com.google.android.youtube': 22,
  'com.twitter.android': 9,
};

/** Sample minutes for a mocked app that is not in MOCK_USAGE_MINUTES. */
export const MOCK_DEFAULT_MINUTES = 12;
