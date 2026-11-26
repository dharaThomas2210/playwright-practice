// Exercise 4 — API tests + network mocking.
// Run:  npx playwright test exercise4 --project=shop --reporter=list
// Look at api.spec.ts and mocking.spec.ts for the patterns.
import { test, expect } from '@playwright/test';

test('A: order two products and check the total', async ({ request }) => {
  const response = await request.post('/api/orders', {
    data: { productIds: [2, 3] },
  });
  expect(response.status()).toBe(201);
  const body = await response.json();
  expect(body.total).toBe(25.98);
  expect(body.items).toEqual(['Bike Light', 'Bolt T-Shirt']);
});

test('B: an empty order is rejected', async ({ request }) => {
  const response = await request.post('/api/orders', {
    data: { productIds: [] },
  });
  expect(response.status()).toBe(400);
  const body = await response.json();
  expect(body).toEqual({ error: 'productIds must be a non-empty array' });
});

test('C: empty product list shows a message', async ({ page }) => {
  await page.route('**api/products', (route) => route.fulfill({ json: [] }));

  await page.goto('/inventory');
  await expect(page.getByTestId('status')).toHaveText('No products available');
  await expect(page.getByTestId('product')).toHaveCount(0);
});

test('D: network failure shows an error', async ({ page }) => {
  await page.route('**api/products', (route) => route.abort());
  await page.goto('/inventory');
  await expect(page.getByTestId('status')).toHaveText(
    'Could not load products',
  );
  await expect(page.getByTestId('product')).toHaveCount(0);
});
