// Tests that need a logged-out browser. They start with an empty storage state
// instead of the shared session, so logging out here can't affect other tests.
import { test, expect } from '../../fixtures';
import { InventoryPage } from '../../pages/InventoryPage';
import users from '../../app/users.json';

test.use({ storageState: { cookies: [], origins: [] } });

test('redirects to login when not logged in', async ({ page }) => {
  await new InventoryPage(page).goto();

  await expect(page).toHaveURL(/\/login/);
});

test('shows an error for a wrong password', async ({ loginPage }) => {
  await loginPage.login(users.standard.username, 'wrong-password');

  await expect(loginPage.errorMessage).toHaveText(
    'Invalid username or password',
  );
});

test('logs out and cannot reach products afterwards', async ({
  loginPage,
  page,
}) => {
  // The loginPage fixture has already opened /login.
  await loginPage.login(users.standard.username, users.standard.password);

  // Build InventoryPage by hand, after logging in. Requesting the inventoryPage
  // fixture here would open /inventory before this test body runs, while still
  // logged out, so it would be redirected to /login.
  const inventoryPage = new InventoryPage(page);
  await expect(inventoryPage.heading).toBeVisible();

  await inventoryPage.logout();
  await expect(page).toHaveURL(/\/login/);

  await inventoryPage.goto();
  await expect(page).toHaveURL(/\/login/);
});
