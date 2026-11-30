---
name: frontend-testing
description: Frontend testing strategy and recipes for web apps. Covers unit and component tests (Vitest or Jest with Testing Library and user-event), network mocking with MSW, end-to-end tests with Playwright, automated accessibility testing with axe, visual regression screenshots, flaky-test prevention and CI setup. Use when writing, fixing or reviewing frontend tests; setting up a test stack in React, Next.js, Vue, Svelte or plain HTML projects; deciding what to test; or when the user says "add tests", "test this component", "e2e", "Playwright", "Vitest", "Jest", "Testing Library", "accessibility test", "visual regression" or "my tests are flaky".
---

# Frontend testing

Tests exist to let you change the UI with confidence. Test **what the user sees and does**, not how the component is built inside.

## 1. Use what the project already has

Check `package.json`, the config files and existing tests before you write anything:

| Found | Use |
|---|---|
| `vitest` | Vitest + Testing Library |
| `jest` | Jest + Testing Library (don't migrate unless asked) |
| `@playwright/test` | Playwright for e2e |
| `cypress` | Cypress for e2e (same principles; don't migrate unless asked) |
| Nothing | Propose the default stack below and set it up when the user agrees |

**Default stack:** Vitest + `@testing-library/react` (or `/vue`, `/svelte`) + `@testing-library/user-event` + `@testing-library/jest-dom` + MSW for unit and component tests; Playwright + `@axe-core/playwright` for e2e, accessibility and visual tests.

## 2. Decide what to test

| Layer | Share of tests | What goes here | Recipe |
|---|---|---|---|
| Unit | Some | Pure logic: formatters, reducers, validators, hooks with real logic | [references/unit-and-component.md](references/unit-and-component.md) |
| Component | Most | One component or feature in isolation: renders, states, interactions, a11y | [references/unit-and-component.md](references/unit-and-component.md) |
| End-to-end | Few, high value | Critical flows through the real app: sign-up, checkout, search, the core loop | [references/e2e-and-visual.md](references/e2e-and-visual.md) |
| Accessibility | Every page | axe scan plus a keyboard path | [references/accessibility-testing.md](references/accessibility-testing.md) |
| Visual | Selectively | Design-critical pages and components whose look is the feature | [references/e2e-and-visual.md](references/e2e-and-visual.md) |

**For every component, cover:** that it renders with real-looking data; the main interaction; each important state (loading, empty, error, disabled); and one edge case (long text, zero items, slow network).

**Skip:** implementation details (internal state, private functions, CSS class names), the framework itself, and snapshot tests of large DOM trees. Those break on every refactor and catch nothing.

## 3. Rules that keep tests trustworthy

1. **Query like a user**, in this order: `getByRole` (with `name`) → `getByLabelText` → `getByPlaceholderText` → `getByText` → `getByTestId` as a last resort. If you can't find an element by role, the markup probably has an accessibility bug: fix the markup.
2. **Interact like a user**: `userEvent` (`const user = userEvent.setup()`), not `fireEvent`.
3. **Wait for outcomes, not time**: `findBy*`, `waitFor`, Playwright's auto-waiting `expect`. Never `sleep`, never `waitForTimeout`.
4. **Mock at the network edge** with MSW, not by mocking your own modules. Same handlers can serve tests, Storybook and local development.
5. **Each test sets up its own world.** No order dependence, no shared mutable state, reset handlers after each test.
6. **Deterministic inputs**: fix the clock (`vi.useFakeTimers()` / `page.clock`), seed random values, freeze animations in visual tests.
7. **One behaviour per test**, named as a sentence: `it('shows an error when the email is invalid')`.
8. **A failing test must fail for one reason.** Make sure it fails first (break the code briefly) when you write a test for a bug fix.

## 4. Framework notes

- **Next.js App Router**: Vitest covers client components and synchronous server components. Test **async server components** and anything that depends on routing, middleware or server actions end to end with Playwright.
- **React Server Components / data fetching**: test the rendered result through Playwright against a mocked backend, or test the data function separately as a unit.
- **Vue**: `@testing-library/vue` or `@vue/test-utils`; same query rules.
- **Svelte**: `@testing-library/svelte` with Vitest.
- **Animations**: in component tests, motion is irrelevant: assert the end state. With GSAP, call `gsap.globalTimeline.timeScale(100)` or mock `prefers-reduced-motion` so tests don't wait on tweens.

## 5. Run, then report

- Run the suite you touched (`npx vitest run`, `npx playwright test`), and the full suite before calling the work done.
- Report the real numbers: passed, failed, skipped. Paste the failure output when something fails.
- A test you didn't run is not evidence. Never write "tests pass" without running them.
- For CI setup, see [references/ci.md](references/ci.md).
