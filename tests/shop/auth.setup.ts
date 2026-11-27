// Runs once before the shop tests: logs in through the UI and saves the session
// (cookies + localStorage), which the `shop` project loads into every test.
import { test as setup, expect } from '../../fixtures';
import { InventoryPage } from '../../pages/InventoryPage';
import users from '../../app/users.json';

const authFile = 'playwright/.auth/user.json';

setup('log in and save the session', async ({ loginPage, page }) => {
  await loginPage.login(users.standard.username, users.standard.password);

  // Confirm the login worked before saving, so a failed login can't be saved.
  await expect(new InventoryPage(page).heading).toBeVisible();

  await page.context().storageState({ path: authFile });
});
