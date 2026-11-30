---
name: frontend-qa
description: Exploratory edge-case testing for web frontends. Maps the app, ranks risk, writes test charters, then hunts bugs in a real browser through a 150+ case catalogue (hostile inputs, slow and failing networks, auth expiry, back/forward, multi-tab, zoom, RTL, keyboard and screen readers, storage limits) and reports every finding with repro steps and evidence, then turns the worst ones into regression tests. Use when the user says "QA this", "test the edge cases", "bug hunt", "dogfood", "try to break it", "is this ready to ship", or after building a feature, before calling it done. Works with agent-browser, playwright-cli or a Playwright script.
---

# Frontend QA: hunt the edge cases

`frontend-testing` writes the tests you keep. This skill finds what nobody thought to test. You are a tester whose job is to break the UI before users do, and to prove every break with evidence.

## 0. Set up (defaults; only ask if something blocks you)

| Input | Default |
|---|---|
| Target | The local dev server for the feature you just built (see `shakti/playbooks/browser-qa.md` §1) |
| Scope | The pages and flows changed in this task; the whole app when the user asks for a full pass |
| Time box | Standard task: about 20 charters' worth of cases on the changed area. Full pass: every top-level section |
| Accounts | Test accounts only. Ask for credentials if login is needed and none exist |
| Output | `qa-output/` in a scratch folder: `report.md`, `screenshots/`, `videos/` |

**Pick the driver**, first that works:
1. `agent-browser` (run `agent-browser skills get core`, and `agent-browser skills get dogfood` for its built-in exploratory guide and commands).
2. `playwright-cli`.
3. A short Playwright script (template in `shakti/playbooks/browser-qa.md` §7).

**Ground rules**
- Never run destructive or irreversible actions (payments, emails to real people, deleting real data) on production or shared environments without the user's explicit OK. Use test cards, test inboxes and seeded data.
- Clean up what you create (test records, uploaded files), or list it in the report.
- Don't change app code during the hunt. Find, prove, report; fix afterwards if asked.

## 1. Map the surface

Snapshot each page and list, in your notes:
- **Flows**: the jobs users come for (sign up, search, create, edit, pay, share).
- **Inputs**: every field, upload, URL parameter, drag target and keyboard shortcut.
- **States**: loading, empty, error, partial, success, disabled, offline, logged out.
- **Integrations**: APIs, auth provider, payments, maps, analytics, websockets.

## 2. Rank by risk

Test in this order: **money and data loss → auth and permissions → the core loop → anything new in this change → everything else.** A bug that loses a user's work outranks ten misaligned icons.

## 3. Write charters

One line each: *Explore **[area]** with **[technique]** to discover **[kind of problem]***. Example: "Explore the checkout form with hostile inputs and a failing payment API to discover data loss or double charges." Pick techniques from [references/edge-cases.md](references/edge-cases.md); choose the categories that fit each surface instead of running all 150+ cases everywhere.

## 4. Hunt

For every case:
1. **Do it** in the browser, the way a real (impatient, careless, creative) user would.
2. **Watch three channels** after every action: the screen, the console (errors and warnings) and the network (4xx, 5xx, duplicate or missing requests).
3. **Judge it** against these oracles. It's a bug when the behaviour contradicts:
   - the spec, ticket or copy on the page ("saved" but it wasn't),
   - similar features in the same app (Save works here but not there),
   - the platform's conventions (Escape, back button, Cmd-click, paste),
   - accessibility and web standards (WCAG, HTML semantics),
   - the previous version, or what a reasonable user would expect.
4. **When something is off, stop and document it now** (step 5), then return to the hunt. When you find a cluster of bugs in one area, dig deeper there; bugs live in families.

## 5. Document every finding (evidence first)

Each finding needs, before you move on:
- A one-line title that names the symptom and where ("Coupon field accepts negative amounts; total goes below zero").
- **Repro steps** numbered from a clean state, with exact inputs.
- **Expected vs actual.**
- **Evidence**: a screenshot of the broken state (annotated if your driver supports it), plus a short video for anything that involves timing or motion; the console or network line that proves it.
- **Environment**: URL, viewport, browser, theme, account role, data state.
- **Severity**:
  - **P0**: data loss, security exposure, money wrong, or the core flow blocked. Stop and tell the user right away.
  - **P1**: a main task fails for some users, or a WCAG AA failure.
  - **P2**: a workaround exists; confusing or ugly but survivable.
  - **P3**: polish.
- Re-run the repro once. If you can't reproduce it, say "intermittent" and how often you saw it.

Use [references/report-template.md](references/report-template.md) for the report.

## 6. Lock it in

For every P0 and P1 (and any P2 likely to come back), write the failing regression test with `frontend-testing` (component test for logic, Playwright for flows). If the user asked you to fix things, fix, then show the test going from red to green. Otherwise hand over the report with the tests ready to commit.

## 7. Report

Top of the report: counts by severity, the three findings that matter most, what you covered (charters, viewports, browsers, roles) and what you didn't. A QA report that hides its gaps is worse than none.
