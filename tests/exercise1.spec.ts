// Exercise 1 — your turn. Replace each TODO, then run:
//   npx playwright test exercise1 --ui
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/todomvc');
});

test('adds three todos and shows "3 items left"', async ({ page }) => {
  // TODO 1: add "Buy milk", "Walk the dog", "Pay bills" (hint: a for...of loop with await inside)

  // TODO 2: assert all three titles appear, in order (hint: toHaveText with an array)

  // TODO 3: assert the counter says "3 items left" (hint: page.getByTestId('todo-count'))
});

test('"Active" filter hides completed todos', async ({ page }) => {
  // TODO 4: add two todos, complete the first one

  // TODO 5: click the "Active" link (hint: page.getByRole('link', { name: 'Active' }))

  // TODO 6: assert only the second todo is visible (hint: toHaveCount / toHaveText)
});
