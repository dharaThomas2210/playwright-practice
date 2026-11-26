// API tests: call the HTTP API directly, without a browser page.
// The `request` fixture uses the project's baseURL and saved session.
import { test, expect } from '@playwright/test';

test.describe('GET /api/products', () => {
  test('returns the product list', async ({ request }) => {
    const response = await request.get('/api/products');

    expect(response.status()).toBe(200);
    const products = await response.json();
    expect(products).toHaveLength(4);
    expect(products[0]).toMatchObject({
      id: 1,
      name: 'Backpack',
      price: 29.99,
    });
  });

  test.describe('without a session', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('returns 401', async ({ request }) => {
      const response = await request.get('/api/products');

      expect(response.status()).toBe(401);
    });
  });
});

test.describe('POST /api/orders', () => {
  test('creates an order for one product', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: { productIds: [1] },
    });

    expect(response.status()).toBe(201);
    const order = await response.json();
    expect(order).toMatchObject({ items: ['Backpack'], total: 29.99 });
    expect(order.orderId).toEqual(expect.any(String));
  });

  test('totals an order for several products', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: { productIds: [2, 3] },
    });

    expect(response.status()).toBe(201);
    expect(await response.json()).toMatchObject({
      items: ['Bike Light', 'Bolt T-Shirt'],
      total: 25.98,
    });
  });

  test('rejects an empty order', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: { productIds: [] },
    });

    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({
      error: 'productIds must be a non-empty array',
    });
  });

  test('rejects an unknown product', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: { productIds: [999] },
    });

    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ error: 'Unknown product id' });
  });
});
