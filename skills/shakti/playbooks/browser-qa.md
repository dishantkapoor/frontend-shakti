# Browser QA playbook

Distilled from [playwright-cli](https://github.com/microsoft/playwright-cli) and Anthropic's [webapp-testing](https://github.com/anthropics/skills) skill. If one of those skills is installed, follow it; this playbook is the baseline when it isn't.

Use this for Shakti step 7: looking at the UI you just changed, in a real browser, before you call it done. Writing lasting tests is a separate job; for that, use `frontend-testing`.

## 1. Get a server you can trust

- **Reuse before you start.** Check whether the dev server is already up: `lsof -iTCP -sTCP:LISTEN -n -P | grep node`, or `curl -sI http://localhost:5173 | head -1`. Starting a second copy on the same port either fails or quietly moves to another port.
- **Start it in the background** with the project's own script (`npm run dev`, `pnpm dev`), and log to a file: `npm run dev > /tmp/dev.log 2>&1 &`. Read the port from that log, not from memory. Vite moves to 5174 when 5173 is taken, and Next.js does the same from 3000.
- **Wait for it to be ready, don't sleep.** Poll until it answers: `until curl -s -o /dev/null localhost:5173; do sleep 0.5; done`. Give up after about 30 seconds and read the log.
- **Several servers** (API + frontend): start each one and wait for each port in turn, backend first.
- **Stop what you started**, and only what you started. Leave a server the user already had running alone.
- **Static HTML**: serve the folder over HTTP (`npx serve .` or `python3 -m http.server 8000`). ES modules, `fetch` and some fonts break on `file://`, so file URLs can hide real bugs or invent fake ones. playwright-cli blocks `file://` by default; if you really need it, put `{"allowUnrestrictedFileAccess": true}` in `.playwright/cli.config.json`. Scripted Playwright opens `file://` URLs without any setting.

## 2. Pick your driver

1. **playwright-cli** if `playwright-cli --version` works.
2. **`npx playwright cli`** if the project has Playwright 1.59 or newer (`npx --no-install playwright --version`). Use it in place of `playwright-cli` in every command below.
3. **A short script** with the project's Playwright (Node, or Python's `playwright` package) when there is no CLI. See section 7.
4. Installing anything (`npm install -g @playwright/cli@latest`, `npx playwright install chromium`) needs the user's go-ahead. Ask once and say why.

Use a named session for QA so it can't collide with the user's own: `playwright-cli -s=qa ...`. Close it when you finish (`-s=qa close`). If browsers hang, `playwright-cli kill-all`. The CLI writes snapshots, logs and traces to `.playwright-cli/` in the current folder: keep that folder out of commits.

## 3. Reconnaissance, then action

Never guess selectors. Look at the rendered page first, then act on what is really there.

```bash
playwright-cli -s=qa open http://localhost:5173/pricing
playwright-cli -s=qa snapshot              # accessibility tree with refs (e1, e2, ...)
playwright-cli -s=qa find "Start free"     # search a big page instead of reading all of it
playwright-cli -s=qa click e14             # act using a ref from the latest snapshot
playwright-cli -s=qa snapshot              # refs go stale after the DOM changes: look again
```

- Every command prints the page URL, title and a console error count. Read them: a jump in errors right after a click is your first clue.
- Refs belong to the latest snapshot. After navigation, opening a modal or re-rendering a list, take a fresh one before you click again.
- When refs don't fit, target the way a user would: `click "getByRole('button', { name: 'Save' })"`. If no role or name finds the element, that is an accessibility bug. Fix the markup rather than reaching for a CSS selector.
- Large pages: `snapshot --depth=4` first, then `snapshot e34` for the part you care about.
- Geometry and styles the tree doesn't show: `snapshot --boxes` adds each element's box. `eval "el => getComputedStyle(el).color" e7` reads one value.
- In scripts, wait for the app to settle (`waitForLoadState('networkidle')`, or a key element becoming visible) **before** you inspect it. A page that hasn't finished loading gives you a snapshot of a spinner.
- Wait for outcomes (an element, a URL, some text), never a fixed delay.

## 4. Screenshots you actually look at

Take each screenshot, then **open the image and look at it** (with your file or image reader). A screenshot you didn't look at proves nothing.

```bash
playwright-cli -s=qa resize 1440 900 && playwright-cli -s=qa screenshot --full-page --filename=qa/home-1440.png
playwright-cli -s=qa resize 768 1024 && playwright-cli -s=qa screenshot --full-page --filename=qa/home-768.png
playwright-cli -s=qa resize 375 812  && playwright-cli -s=qa screenshot --full-page --filename=qa/home-375.png
```

- Shoot the viewport first (what users see on arrival), then `--full-page` for everything below it.
- After a resize, `reload` if the layout depends on JavaScript that reads the width once at load (carousels, canvas, some nav menus).
- For a real phone (touch, mobile user agent), open a separate session: `playwright-cli -s=qa-mobile open <url> --mobile` or `--device="iPhone 15"`.
- Close up on a component: `screenshot e12`. Use `--hires` when checking icon or text crispness.
- Catch horizontal overflow by measurement, not by eye: `eval "document.documentElement.scrollWidth > innerWidth"` must print `false` at 375 and at 320 wide.
- Shoot states, not just the page: hover, open menus, the filled form, validation errors, empty and loading states (fake slow or failing APIs with `route`, see section 6).

### What to look for in a screenshot

- **Alignment**: edges that should line up do; spacing is even and follows the scale; nothing sits a few pixels off.
- **Overflow**: no sideways scroll, nothing spilling out of cards, buttons or table cells.
- **Cut-off text**: no clipped headings, no ellipsis eating the key word, no labels wrapping into a mess at 375.
- **Contrast**: text over images and gradients is readable; muted grey text is still legible; disabled is clearly different from enabled.
- **Layout shift**: compare a shot taken straight after load with one taken a second later. Jumps mean missing image sizes, late fonts or content without reserved space.
- **Broken images**: empty boxes, alt text showing, stretched or squashed photos, a blurry hero.
- **Focus rings**: visible on every interactive element, not clipped by `overflow: hidden`, with enough contrast on every background.
- **Hierarchy**: the primary action is the most obvious thing on the screen at every size.
- **Leftovers**: placeholder copy, lorem ipsum, a raw `undefined`, `NaN` or `[object Object]`, debug borders.

## 5. Console, network, keyboard and preferences

**Console.** `playwright-cli -s=qa console error` after every page load and every interaction you test. The target is zero errors and zero hydration warnings; check `console warning` too. Add `--all` to see messages from earlier pages in the session.

**Network.** `playwright-cli -s=qa requests` lists requests since the last load, with status codes. Look for 4xx and 5xx, then `request <n>` for one request's details. Add `--static` to include images, fonts and scripts, which is where 404 assets hide. Use `--filter "/api/"` to cut the noise.

**Keyboard.** Walk the page with the keyboard only:
```bash
playwright-cli -s=qa press Tab          # repeat; the snapshot marks the focused element [active]
playwright-cli -s=qa screenshot         # is the focus ring visible where focus is?
playwright-cli -s=qa press Enter        # activates links and buttons; Space toggles checkboxes
playwright-cli -s=qa press Escape       # closes menus and modals; focus must return to the trigger
```
Check that the order follows the visual order, that focus never disappears or lands on hidden elements, that a modal keeps focus inside while open, and that a skip link comes first on long pages.

**Reduced motion.** `set-reduced-motion reduce`, then `reload`, because many libraries read the setting once at start-up. Content must be fully visible with no scroll-triggered reveals stuck at opacity 0, and `eval "document.getAnimations().length"` should be near zero once the page is idle. Undo with `clear-reduced-motion`.

**Dark mode.** `set-color-scheme dark`, then `reload` and screenshot. Look for hard-coded white panels, dark text on dark backgrounds, logos that vanish, and shadows that look wrong. If the theme is a toggle rather than the media query, flip the toggle (or `localstorage-set theme dark` and reload) instead.

**Extra preferences**, when accessibility matters: `set-forced-colors active` (Windows high contrast: icons and borders must survive) and `set-contrast more`.

## 6. Make the hard states happen

- **Errors and empty states**: `route "**/api/products" --status=500`, or `--body='[]'` for an empty list, then `reload`. Remove the routes with `unroute`.
- **Slow loading**: use `run-code` with `page.route` and a delay before fulfilling, so you can screenshot the skeleton or spinner.
- **Offline**: `network-state-set offline`, then try the main action.
- **Logged-in pages**: log in once, `state-save qa-auth.json`, and `state-load qa-auth.json` in later sessions. Keep that file out of git.

## 7. No CLI? Write a short script

Keep it throwaway, in a scratch folder rather than the repo. This Node version checks three widths, gathers errors and saves shots for you to look at:

```js
// qa.mjs: run with `node qa.mjs http://localhost:5173/`
import { chromium } from 'playwright';
const url = process.argv[2];
const browser = await chromium.launch();
for (const [w, h] of [[1440, 900], [768, 1024], [375, 812]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  const problems = [];
  page.on('console', m => m.type() === 'error' && problems.push(`console: ${m.text()}`));
  page.on('pageerror', e => problems.push(`uncaught: ${e.message}`));
  page.on('response', r => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
  await page.goto(url, { waitUntil: 'networkidle' });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  await page.screenshot({ path: `qa-${w}.png`, fullPage: true });
  console.log(w, overflow ? 'HORIZONTAL OVERFLOW' : 'no overflow', problems);
  await page.close();
}
await browser.close();
```

- For dark mode and reduced motion, pass `colorScheme: 'dark'` and `reducedMotion: 'reduce'` to `newPage`.
- Python works the same way with `sync_playwright()`, `page.on("console", ...)` and `wait_for_load_state("networkidle")`.
- Always run headless and always close the browser, even when the script fails.

## 8. Traces, for "why did that fail?"

When a click does nothing, a flow breaks halfway, or you can't tell what happened between two steps, record it:

```bash
playwright-cli -s=qa tracing-start      # start before the first step, not at the failing one
# ...repeat the flow...
playwright-cli -s=qa tracing-stop       # writes to .playwright-cli/traces/
```

A trace holds the DOM before and after each action, screenshots, network calls and console output, so you can see whether the element was covered, disabled, not rendered yet or moved. Use a video (`video-start` / `video-stop`) only when a person needs to watch the flow, for example as evidence on a pull request.

## 9. The verification loop (after every UI change)

1. Make sure the server is up and is serving your latest code (no stale build, no error overlay).
2. Open each page you touched in the `qa` session. Snapshot it and confirm the new element is there, with the right role and name.
3. `console error` and `requests`: clear every error you caused before you look at visuals.
4. Screenshot at 1440, 768 and 375. Open and review each one against the list in section 4. Run the overflow check.
5. Exercise the change: click, type, submit. Snapshot and screenshot the result, then the error and empty states.
6. Tab through the changed area; Escape out of anything that opens.
7. Repeat the shots with reduced motion and, if the project supports it, dark mode.
8. **Turn every finding into a fix**: name the problem precisely ("price wraps under the button at 375"), find the cause in the code, change it, then re-run steps 3 to 7 for that page. Never "fix" a finding by changing the viewport or skipping the shot.
9. Stop when a full pass finds nothing new. Close the session and stop servers you started.
10. Report what you checked and what you saw: viewports, console state, states tested, anything left open.

## Checklist

- [ ] Reused a running server or started one in the background, waited for its port, and stopped it afterwards
- [ ] Static HTML served over HTTP, or `file://` allowed deliberately
- [ ] Snapshot taken before every interaction; refs refreshed after DOM changes
- [ ] Screenshots at 1440, 768 and 375, each one opened and reviewed
- [ ] No horizontal overflow at 375 and 320
- [ ] Zero console errors, zero hydration warnings, no failed requests or 404 assets
- [ ] Keyboard pass: logical order, visible focus, Escape closes, focus returns
- [ ] Reduced motion checked after a reload; content visible without animation
- [ ] Dark mode checked, if supported
- [ ] Error, empty and loading states seen in the browser
- [ ] Every finding fixed and re-shot, or listed as open with the reason
- [ ] QA session closed; `.playwright-cli/` and auth files not committed
