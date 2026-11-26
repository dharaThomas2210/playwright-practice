// Exercise 3 — write a LOGOUT test.
// Run:  npx playwright test exercise3 --ui
// Then run the whole shop suite on one worker:  npx playwright test --project=shop --workers=1
//
// THE TRAP: in app/server.js, logging out DESTROYS the session on the server.
// Every shop test shares ONE saved session (playwright/.auth/user.json).
// If this test logs out with that shared session, the other tests break.
import { test, expect } from '@playwright/test';
import users from '../../app/users.json';

// TODO A: make this file start LOGGED OUT, so logging out here can't hurt anyone else.
// (Hint: look at the top of login.spec.ts.)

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
  // TODO D: click the "Log out" button, then assert the URL is /login
  // TODO E: go to /inventory again and assert you were sent back to /login
});
