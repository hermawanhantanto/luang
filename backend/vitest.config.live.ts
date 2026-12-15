import { defineConfig } from 'vitest/config';

/**
 * Live checks against the real model in `AI_MODEL`. They cost API calls and
 * answers vary, so they never run with `npm test`: run `npm run test:live`.
 */
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['test/live/**/*.live-spec.ts'],
    testTimeout: 60_000,
    fileParallelism: false,
  },
});
