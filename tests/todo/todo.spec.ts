import { test, expect } from '../../fixtures';

test.describe('adding todos', () => {
  test('adds todos in order and updates the counter', async ({ todoPage }) => {
    await todoPage.addTodos('Buy milk', 'Walk the dog', 'Pay bills');

    await expect(todoPage.titles).toHaveText([
      'Buy milk',
      'Walk the dog',
      'Pay bills',
    ]);
    await expect(todoPage.counter).toHaveText('3 items left');
  });

  test('uses the singular for one item', async ({ todoPage }) => {
    await todoPage.addTodo('Buy milk');

    await expect(todoPage.counter).toHaveText('1 item left');
  });
});

test.describe('completing todos', () => {
  test('marks a todo as completed and decrements the counter', async ({
    todoPage,
  }) => {
    await todoPage.addTodos('Buy milk', 'Walk the dog', 'Pay bills');
    await todoPage.complete('Buy milk');

    await expect(todoPage.item('Buy milk')).toHaveClass(/completed/);
    await expect(todoPage.counter).toHaveText('2 items left');
  });

  test('Active filter hides completed todos', async ({ todoPage }) => {
    await todoPage.addTodos('Write letter', 'Mail letter');
    await todoPage.complete('Write letter');
    await todoPage.filter('Active');

    await expect(todoPage.titles).toHaveText(['Mail letter']);
  });

  test('Completed filter shows only completed todos', async ({ todoPage }) => {
    await todoPage.addTodos('Write letter', 'Mail letter');
    await todoPage.complete('Write letter');
    await todoPage.filter('Completed');

    await expect(todoPage.titles).toHaveText(['Write letter']);
  });

  test('Clear completed removes completed todos', async ({ todoPage }) => {
    await todoPage.addTodos('Buy milk', 'Walk the dog');
    await todoPage.complete('Buy milk');
    await todoPage.clearCompleted();

    await expect(todoPage.titles).toHaveText(['Walk the dog']);
  });
});

test.describe('editing and deleting', () => {
  test('edits a todo', async ({ todoPage }) => {
    await todoPage.addTodo('Buy milk');
    await todoPage.editTodo('Buy milk', 'Buy oat milk');

    await expect(todoPage.titles).toHaveText(['Buy oat milk']);
  });

  test('deletes a todo', async ({ todoPage }) => {
    await todoPage.addTodos('Buy milk', 'Walk the dog', 'Pay bills');
    await todoPage.deleteTodo('Walk the dog');

    await expect(todoPage.titles).toHaveText(['Buy milk', 'Pay bills']);
  });
});
