// Lesson 3: runs ONCE before the shop tests (see the 'shop-setup' project in the config).
// Logs in through the real UI, then saves cookies + localStorage to a file.
import { test as setup, expect } from '@playwright/test';
import users from '../../app/users.json';

const authFile = 'playwright/.auth/user.json';

setup('log in once and save the session', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill(users.standard.username);
  await page.getByLabel('Password').fill(users.standard.password);
  await page.getByRole('button', { name: 'Log in' }).click();

  // Wait until login really worked before saving, or you'd save a logged-out state.
  await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();

  // The key line: write the browser's cookies + localStorage to a JSON file.
  await page.context().storageState({ path: authFile });
});
