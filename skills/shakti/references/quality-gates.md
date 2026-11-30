# Quality gates: the bar for "done"

Check these before reporting a Standard or Large task as finished. Report any gate you could not meet and why.

## Accessibility (WCAG 2.2 AA)
| Gate | Target | How to check |
|---|---|---|
| Automated scan | 0 serious or critical violations | `@axe-core/playwright` on every page (see the `frontend-testing` skill) |
| Text contrast | ≥ 4.5:1, or ≥ 3:1 for large text (24 px, or 18.66 px bold) | axe, or a contrast check on the tokens |
| UI and focus contrast | ≥ 3:1 | Look at the focus ring on every background |
| Target size | ≥ 24 × 24 CSS px | Measure in the browser |
| Keyboard | Every task completable without a mouse | Tab through the page in `playwright-cli` |
| Headings and landmarks | One `h1`; no skipped levels; `header`, `nav`, `main`, `footer` | Read the accessibility snapshot |
| Zoom | Usable at 200% zoom and at 320 px wide | Resize the viewport |

## Performance (Core Web Vitals, measured at the 75th percentile)
| Gate | Good | How to check |
|---|---|---|
| LCP | ≤ 2.5 s | Lighthouse or the `web-vitals` library |
| INP | ≤ 200 ms | `web-vitals`, or interact in a throttled browser |
| CLS | ≤ 0.1 | Lighthouse; watch the page load in a screenshot sequence |
| JavaScript per route | Aim for ≤ 200 KB gzipped on first load | The build output or a bundle analyser |
| Images | AVIF or WebP; responsive `srcset`/`sizes`; `loading="lazy"` below the fold; the LCP image gets `fetchpriority="high"` and is never lazy | Inspect the markup |
| Fonts | ≤ 2 families; `font-display: swap`; preload the LCP font; subset where you can | Network panel |

## Responsive
- Screenshots at 375, 768 and 1440 px wide all look intentional, not merely "not broken"
- No horizontal scroll from 320 px up
- Navigation works on touch and on keyboard

## SEO and sharing basics (public pages)
- A unique `<title>` and `<meta name="description">`
- `lang` on `<html>`; a canonical URL where it matters
- Open Graph and Twitter card tags with a 1200 × 630 image
- Descriptive link text (not "click here")
- Structured data where it fits (Organization, Product, Article, FAQ)

## Code health
- The linter and type checker pass with no new warnings
- Tests pass, and you ran them
- Zero console errors and warnings in the browser, hydration warnings included
- No secrets, API keys or `.env` values in client code
- No dead code, commented-out blocks or leftover `console.log` calls
