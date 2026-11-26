// These tests start logged in, via the session saved by auth.setup.ts.
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/inventory');
});

test('shows products without logging in again', async ({ page }) => {
  await expect(page).toHaveURL(/\/inventory/);
  await expect(page.getByTestId('product')).toHaveCount(4);
});

test('adds an item to the cart', async ({ page }) => {
  const backpack = page.getByTestId('product').filter({ hasText: 'Backpack' });

  await backpack.getByRole('button', { name: 'Add to cart' }).click();

  await expect(page.getByTestId('cart-count')).toHaveText('1');
  await expect(backpack.getByRole('button')).toHaveText('Remove');
});

test('adds the first and last product to the cart', async ({ page }) => {
  const products = page.getByTestId('product');

  await products.first().getByRole('button', { name: 'Add to cart' }).click();
  await products.last().getByRole('button', { name: 'Add to cart' }).click();

  await expect(page.getByTestId('cart-count')).toHaveText('2');
});

test('starts every test with an empty cart', async ({ page }) => {
  // Other tests add items, but each test gets its own browser context,
  // loaded from the same saved session, so nothing carries over.
  await expect(page.getByTestId('cart-count')).toHaveText('0');
});
