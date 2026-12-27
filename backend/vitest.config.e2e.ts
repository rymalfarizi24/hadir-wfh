import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    globalSetup: ['./test/global-setup.ts'],
    // The e2e files share one database; running them in one worker keeps
    // their fixtures and cleanups from racing each other.
    fileParallelism: false,
  },
});
