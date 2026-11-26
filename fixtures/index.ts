// Lesson 2, part 2: a CUSTOM FIXTURE.
// Playwright already gives you `page`. Here we add our own: `todoPage`.
// Any test that asks for { todoPage } gets a TodoPage that is already open.
// (Cypress comparison: this replaces custom commands + beforeEach setup.)
import { test as base } from '@playwright/test';
import { TodoPage } from '../pages/TodoPage';

type MyFixtures = {
  todoPage: TodoPage;
};

export const test = base.extend<MyFixtures>({
  todoPage: async ({ page }, use) => {
    // 1. SETUP: runs before the test
    const todoPage = new TodoPage(page);
    await todoPage.goto();

    // 2. Hand it to the test. The test body runs "inside" this call.
    await use(todoPage);

    // 3. TEARDOWN: code here would run after the test (nothing needed today).
  },
});

// Re-export expect so tests import everything from one place.
export { expect } from '@playwright/test';
