import { type Page, type Locator } from '@playwright/test';

/** Page object for the TodoMVC demo app. Tests describe intent; locators live here. */
export class TodoPage {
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

  async addTodos(...texts: string[]) {
    for (const text of texts) {
      await this.addTodo(text);
    }
  }

  /** A single todo, found by its text rather than its position. */
  item(text: string): Locator {
    return this.items.filter({ hasText: text });
  }

  async complete(text: string) {
    await this.item(text).getByRole('checkbox').check();
  }

  async filter(name: 'All' | 'Active' | 'Completed') {
    await this.page.getByRole('link', { name }).click();
  }

  async deleteTodo(text: string) {
    const item = this.item(text);
    // The delete button is only shown on hover.
    await item.hover();
    await item.getByRole('button', { name: 'Delete' }).click();
  }

  async clearCompleted() {
    await this.page.getByRole('button', { name: 'Clear completed' }).click();
  }

  async editTodo(oldText: string, newText: string) {
    const item = this.item(oldText);
    await item.dblclick();
    // Scope to this item so another todo's edit box can't match.
    const editBox = item.getByRole('textbox', { name: 'Edit' });
    await editBox.fill(newText);
    await editBox.press('Enter');
  }
}
