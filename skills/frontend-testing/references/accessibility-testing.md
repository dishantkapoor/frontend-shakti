# Accessibility testing

Automated tools catch roughly a third to a half of accessibility problems. Run them everywhere, then add the manual checks below. Automation is the floor, not the bar.

## Page scans with Playwright and axe

```bash
npm i -D @axe-core/playwright
```

`e2e/a11y.spec.ts`
```ts
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const pages = ['/', '/pricing', '/login', '/dashboard'];

for (const path of pages) {
  test(`${path} has no WCAG A/AA violations`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}
```

Scan states as well as pages: open the dialog, show the error, expand the menu, then scan again. Use `.include('#checkout')` to scope a scan, and `.exclude()` only for third-party widgets you can't fix (write down why).

## Component scans

With Vitest:
```bash
npm i -D vitest-axe
```
```ts
// vitest.setup.ts
import 'vitest-axe/extend-expect';

// Component.test.tsx
import { axe } from 'vitest-axe';
it('has no detectable a11y violations', async () => {
  const { container } = render(<Dialog open title="Delete file" />);
  expect(await axe(container)).toHaveNoViolations();
});
```
With Jest, use `jest-axe` the same way. jsdom can't compute colour contrast, so contrast is checked in the Playwright scan.

## Keyboard path (automate the critical ones)

```ts
test('checkout can be completed with the keyboard only', async ({ page }) => {
  await page.goto('/cart');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: /skip to content/i })).toBeFocused();
  // Tab to each control and operate it with Enter/Space/arrows, asserting focus as you go
});
```

## Manual checks (do these yourself in the browser)

- Tab through everything: is the focus always visible, in a logical order, and never trapped except inside an open modal?
- Escape closes dialogs, menus and popovers, and focus goes back to what opened them.
- Zoom to 200% and narrow to 320 px: does anything get cut off or overlap?
- Read the accessibility tree (the Playwright accessibility snapshot or the browser's devtools): do the names and roles make sense without seeing the screen?
- With reduced motion on, nothing important moves or flashes.
- Errors and async updates are announced: `role="alert"` or `aria-live="polite"` regions.
