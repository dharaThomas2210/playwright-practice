// Lesson 1: your first Playwright test.
// Cypress habit -> Playwright habit is noted on each line.
import { test, expect } from '@playwright/test';

// test.beforeEach is like Cypress beforeEach.
// `{ page }` is a FIXTURE: Playwright hands each test a fresh, isolated browser tab.
test.beforeEach(async ({ page }) => {
  // Cypress: cy.visit('/todomvc')   |   Playwright: await page.goto(...)
  // The path is joined onto baseURL from playwright.config.ts.
  await page.goto('/todomvc');
});

test('adds a todo item', async ({ page }) => {
  // Cypress: cy.get('.new-todo')
  // Playwright prefers user-facing locators: role, label, placeholder, text.
  const newTodo = page.getByPlaceholder('What needs to be done?');

  // Cypress: .type('Buy milk{enter}')
  await newTodo.fill('Buy milk');
  await newTodo.press('Enter');

  // Cypress: cy.get('[data-testid=todo-title]').should('have.text', 'Buy milk')
  // `expect` on a locator auto-retries until it passes or times out (5s default).
  await expect(page.getByTestId('todo-title')).toHaveText(['Buy milk']);
});

test('completes a todo item', async ({ page }) => {
  const newTodo = page.getByPlaceholder('What needs to be done?');
  await newTodo.fill('Walk the dog');
  await newTodo.press('Enter');

  // Locators can be chained and filtered, like .find() / .contains() in Cypress.
  const item = page
    .getByTestId('todo-item')
    .filter({ hasText: 'Walk the dog' });
  await item.getByRole('checkbox').check();

  await expect(item).toHaveClass(/completed/);
});
