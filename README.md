# Playwright Practice Suite

[![Playwright Tests](https://github.com/dharaThomas2210/playwright-practice/actions/workflows/playwright.yml/badge.svg)](https://github.com/dharaThomas2210/playwright-practice/actions/workflows/playwright.yml)

An end-to-end test suite written in **Playwright + TypeScript**. It covers UI, API, network-mocking, accessibility and visual tests against two targets, runs in GitHub Actions on every push, and publishes an HTML report with traces for failed tests.

I built it while moving from Cypress to Playwright, to practise the patterns I'd use on a production suite.

## What it covers

| Area | Where | Highlights |
|---|---|---|
| UI tests with page objects | `tests/todo/` | `TodoPage` page object, custom `todoPage` fixture, user-facing locators |
| Authentication | `tests/shop/auth.setup.ts`, `login.spec.ts` | Log in once in a setup project, reuse the session with `storageState`; logged-out tests opt out |
| UI tests on an app with a login | `tests/shop/inventory.spec.ts` | `LoginPage` and `InventoryPage` page objects with fixtures; starts logged in; each test gets an isolated browser context |
| API testing | `tests/shop/api.spec.ts` | `request` fixture: status codes, JSON bodies, validation errors, 401 without a session |
| Network mocking | `tests/shop/mocking.spec.ts` | `page.route()` to fake data, empty lists, 500 errors and network failures, or to edit a real response |
| Cross-browser | `playwright.config.ts` | Shop UI tests run on Chromium, Firefox and WebKit as generated projects; browser-independent API and axe tests run once |
| Visual comparisons | `tests/shop/visual.spec.ts` | `toHaveScreenshot()` on a full page, one element and a masked layout; mocked data keeps screenshots deterministic; per-OS baselines (macOS and Linux) |
| Accessibility | `tests/shop/a11y.spec.ts` | axe-core scans for WCAG 2.1 A/AA and best-practice rules, including the dynamically loaded product list and the login error state; results attached to the HTML report |
| CI | `.github/workflows/playwright.yml` | Type check, format check, tests, and the HTML report uploaded as an artifact |

## Test targets

- **TodoMVC** at [demo.playwright.dev/todomvc](https://demo.playwright.dev/todomvc): a public demo app.
- **Practice shop** in `app/server.js`: a small Node app (no dependencies) with a login, a products page that loads data from a JSON API, a cart and logout. Playwright starts it automatically through `webServer`, so it runs the same way locally and in CI. The login in `app/users.json` is a practice value for this local app only.

## Project structure

```
.
├── app/                    # Practice shop (system under test)
├── fixtures/index.ts       # Custom fixtures (todoPage, loginPage, inventoryPage)
├── pages/                  # Page objects: TodoPage, LoginPage, InventoryPage
├── tests/
│   ├── todo/               # TodoMVC UI tests
│   └── shop/
│       ├── auth.setup.ts   # Logs in once, saves the session
│       ├── login.spec.ts   # Logged-out flows: redirect, bad password, logout
│       ├── inventory.spec.ts
│       ├── api.spec.ts
│       ├── mocking.spec.ts
│       ├── a11y.spec.ts    # axe-core accessibility scans
│       └── visual.spec.ts  # Screenshot tests (baselines in visual.spec.ts-snapshots/)
├── playwright.config.ts    # Projects: todo, shop-setup, shop-chromium/firefox/webkit
└── .github/workflows/      # CI pipeline, plus a manual job that updates Linux baselines
```

## Design decisions

- **User-facing locators first.** `getByRole`, `getByLabel` and `getByPlaceholder` before test IDs, and never CSS chains. Tests read like user actions and survive markup changes.
- **No manual waits.** Every check uses Playwright's auto-retrying `expect`, so there are no `waitForTimeout` calls.
- **Isolated tests.** Each test gets a fresh browser context. Tests that log out start from an empty storage state, so they can't invalidate the session other tests share.
- **Log in once.** A setup project logs in through the UI and saves the session, and the other shop tests start logged in. That keeps the suite fast without skipping the real login flow.
- **Page objects own the locators.** Tests talk to `TodoPage`, `LoginPage` and `InventoryPage` instead of the raw `page`, so a markup change is fixed in one place. Fixtures open the page; a test that must act first (such as logging in) builds the page object itself.
- **Accessibility checks that find real bugs.** The first scan caught a WCAG 3.1.1 failure (no `lang` on `<html>`), which was fixed in the app rather than suppressed. Scans run only after dynamic content has loaded, since axe checks only what is in the DOM. Automated scans catch only part of what a manual audit finds, so they complement keyboard and screen-reader testing, not replace it.
- **Intent over position.** Items are found by text (`item('Buy milk')`) or with `first()` / `last()` rather than hard-coded indexes.
- **Cross-browser where it matters.** UI tests run in all three engines, because rendering, events and storage can differ. API tests use the `request` fixture and never open a browser, so they are excluded from Firefox and WebKit with `testIgnore`. axe checks the DOM, so its tests are skipped there with `test.skip` and a visible reason.
- **Reviewed screenshot baselines.** Fonts render differently per OS, so baselines are kept for macOS (local) and Linux (CI). Linux baselines are generated by a manually triggered workflow and reviewed before they are committed. CI never updates baselines on its own, because a test compared with its own fresh screenshot can't fail.
- **CI-specific behaviour.** On CI: 2 retries (flaky tests are reported as "flaky", not as passes), 1 worker, `test.only` forbidden, a fresh server, and traces recorded on the first retry.

## Running locally

Requires Node 22+.

```bash
npm ci
npx playwright install chromium firefox webkit
npm test
```

| Command | What it does |
|---|---|
| `npm test` | Run all tests (headless) |
| `npm run test:ui` | UI mode: pick tests, watch them run, inspect each step |
| `npm run test:headed` | Run with a visible browser |
| `npm run report` | Open the last HTML report |
| `npm run typecheck` | TypeScript type check |
| `npm run format` | Format with Prettier |

Run one project or one file:

```bash
npx playwright test --project=shop-chromium
npx playwright test --project="shop-*"      # all three browsers
npx playwright test tests/shop/api.spec.ts
```

## Updating screenshot baselines

After an intentional UI change:

1. Locally: `npx playwright test tests/shop/visual.spec.ts --update-snapshots` and review the new `-darwin.png` files.
2. On GitHub: **Actions → Update screenshot baselines → Run workflow** on your branch, download the `linux-baselines` artifact, review the `-linux.png` files and commit them.

## Debugging a CI failure

1. Open the failed run in the **Actions** tab and download the `playwright-report` artifact.
2. Unzip it and run `npx playwright show-report <folder>`.
3. Open the failed test's trace to see each action, DOM snapshots, network calls and console output.
