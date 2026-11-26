// Tests that need a logged-out browser. They start with an empty storage state
// instead of the shared session, so logging out here can't affect other tests.
import { test, expect } from '@playwright/test';
import users from '../../app/users.json';

test.use({ storageState: { cookies: [], origins: [] } });

test('redirects to login when not logged in', async ({ page }) => {
  await page.goto('/inventory');

  await expect(page).toHaveURL(/\/login/);
});

test('shows an error for a wrong password', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill(users.standard.username);
  await page.getByLabel('Password').fill('wrong-password');
  await page.getByRole('button', { name: 'Log in' }).click();

  await expect(page.getByRole('alert')).toHaveText(
    'Invalid username or password',
  );
});

test('logs out and cannot reach products afterwards', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill(users.standard.username);
  await page.getByLabel('Password').fill(users.standard.password);
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();

  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page).toHaveURL(/\/login/);

  await page.goto('/inventory');
  await expect(page).toHaveURL(/\/login/);
});
