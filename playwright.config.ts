import { defineConfig, devices } from '@playwright/test';

/** The local practice shop (app/server.js), started by `webServer` below. */
const SHOP_URL = 'http://localhost:3100';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  // Terminal output plus an HTML report that never blocks the terminal.
  // On CI, the `github` reporter also annotates failures in the run summary.
  reporter: process.env.CI
    ? [['github'], ['list'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    trace: 'on-first-retry',
  },

  projects: [
    // TodoMVC demo app (public site).
    {
      name: 'todo',
      testMatch: /todo\/.*\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://demo.playwright.dev',
      },
    },

    // Logs in once and saves the session for the shop project.
    {
      name: 'shop-setup',
      testMatch: /shop\/.*\.setup\.ts/,
      use: { baseURL: SHOP_URL },
    },

    // Practice shop: UI, API and network-mocking tests, starting logged in.
    {
      name: 'shop',
      testMatch: /shop\/.*\.spec\.ts/,
      dependencies: ['shop-setup'],
      use: {
        ...devices['Desktop Chrome'],
        baseURL: SHOP_URL,
        storageState: 'playwright/.auth/user.json',
      },
    },
  ],

  webServer: {
    command: 'node app/server.js',
    url: `${SHOP_URL}/login`,
    reuseExistingServer: !process.env.CI,
  },
});
