import { type Page, type Locator } from '@playwright/test';

export class InventoryPage {
  readonly heading: Locator;
  readonly products: Locator;
  readonly cartCount: Locator;
  readonly logoutButton: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Products' });
    this.products = page.getByTestId('product');
    this.cartCount = page.getByTestId('cart-count');
    this.logoutButton = page.getByRole('button', { name: 'Log out' });
  }

  async goto() {
    await this.page.goto('/inventory');
  }

  product(name: string): Locator {
    return this.products.filter({ hasText: name });
  }

  async addToCart(name: string) {
    await this.product(name)
      .getByRole('button', { name: 'Add to cart' })
      .click();
  }

  async logout() {
    await this.logoutButton.click();
  }
}
