import { test, expect } from '../../fixtures';

// Fonts render slightly differently in each engine, so baselines are kept for Chromium only.
test.skip(
  ({ browserName }) => browserName !== 'chromium',
  'screenshot baselines are kept for Chromium only',
);

// Fixed data, so screenshots never depend on what the real API returns.
const PRODUCTS = [
  { id: 1, name: 'Backpack', price: 29.99 },
  { id: 2, name: 'Bike Light', price: 9.99 },
];
const PRODUCTS_API = '**/api/products';
test.beforeEach(async ({ page }) => {
  await page.route(PRODUCTS_API, (route) => route.fulfill({ json: PRODUCTS }));
});

test('products page looks right', async ({ inventoryPage }) => {
  await expect(inventoryPage.products).toHaveCount(2);
  await expect(inventoryPage.page).toHaveScreenshot('products.png');
});

test('one product row looks right', async ({ inventoryPage }) => {
  await expect(inventoryPage.product('Backpack')).toHaveScreenshot(
    'backpack-row.png',
  );
});

test('layout is unchanged even when prices change', async ({
  inventoryPage,
}) => {
  await expect(inventoryPage.products).toHaveCount(2);
  await expect(inventoryPage.page).toHaveScreenshot('products-masked.png', {
    mask: [inventoryPage.page.getByTestId('price')],
  });
});
