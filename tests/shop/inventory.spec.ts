// Lesson 3: these tests start ALREADY LOGGED IN, because the 'shop' project
// loads playwright/.auth/user.json into every new browser context.
import { test, expect } from '@playwright/test';

test('opens products without logging in again', async ({ page }) => {
  await page.goto('/inventory');

  await expect(page).toHaveURL(/\/inventory/); // not bounced back to /login
  await expect(page.getByTestId('product')).toHaveCount(4);
});

test('adds an item to the cart', async ({ page }) => {
  await page.goto('/inventory');
  const backpack = page.getByTestId('product').filter({ hasText: 'Backpack' });

  await backpack.getByRole('button', { name: 'Add to cart' }).click();

  await expect(page.getByTestId('cart-count')).toHaveText('1');
  await expect(backpack.getByRole('button')).toHaveText('Remove');
});

test('each test gets a fresh copy of the saved state', async ({ page }) => {
  // Another test adds a Backpack, but this cart is always empty:
  // every test gets its own browser context, loaded from the same saved file.
  await page.goto('/inventory');
  await expect(page.getByTestId('cart-count')).toHaveText('0');
});
