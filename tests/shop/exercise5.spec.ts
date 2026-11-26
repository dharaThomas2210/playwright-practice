// Exercise 5 — DEBUG THIS WITH THE TRACE VIEWER. Don't fix it by reading the code first!
//
// This test is supposed to add the first and the LAST product to the cart.
// It fails. Your job: find out why using only the trace, then fix it.
//
// 1. Run it with tracing on:
//      npx playwright test exercise5 --project=shop --trace on --reporter=list
// 2. Open the trace. Playwright prints the exact command under the error, like:
//      npx playwright show-trace test-results/<folder-name>/trace.zip
//    (Or: npx playwright show-report, click the failed test, then the trace.)
// 3. In the trace, click each step on the left and look at:
//      - the DOM snapshot in the middle (Before / Action / After tabs)
//      - "Locator" / "Call" details for the failing step
//      - the Network tab (did /api/products come back? with how many items?)
// 4. Write down what you found, fix the test, and re-run without --trace.
import { test, expect } from '@playwright/test';

test('adds the first and last product to the cart', async ({ page }) => {
  await page.goto('/inventory');
  const products = page.getByTestId('product');

  await products.nth(0).getByRole('button', { name: 'Add to cart' }).click();
  await products.nth(4).getByRole('button', { name: 'Add to cart' }).click();

  await expect(page.getByTestId('cart-count')).toHaveText('2');
});
