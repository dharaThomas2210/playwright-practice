// A tiny practice shop for Lessons 3-4 — runs on YOUR machine only (http://localhost:3100).
// No dependencies: just Node's built-in http module.
// Test login details live in app/users.json (practice values, not real secrets).
const http = require('node:http');
const crypto = require('node:crypto');
const users = require('./users.json');

const PORT = Number(process.env.PORT) || 3100;
const sessions = new Set(); // logged-in session ids (in memory)

// Lesson 4: product data now comes from a JSON API.
const PRODUCTS = [
  { id: 1, name: 'Backpack', price: 29.99 },
  { id: 2, name: 'Bike Light', price: 9.99 },
  { id: 3, name: 'Bolt T-Shirt', price: 15.99 },
  { id: 4, name: 'Fleece Jacket', price: 49.99 },
];

function page(title, body) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title>
<style>body{font-family:system-ui;max-width:640px;margin:40px auto;padding:0 16px}
li{display:flex;gap:12px;align-items:center;padding:8px 0;border-bottom:1px solid #ddd}
li span:first-child{flex:1}[role=alert]{color:#b00020}</style></head><body>${body}</body></html>`;
}

function loginPage(error = '') {
  return page(
    'Login',
    `
<h1>Practice Shop</h1>
<form method="post" action="/login">
  <p><label>Username <input name="username" autocomplete="off"></label></p>
  <p><label>Password <input name="password" type="password"></label></p>
  ${error ? `<p role="alert">${error}</p>` : ''}
  <button type="submit">Log in</button>
</form>`,
  );
}

// The page HTML has no products in it. The browser fetches them from /api/products,
// which is exactly the kind of request page.route() can intercept and fake.
function inventoryPage() {
  return page(
    'Products',
    `
<h1>Products</h1>
<p>Cart: <span data-testid="cart-count">0</span></p>
<p data-testid="status">Loading products…</p>
<ul data-testid="product-list" style="list-style:none;padding:0"></ul>
<form method="post" action="/logout"><button type="submit">Log out</button></form>
<script>
  const key = 'cart'; // the cart lives in localStorage, so storageState saves it too
  const read = () => JSON.parse(localStorage.getItem(key) || '[]');
  const status = document.querySelector('[data-testid=status]');
  const list = document.querySelector('[data-testid=product-list]');

  function render() {
    const cart = read();
    document.querySelector('[data-testid=cart-count]').textContent = cart.length;
    list.querySelectorAll('button[data-name]').forEach((b) => {
      b.textContent = cart.includes(b.dataset.name) ? 'Remove' : 'Add to cart';
    });
  }

  fetch('/api/products')
    .then((r) => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then((products) => {
      if (products.length === 0) {
        status.textContent = 'No products available';
        return;
      }
      status.remove();
      for (const p of products) {
        const li = document.createElement('li');
        li.dataset.testid = 'product';
        li.innerHTML = '<span></span><span data-testid="price"></span><button type="button"></button>';
        li.children[0].textContent = p.name;
        li.children[1].textContent = '$' + p.price.toFixed(2);
        const b = li.children[2];
        b.dataset.name = p.name;
        b.addEventListener('click', () => {
          const cart = read();
          const i = cart.indexOf(p.name);
          i === -1 ? cart.push(p.name) : cart.splice(i, 1);
          localStorage.setItem(key, JSON.stringify(cart));
          render();
        });
        list.appendChild(li);
      }
      render();
    })
    .catch(() => {
      status.setAttribute('role', 'alert');
      status.textContent = 'Could not load products';
    });
</script>`,
  );
}

function sessionId(req) {
  const m = /(?:^|;\s*)session=([^;]+)/.exec(req.headers.cookie || '');
  return m && sessions.has(m[1]) ? m[1] : null;
}

function send(res, status, html, headers = {}) {
  res.writeHead(status, {
    'Content-Type': 'text/html; charset=utf-8',
    ...headers,
  });
  res.end(html);
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => resolve(body));
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  // ---------- Lesson 4: JSON API (all endpoints need a logged-in session) ----------
  if (url.pathname.startsWith('/api/')) {
    if (!sessionId(req)) return sendJson(res, 401, { error: 'Not logged in' });

    // GET /api/products -> list of products
    if (req.method === 'GET' && url.pathname === '/api/products') {
      return sendJson(res, 200, PRODUCTS);
    }

    // POST /api/orders  body: { "productIds": [1, 2] }  -> 201 { orderId, items, total }
    if (req.method === 'POST' && url.pathname === '/api/orders') {
      let data;
      try {
        data = JSON.parse(await readBody(req));
      } catch {
        return sendJson(res, 400, { error: 'Body must be JSON' });
      }
      const ids = data && data.productIds;
      if (!Array.isArray(ids) || ids.length === 0) {
        return sendJson(res, 400, {
          error: 'productIds must be a non-empty array',
        });
      }
      const items = ids.map((id) => PRODUCTS.find((p) => p.id === id));
      if (items.includes(undefined)) {
        return sendJson(res, 400, { error: 'Unknown product id' });
      }
      const total =
        Math.round(items.reduce((sum, p) => sum + p.price, 0) * 100) / 100;
      return sendJson(res, 201, {
        orderId: crypto.randomUUID(),
        items: items.map((p) => p.name),
        total,
      });
    }
    return sendJson(res, 404, { error: 'Not found' });
  }

  // ---------- Pages ----------
  if (req.method === 'GET' && url.pathname === '/') {
    return send(res, 302, '', {
      Location: sessionId(req) ? '/inventory' : '/login',
    });
  }
  if (req.method === 'GET' && url.pathname === '/login') {
    return send(res, 200, loginPage());
  }
  if (req.method === 'POST' && url.pathname === '/login') {
    const form = new URLSearchParams(await readBody(req));
    const ok = Object.values(users).some(
      (u) =>
        u.username === form.get('username') &&
        u.password === form.get('password'),
    );
    if (!ok) return send(res, 401, loginPage('Invalid username or password'));
    const id = crypto.randomBytes(16).toString('hex');
    sessions.add(id);
    return send(res, 302, '', {
      Location: '/inventory',
      'Set-Cookie': `session=${id}; HttpOnly; Path=/; SameSite=Lax`,
    });
  }
  if (req.method === 'GET' && url.pathname === '/inventory') {
    if (!sessionId(req)) return send(res, 302, '', { Location: '/login' });
    return send(res, 200, inventoryPage());
  }
  if (req.method === 'POST' && url.pathname === '/logout') {
    // Logging out DESTROYS the session on the server (see Exercise 3).
    const id = sessionId(req);
    if (id) sessions.delete(id);
    return send(res, 302, '', {
      Location: '/login',
      'Set-Cookie': 'session=; Path=/; Max-Age=0',
    });
  }
  send(res, 404, page('Not found', '<h1>Not found</h1>'));
});

server.listen(PORT, () =>
  console.log(`Practice shop on http://localhost:${PORT}`),
);
