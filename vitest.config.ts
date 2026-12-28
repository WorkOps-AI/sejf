import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'unit', include: ['apps/**/*.test.ts'] } },
      // Wymaga działającej bazy, dlatego jest osobno.
      { test: { name: 'integration', include: ['tests/attacks/**/*.test.ts'] } },
    ],
  },
});
