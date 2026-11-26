import { test as base } from '@playwright/test';
import { TodoPage } from '../pages/TodoPage';

type Fixtures = {
  /** A TodoPage that is already open. */
  todoPage: TodoPage;
};

export const test = base.extend<Fixtures>({
  todoPage: async ({ page }, use) => {
    const todoPage = new TodoPage(page);
    await todoPage.goto();
    await use(todoPage);
  },
});

export { expect } from '@playwright/test';
