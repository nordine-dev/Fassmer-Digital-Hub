import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    exclude: configDefaults.exclude,
    setupFiles: ['./tests/helpers/isolateCollections.js'],
    maxWorkers: 5,
    // Generous limits, because the database tests talk to Atlas over the internet.
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
