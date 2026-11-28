import { defineConfig, devices } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/** The local practice shop (app/server.js), started by `webServer` below. */
const SHOP_URL = 'http://localhost:3100';

/**
 * Playwright's Firefox fails to find its profile folder on this macOS version
 * ("Could not find profile folder"); a stand-in home (CFFIXED_USER_HOME) fixes it.
 * The config loads in every worker, so use one fixed folder, not a new one each time.
 */
const firefoxHome = join(tmpdir(), 'pw-firefox-home');
const firefoxLaunchOptions =
  process.platform === 'darwin'
    ? (mkdirSync(firefoxHome, { recursive: true }),
      { env: { ...process.env, CFFIXED_USER_HOME: firefoxHome } })
    : {};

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
    // One project per browser. API tests don't use a browser, so they run
    // only on Chromium.
    ...(
      [
        ['chromium', 'Desktop Chrome'],
        ['firefox', 'Desktop Firefox'],
        ['webkit', 'Desktop Safari'],
      ] as const
    ).map(([name, device]) => ({
      name: `shop-${name}`,
      testMatch: /shop\/.*\.spec\.ts/,
      testIgnore: name === 'chromium' ? undefined : /api\.spec\.ts/,
      dependencies: ['shop-setup'],
      use: {
        ...devices[device],
        baseURL: SHOP_URL,
        storageState: 'playwright/.auth/user.json',
        launchOptions: name === 'firefox' ? firefoxLaunchOptions : {},
      },
    })),
  ],

  webServer: {
    command: 'node app/server.js',
    url: `${SHOP_URL}/login`,
    reuseExistingServer: !process.env.CI,
  },
});
