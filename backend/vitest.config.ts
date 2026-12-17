import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Resolves the path aliases declared in tsconfig.json, including the ones
  // added by `nest g library`. Requires Vite 8, which ships this option.
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    hookTimeout: 30_000, // cold ESM imports can be slow on Windows when other builds run at the same time
    root: './',
    include: ['**/*.spec.ts'],
  },
});
