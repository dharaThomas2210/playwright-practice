// Lesson 4, part 1: API TESTING with the `request` fixture.
// No browser page here: we call the HTTP API directly (Cypress: cy.request()).
// `request` uses the project's baseURL AND its storageState, so it is already logged in.
import { test, expect } from '@playwright/test';

test('GET /api/products returns the product list', async ({ request }) => {
  const response = await request.get('/api/products');

  // Check the status first: if it fails, the error message shows the status and body.
  expect(response.status()).toBe(200);

  const products = await response.json();
  expect(products).toHaveLength(4);
  // toMatchObject checks only the fields you list, ignoring any extra ones.
  expect(products[0]).toMatchObject({ id: 1, name: 'Backpack', price: 29.99 });
});

test('POST /api/orders creates an order', async ({ request }) => {
  // `data` is sent as JSON, with the Content-Type header set for you.
  const response = await request.post('/api/orders', {
    data: { productIds: [1] },
  });

  expect(response.status()).toBe(201);
  const order = await response.json();
  expect(order.items).toEqual(['Backpack']);
  expect(order.total).toBe(29.99);
  // expect.any(String) = "some string, I don't care which" (the id is random).
  expect(order.orderId).toEqual(expect.any(String));
});

test('POST /api/orders rejects an unknown product', async ({ request }) => {
  const response = await request.post('/api/orders', {
    data: { productIds: [999] },
  });

  expect(response.status()).toBe(400);
  expect(await response.json()).toEqual({ error: 'Unknown product id' });
});

// Logged-out API calls: same trick as login.spec.ts, scoped to this describe block.
test.describe('without a session', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('GET /api/products returns 401', async ({ request }) => {
    const response = await request.get('/api/products');
    expect(response.status()).toBe(401);
  });
});
