// Network mocking: intercept the page's GET /api/products call and control the response.
// Routes are registered before page.goto() so they catch the first request.
import { test, expect } from '@playwright/test';

const PRODUCTS_API = '**/api/products';

test('renders products returned by the API', async ({ page }) => {
  await page.route(PRODUCTS_API, (route) =>
    route.fulfill({ json: [{ id: 99, name: 'Test Hoodie', price: 1.5 }] }),
  );
  await page.goto('/inventory');

  await expect(page.getByTestId('product')).toHaveCount(1);
  await expect(page.getByTestId('product')).toContainText(['Test Hoodie']);
  await expect(page.getByTestId('price')).toHaveText(['$1.50']);
});

test('shows a message when there are no products', async ({ page }) => {
  await page.route(PRODUCTS_API, (route) => route.fulfill({ json: [] }));
  await page.goto('/inventory');

  await expect(page.getByTestId('status')).toHaveText('No products available');
  await expect(page.getByTestId('product')).toHaveCount(0);
});

test('shows an error when the API returns 500', async ({ page }) => {
  await page.route(PRODUCTS_API, (route) =>
    route.fulfill({ status: 500, json: { error: 'boom' } }),
  );
  await page.goto('/inventory');

  await expect(page.getByRole('alert')).toHaveText('Could not load products');
});

test('shows an error when the network fails', async ({ page }) => {
  await page.route(PRODUCTS_API, (route) => route.abort());
  await page.goto('/inventory');

  await expect(page.getByRole('alert')).toHaveText('Could not load products');
  await expect(page.getByTestId('product')).toHaveCount(0);
});

test('modifies one field of the real response', async ({ page }) => {
  await page.route(PRODUCTS_API, async (route) => {
    const response = await route.fetch();
    const products = await response.json();
    products[0].price = 0;
    await route.fulfill({ response, json: products });
  });
  await page.goto('/inventory');

  await expect(page.getByTestId('product')).toHaveCount(4);
  await expect(page.getByTestId('price').first()).toHaveText('$0.00');
});

test('waits for the real API call', async ({ page }) => {
  const responsePromise = page.waitForResponse(PRODUCTS_API);
  await page.goto('/inventory');
  const response = await responsePromise;

  expect(response.status()).toBe(200);
  await expect(page.getByTestId('product')).toHaveCount(4);
});
