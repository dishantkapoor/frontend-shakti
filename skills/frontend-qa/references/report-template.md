# QA report template

Copy this into `qa-output/report.md` and fill it in as you go. Write each finding the moment you confirm it.

```markdown
# QA report: <app or feature>

**Target:** <URL> · **Build/commit:** <id> · **Date:** <YYYY-MM-DD>
**Tested by:** <agent + driver, e.g. Claude with agent-browser>
**Covered:** <charters run> · <viewports> · <browsers> · <roles/accounts> · <themes and preferences>
**Not covered:** <what you skipped and why>

## Summary

| Severity | Count |
|---|---|
| P0 | 0 |
| P1 | 0 |
| P2 | 0 |
| P3 | 0 |

**Fix first:**
1. <most important finding, one line>
2. <…>
3. <…>

## Findings

### QA-001 · P1 · <symptom and where>

- **Area / charter:** <checkout · hostile inputs>
- **Environment:** <URL, viewport, browser, theme, account role, data state>
- **Steps to reproduce:**
  1. <from a clean state, exact inputs>
  2. <…>
- **Expected:** <…>
- **Actual:** <…>
- **Evidence:** `screenshots/qa-001.png`, `videos/qa-001.webm`, console: `<line>`, network: `<method url status>`
- **Reproducible:** always / intermittent (n of m tries)
- **Regression test:** <path to the test you wrote, or "not written">
- **Suggested fix:** <optional, only if the cause is clear>

<!-- repeat per finding -->

## Things that worked well

- <behaviours worth keeping, so fixes don't break them>
```
