// Lesson 3: tests that need to be LOGGED OUT.
// test.use() overrides the project's storageState for this file only: start with nothing.
import { test, expect } from '@playwright/test';

test.use({ storageState: { cookies: [], origins: [] } });

test('redirects to login when not logged in', async ({ page }) => {
  await page.goto('/inventory');
  await expect(page).toHaveURL(/\/login/);
});

test('shows an error for a wrong password', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill('standard_user');
  await page.getByLabel('Password').fill('wrong-password');
  await page.getByRole('button', { name: 'Log in' }).click();

  await expect(page.getByRole('alert')).toHaveText(
    'Invalid username or password',
  );
});
