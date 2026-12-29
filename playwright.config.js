import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  workers: 1,
  retries: 1,
  use: {
    baseURL: process.env.TARGET || 'http://127.0.0.1:4186',
    launchOptions: process.env.USE_CHROME ? { channel: 'chrome' } : {},
  },
  webServer: process.env.TARGET
    ? undefined
    : {
        command: 'npm run preview -- --host 127.0.0.1 --port 4186 --strictPort',
        url: 'http://127.0.0.1:4186',
      },
});
