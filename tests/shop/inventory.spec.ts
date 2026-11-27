// These tests start logged in, via the session saved by auth.setup.ts.
// The inventoryPage fixture opens /inventory before each test.
import { test, expect } from '../../fixtures';

test('shows products without logging in again', async ({ inventoryPage }) => {
  await expect(inventoryPage.page).toHaveURL(/\/inventory/);
  await expect(inventoryPage.products).toHaveCount(4);
});

test('adds an item to the cart', async ({ inventoryPage }) => {
  await inventoryPage.addToCart('Backpack');

  await expect(inventoryPage.cartCount).toHaveText('1');
  await expect(
    inventoryPage.product('Backpack').getByRole('button'),
  ).toHaveText('Remove');
});

test('adds the first and last product to the cart', async ({
  inventoryPage,
}) => {
  const { products } = inventoryPage;

  await products.first().getByRole('button', { name: 'Add to cart' }).click();
  await products.last().getByRole('button', { name: 'Add to cart' }).click();

  await expect(inventoryPage.cartCount).toHaveText('2');
});

test('starts every test with an empty cart', async ({ inventoryPage }) => {
  // Other tests add items, but each test gets its own browser context,
  // loaded from the same saved session, so nothing carries over.
  await expect(inventoryPage.cartCount).toHaveText('0');
});
