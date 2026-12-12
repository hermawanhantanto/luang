import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['test/integration/**/*.int-spec.ts'],
    globalSetup: ['test/helpers/global-setup.ts'],
    setupFiles: ['test/helpers/use-test-database.ts'],
    // Files share one database and empty its tables, so run them one by one
    fileParallelism: false,
    testTimeout: 15_000,
  },
});
