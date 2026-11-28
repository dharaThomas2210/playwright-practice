// EXERCISE 7: accessibility scans with axe-core.
// Replace each TODO, then delete the EXERCISE/TODO comments.
//
// AxeBuilder injects axe-core into the page, runs its rules against the DOM
// as it is *right now*, and returns a results object. The part you assert on is
// `results.violations`: an array of { id, impact, help, helpUrl, nodes[] }.
import AxeBuilder from '@axe-core/playwright';
import type { Page, TestInfo } from '@playwright/test';
import { test, expect } from '../../fixtures';
import users from '../../app/users.json';

/** Rule tags for WCAG 2.1 levels A and AA, the usual legal/508 target. */
const WCAG_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// axe checks the DOM, which is the same in every browser, so one browser is enough.
test.skip(
  ({ browserName }) => browserName !== 'chromium',
  'axe scans the DOM, so running it in one browser is enough',
);

/**
 * Runs axe on the page, attaches the violations to the HTML report
 * (open with `npm run report`), and prints a one-line summary per rule.
 */
async function scan(
  page: Page,
  testInfo: TestInfo,
  tags?: string[],
  include?: string,
) {
  const builder = new AxeBuilder({ page });
  if (tags) builder.withTags(tags);
  if (include) builder.include(include);
  const results = await builder.analyze();
  await testInfo.attach('axe-results', {
    body: JSON.stringify(results.violations, null, 2),
    contentType: 'application/json',
  });
  console.log(
    `[${testInfo.title}]`,
    results.violations.map((v) => `${v.id} (${v.impact}): ${v.help}`),
  );
  return results;
}

test.describe('logged out', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('login page has no WCAG A/AA violations', async ({
    loginPage,
  }, testInfo) => {
    const results = await scan(loginPage.page, testInfo, WCAG_AA);
    expect(results.violations).toEqual([]);
  });

  test('login error message has no WCAG A/AA violations', async ({
    loginPage,
  }, testInfo) => {
    await loginPage.login(users.standard.username, 'wrong-password');
    await expect(loginPage.errorMessage).toBeVisible();
    const results = await scan(loginPage.page, testInfo, WCAG_AA, 'form');
    expect(results.violations).toEqual([]);
  });
});

test('products page has no WCAG A/AA violations', async ({
  inventoryPage,
}, testInfo) => {
  await expect(inventoryPage.products).toHaveCount(4);
  const results = await scan(inventoryPage.page, testInfo, WCAG_AA);
  expect(results.violations).toEqual([]);
});

test('products page passes best-practice rules too', async ({
  inventoryPage,
}, testInfo) => {
  await expect(inventoryPage.products).toHaveCount(4);
  const results = await scan(inventoryPage.page, testInfo);
  expect(results.violations).toEqual([]);
});
