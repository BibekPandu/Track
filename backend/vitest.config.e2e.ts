import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    hookTimeout: 30_000, // cold ESM imports can be slow on Windows when other builds run at the same time
    root: './',
    include: ['**/*.e2e-spec.ts'],
  },
});
