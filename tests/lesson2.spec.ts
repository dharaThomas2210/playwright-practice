// Lesson 2: same kind of tests as before, now using the fixture + page object.
// Note the import: from OUR fixtures file, not from '@playwright/test'.
import { test, expect } from '../fixtures';

// No beforeEach needed: asking for { todoPage } already opened the page.
test('adds three todos', async ({ todoPage }) => {
  await todoPage.addTodos('Buy milk', 'Walk the dog', 'Pay bills');

  await expect(todoPage.titles).toHaveText([
    'Buy milk',
    'Walk the dog',
    'Pay bills',
  ]);
  await expect(todoPage.counter).toHaveText('3 items left');
});

test('Active filter hides completed todos', async ({ todoPage }) => {
  await todoPage.addTodos('write love letter', 'mail love letter');
  await todoPage.complete('write love letter');
  await todoPage.filter('Active');

  await expect(todoPage.titles).toHaveText(['mail love letter']);
});
