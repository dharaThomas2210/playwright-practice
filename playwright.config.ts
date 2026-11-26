import { defineConfig, devices } from '@playwright/test';

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

// Lesson 3: the practice shop in app/server.js runs here.
const SHOP_URL = 'http://localhost:3100';

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    baseURL: 'https://demo.playwright.dev',
    /* Base URL to use in actions like `await page.goto('')`. */
    // baseURL: 'http://localhost:3000',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },

  /* Configure projects for major browsers */
  projects: [
    // Lessons 1-2: TodoMVC tests (everything except the shop folder).
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      testIgnore: ['**/shop/**'],
    },

    // Lesson 3, step 1: a SETUP project. It only runs files ending in .setup.ts.
    // It logs in once and saves the session to playwright/.auth/user.json.
    {
      name: 'shop-setup',
      testMatch: /shop\/.*\.setup\.ts/,
      use: { baseURL: SHOP_URL },
    },

    // Lesson 3, step 2: the shop tests. `dependencies` makes shop-setup run first,
    // and `storageState` starts every test already logged in (like cy.session()).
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

    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },

    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Lesson 3: Playwright starts the practice shop before the tests and stops it after. */
  webServer: {
    command: 'node app/server.js',
    url: `${SHOP_URL}/login`,
    reuseExistingServer: !process.env.CI,
  },
});
