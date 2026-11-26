// Lesson 4, part 2: NETWORK MOCKING with page.route() (Cypress: cy.intercept()).
// The products page loads its data from GET /api/products. We step in between
// the browser and the server and decide what the browser gets back.
// RULE: set up page.route() BEFORE page.goto(), or the request is already gone.
import { test, expect } from '@playwright/test';

test('shows whatever products the API returns (fake data)', async ({
  page,
}) => {
  // route.fulfill() answers the request ourselves. The real server is never called.
  await page.route('**/api/products', (route) =>
    route.fulfill({ json: [{ id: 99, name: 'Test Hoodie', price: 1.5 }] }),
  );

  await page.goto('/inventory');

  await expect(page.getByTestId('product')).toHaveCount(1);
  await expect(page.getByTestId('product')).toContainText(['Test Hoodie']);
  await expect(page.getByTestId('price')).toHaveText(['$1.50']);
});

test('shows an error when the API fails', async ({ page }) => {
  // A fake server error: hard to trigger on a real backend, easy here.
  await page.route('**/api/products', (route) =>
    route.fulfill({ status: 500, json: { error: 'boom' } }),
  );

  await page.goto('/inventory');

  await expect(page.getByRole('alert')).toHaveText('Could not load products');
});

test('changes one field of the REAL response', async ({ page }) => {
  // route.fetch() lets the request reach the real server, then we edit the answer.
  await page.route('**/api/products', async (route) => {
    const response = await route.fetch();
    const products = await response.json();
    products[0].price = 0; // a "free Backpack", only in this test
    await route.fulfill({ response, json: products });
  });

  await page.goto('/inventory');

  await expect(page.getByTestId('product')).toHaveCount(4); // real list, still 4
  await expect(page.getByTestId('price').first()).toHaveText('$0.00');
});

test('waits for the real API call and checks it', async ({ page }) => {
  // No mocking: just watch the network. Start waiting BEFORE the action that triggers it.
  const responsePromise = page.waitForResponse('**/api/products');
  await page.goto('/inventory');
  const response = await responsePromise;

  expect(response.status()).toBe(200);
  await expect(page.getByTestId('product')).toHaveCount(4);
});
