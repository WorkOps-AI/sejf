import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL: 'https://localhost:8443',
    // Certyfikat wystawia lokalny urząd Caddy, którego przeglądarka testowa nie zna.
    ignoreHTTPSErrors: true,
  },
});
