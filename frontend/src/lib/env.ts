import { z } from 'zod';

const DEFAULT_API_URL = 'http://10.0.2.2:3000/api';

const envSchema = z.object({
  apiUrl: z.string().url().default(DEFAULT_API_URL),
});

/** Validated public environment settings for the mobile app. */
export type AppEnv = z.infer<typeof envSchema>;

/** Reads and validates public environment variables, stripping trailing slashes. */
export function getAppEnv(): AppEnv {
  const rawUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  const normalizedUrl = rawUrl ? rawUrl.replace(/\/+$/, '') : DEFAULT_API_URL;
  const parsed = envSchema.parse({ apiUrl: normalizedUrl });
  return parsed;
}
