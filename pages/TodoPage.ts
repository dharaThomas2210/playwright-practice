// Lesson 2, part 1: a PAGE OBJECT.
// One class that knows HOW to talk to the todo page.
// Tests then say WHAT they want (todoPage.addTodos(...)) instead of repeating locators.
import { type Page, type Locator } from '@playwright/test';

export class TodoPage {
  // Locators are defined once, here. If the app changes, you fix them in one place.
  readonly newTodoInput: Locator;
  readonly titles: Locator;
  readonly items: Locator;
  readonly counter: Locator;

  constructor(readonly page: Page) {
    this.newTodoInput = page.getByPlaceholder('What needs to be done?');
    this.titles = page.getByTestId('todo-title');
    this.items = page.getByTestId('todo-item');
    this.counter = page.getByTestId('todo-count');
  }

  async goto() {
    await this.page.goto('/todomvc');
  }

  async addTodo(text: string) {
    await this.newTodoInput.fill(text);
    await this.newTodoInput.press('Enter');
  }

  // `...texts` lets you call addTodos('a', 'b', 'c') with any number of arguments.
  async addTodos(...texts: string[]) {
    for (const text of texts) {
      await this.addTodo(text);
    }
  }

  // Returns a locator for one item, found by its text (not by position).
  item(text: string): Locator {
    return this.items.filter({ hasText: text });
  }

  async complete(text: string) {
    await this.item(text).getByRole('checkbox').check();
  }

  async filter(name: 'All' | 'Active' | 'Completed') {
    await this.page.getByRole('link', { name }).click();
  }

  // ---------- Exercise 2 ----------

  async deleteTodo(text: string) {
    const item = this.item(text);
    // The Delete (×) button only appears while hovering over the item.
    await item.hover();
    await item.getByRole('button', { name: 'Delete' }).click();
  }

  async clearCompleted() {
    await this.page.getByRole('button', { name: 'Clear completed' }).click();
  }

  async editTodo(oldText: string, newText: string) {
    const item = this.item(oldText);
    await item.dblclick();
    // Search INSIDE this item, so we don't match another todo's textbox.
    const editBox = item.getByRole('textbox', { name: 'Edit' });
    await editBox.fill(newText);
    await editBox.press('Enter');
  }
}
