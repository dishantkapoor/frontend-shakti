# Unit and component tests (Vitest + Testing Library + MSW)

## Set up (React + Vite or Next.js)

```bash
npm i -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom \
  @testing-library/user-event @testing-library/jest-dom msw
# TypeScript path aliases from tsconfig:
npm i -D vite-tsconfig-paths
```

`vitest.config.ts`
```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    exclude: ['e2e/**', 'node_modules/**'],
    coverage: { provider: 'v8', reporter: ['text', 'html'], include: ['src/**'] },
  },
});
```

`vitest.setup.ts`
```ts
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { server } from './src/mocks/server';

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => { server.resetHandlers(); cleanup(); });
afterAll(() => server.close());
```

`package.json` scripts:
```json
{ "test": "vitest", "test:run": "vitest run", "test:coverage": "vitest run --coverage" }
```

## Network mocks with MSW (v2)

`src/mocks/handlers.ts`
```ts
import { http, HttpResponse } from 'msw';

export const handlers = [
  http.get('/api/user', () => HttpResponse.json({ id: '1', name: 'Asha Rao' })),
];
```

`src/mocks/server.ts`
```ts
import { setupServer } from 'msw/node';
import { handlers } from './handlers';
export const server = setupServer(...handlers);
```

Override per test to reach error and empty states:
```ts
server.use(http.get('/api/user', () => new HttpResponse(null, { status: 500 })));
```

## A component test that covers what matters

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '@/mocks/server';
import { SignupForm } from './SignupForm';

describe('SignupForm', () => {
  it('submits valid details and shows a confirmation', async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByLabelText(/email/i), 'asha@example.com');
    await user.type(screen.getByLabelText(/password/i), 'correct-horse-battery');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByRole('status')).toHaveTextContent(/check your inbox/i);
  });

  it('shows an error linked to the field when the email is invalid', async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByLabelText(/email/i), 'not-an-email');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    const email = screen.getByLabelText(/email/i);
    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(email).toHaveAccessibleDescription(/valid email/i);
  });

  it('tells the user when the server fails', async () => {
    server.use(http.post('/api/signup', () => new HttpResponse(null, { status: 500 })));
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByLabelText(/email/i), 'asha@example.com');
    await user.type(screen.getByLabelText(/password/i), 'correct-horse-battery');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/try again/i);
    expect(screen.getByRole('button', { name: /create account/i })).toBeEnabled();
  });
});
```

## Hooks and pure logic

```ts
import { renderHook, act } from '@testing-library/react';
import { useCounter } from './useCounter';

it('increments', () => {
  const { result } = renderHook(() => useCounter(1));
  act(() => result.current.increment());
  expect(result.current.count).toBe(2);
});
```

Pure functions need no rendering: call them and `expect` the result. Use `it.each` for tables of inputs.

## Providers

Write one `renderWithProviders` helper (theme, router, query client, i18n) in `src/test/utils.tsx` and use it everywhere, so tests read the same as the app runs. Create a fresh query client per test.

## Timers and dates

```ts
beforeEach(() => { vi.useFakeTimers({ shouldAdvanceTime: true }); vi.setSystemTime(new Date('2026-01-15T10:00:00Z')); });
afterEach(() => vi.useRealTimers());
// with user-event and fake timers:
const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
```

## jsdom gaps to stub in the setup file when components need them

`window.matchMedia`, `IntersectionObserver`, `ResizeObserver`, `scrollIntoView`, and `HTMLCanvasElement.getContext`. Stub only what you use, and test real layout, scrolling and canvas in Playwright instead.
