import { defineConfig, devices } from '@playwright/test';

const API_PORT = 4100;
const WEB_PORT = 3100;
const apiUrl = `http://localhost:${API_PORT}/api/v1`;
const webUrl = `http://localhost:${WEB_PORT}`;

// The suite runs against a production build and its own database, which is emptied first.
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 3,
  reporter: [['list']],
  metadata: { apiUrl },
  use: { baseURL: webUrl, trace: 'retain-on-failure' },
  // Uses the installed Chrome, so there is no browser to download.
  projects: [{ name: 'chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' } }],
  webServer: [
    {
      command: 'node scripts/start-e2e.js',
      cwd: '../backend',
      url: `${apiUrl}/health`,
      env: { PORT: String(API_PORT), JWT_SECRET: 'e2e-only-secret', LOG_LEVEL: 'silent' },
    },
    {
      command: `npm run build && npm run start -- -p ${WEB_PORT}`,
      url: webUrl,
      timeout: 180_000,
      env: {
        API_BASE_URL: apiUrl,
        NEXTAUTH_URL: webUrl,
        NEXTAUTH_SECRET: 'e2e-only-secret',
        LOG_LEVEL: 'silent',
      },
    },
  ],
});
