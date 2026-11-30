# End-to-end and visual tests (Playwright)

## Set up

```bash
npm init playwright@latest   # choose TypeScript, folder "e2e", add a GitHub Actions workflow
# or by hand:
npm i -D @playwright/test && npx playwright install --with-deps chromium
```

`playwright.config.ts`
```ts
import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.PORT ?? 3000);

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['html', { open: 'never' }], ['github']] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: process.env.CI ? 'npm run build && npm run start' : 'npm run dev',
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
```

## Write flows the way a user walks them

```ts
import { test, expect } from '@playwright/test';

test('a visitor can search and open a product', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('searchbox', { name: /search/i }).fill('desk lamp');
  await page.keyboard.press('Enter');

  await expect(page.getByRole('heading', { name: /results/i })).toBeVisible();
  await page.getByRole('link', { name: /arc desk lamp/i }).click();

  await expect(page).toHaveURL(/\/products\/arc-desk-lamp/);
  await expect(page.getByRole('button', { name: /add to cart/i })).toBeEnabled();
});
```

Rules:
- Locate by role, label or text. Use `data-testid` only for things with no accessible name.
- Use web-first assertions (`await expect(locator).toBeVisible()`); they wait and retry. Never use `page.waitForTimeout`.
- Keep tests independent: each test logs in through a stored state or an API call, not through the previous test.
- Mock third-party services at the network layer with `page.route()`; hit your own backend (or a seeded test backend) for real flows.

## Log in once, reuse everywhere

```ts
// e2e/auth.setup.ts
import { test as setup } from '@playwright/test';
setup('authenticate', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill(process.env.E2E_USER!);
  await page.getByLabel('Password').fill(process.env.E2E_PASS!);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('/dashboard');
  await page.context().storageState({ path: 'e2e/.auth/user.json' });
});
```
Add a `setup` project with `testMatch: /.*\.setup\.ts/`, make the other projects depend on it with `dependencies: ['setup']` and `use: { storageState: 'e2e/.auth/user.json' }`, and add `e2e/.auth` to `.gitignore`.

## Responsive and preference checks

```ts
test.use({ viewport: { width: 375, height: 812 } });

test('mobile nav opens and traps focus', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /menu/i }).click();
  await expect(page.getByRole('dialog', { name: /menu/i })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: /menu/i })).toBeFocused();
});

test('respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  // assert the static end state of the hero animation is visible immediately
});
```

Also useful: `page.emulateMedia({ colorScheme: 'dark' })` and `page.clock.setFixedTime(...)` for time-dependent UI.

## Visual regression

```ts
test('pricing page looks right', async ({ page }) => {
  await page.goto('/pricing');
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveScreenshot('pricing.png', {
    fullPage: true,
    animations: 'disabled',
    mask: [page.getByTestId('live-visitor-count')],
    maxDiffPixelRatio: 0.01,
  });
});
```

- Make the first baseline with `npx playwright test --update-snapshots`, look at it, then commit it.
- Generate baselines on the same OS as CI (Linux). Fonts render differently on macOS. Use the official Playwright Docker image locally if needed.
- Mask anything dynamic (dates, avatars, live counts, ads). Freeze the clock.
- Keep visual tests for pages where the look is the feature. They are slow and noisy if used everywhere.

## Debugging

- `npx playwright test --ui` to step through tests
- `npx playwright show-trace test-results/**/trace.zip` to inspect a failure
- `npx playwright codegen http://localhost:3000` to record locators (then clean them up to role-based ones)
