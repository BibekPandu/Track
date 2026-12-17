import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    hookTimeout: 30_000, // cold ESM imports are slow on Windows when turbo runs tasks in parallel
    root: './',
    include: ['**/*.e2e-spec.ts'],
  },
});
