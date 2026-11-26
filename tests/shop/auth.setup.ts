// Runs once before the shop tests: logs in through the UI and saves the session
// (cookies + localStorage), which the `shop` project loads into every test.
import { test as setup, expect } from '@playwright/test';
import users from '../../app/users.json';

const authFile = 'playwright/.auth/user.json';

setup('log in and save the session', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill(users.standard.username);
  await page.getByLabel('Password').fill(users.standard.password);
  await page.getByRole('button', { name: 'Log in' }).click();

  // Confirm the login worked before saving, so a failed login can't be saved.
  await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();

  await page.context().storageState({ path: authFile });
});
