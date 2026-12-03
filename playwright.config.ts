import { defineConfig, devices } from '@playwright/test';

// Uses the system Chromium; set CHROMIUM_PATH to override.
const executablePath = process.env.CHROMIUM_PATH || '/usr/bin/chromium';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4322', trace: 'off' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, launchOptions: { executablePath } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], launchOptions: { executablePath } } },
  ],
  webServer: {
    command: 'npx astro preview --port 4322 --host 127.0.0.1 --ignore-lock',
    url: 'http://127.0.0.1:4322',
    reuseExistingServer: true,
  },
});
