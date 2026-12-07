import { defineConfig } from 'vitest/config';

// Runs against a real PostgreSQL database (TEST_DATABASE_NAME, default
// task_tracker_test), which is wiped and migrated before the tests.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['test/**/*.integration-spec.ts'],
    fileParallelism: false,
  },
});
