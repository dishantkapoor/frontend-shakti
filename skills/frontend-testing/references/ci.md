# Running frontend tests in CI (GitHub Actions)

`.github/workflows/test.yml`
```yaml
name: test
on:
  push:
    branches: [main]
  pull_request:

jobs:
  unit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npm run lint --if-present
      - run: npx tsc --noEmit --pretty false
        if: hashFiles('tsconfig.json') != ''
      - run: npx vitest run --coverage

  e2e:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test
      - uses: actions/upload-artifact@v4
        if: ${{ !cancelled() }}
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 14
```

## Keep CI fast and honest

- Run unit and e2e jobs in parallel. Shard large Playwright suites: `npx playwright test --shard=1/4` across a matrix.
- `forbidOnly: !!process.env.CI` in the Playwright config stops a stray `test.only` from silently skipping the suite.
- Retries (`retries: 2` in CI) are for diagnosis, not a cure. A test that needs a retry is flaky: open the trace, fix the cause, and track it.
- Upload the Playwright report and traces on failure so anyone can debug without re-running.
- Commit visual baselines generated on Linux, matching the CI runner.
- Fail the build on new axe violations; don't let them pile up as warnings.
