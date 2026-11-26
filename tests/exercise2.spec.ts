// Exercise 2 — implement the 3 methods at the bottom of pages/TodoPage.ts,
// then make these tests pass:   npx playwright test exercise2 --ui
// You should NOT need to change this file, except TODO D.
import { test, expect } from '../fixtures';

test('deletes a todo', async ({ todoPage }) => {
  await todoPage.addTodos('Buy milk', 'Walk the dog', 'Pay bills');
  await todoPage.deleteTodo('Walk the dog');

  await expect(todoPage.titles).toHaveText(['Buy milk', 'Pay bills']);
});

test('clears completed todos', async ({ todoPage }) => {
  await todoPage.addTodos('Buy milk', 'Walk the dog');
  await todoPage.complete('Buy milk');
  await todoPage.clearCompleted();

  await expect(todoPage.titles).toHaveText(['Walk the dog']);
});

test('edits a todo', async ({ todoPage }) => {
  await todoPage.addTodo('Buy milk');
  await todoPage.editTodo('Buy milk', 'Buy oat milk');

  await expect(todoPage.titles).toHaveText(['Buy oat milk']);
});

test('counter updates after completing', async ({ todoPage }) => {
  // TODO D: write this one yourself, using only todoPage methods.
  // Add 3 todos, complete 1, and assert the counter says "2 items left".const
  await todoPage.addTodos('Buy milk', 'Walk the dog', 'Pay bills');
  await todoPage.complete('Buy milk');
  await expect(todoPage.counter).toHaveText('2 items left');
});
