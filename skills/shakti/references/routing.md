# Routing: which skill owns which job

Use the **primary** skill when it is installed. If it isn't, use the **fallback** and mention the missing skill to the user once.

| Role | Primary skill | Fallback | Reach for it when |
|---|---|---|---|
| Reference extraction | `extract-design` | Inspect the reference with `playwright-cli` and read computed styles by hand | The user gives a URL or brand to match |
| Art direction | `design-taste-frontend` | `frontend-design` | Any public-facing page, or a UI that "looks generic" |
| Design craft and UX | `impeccable` | The rules in `component-checklist.md` and `quality-gates.md` | Hierarchy, type, colour, spacing, layout, UX copy; audits and critiques |
| Interface guidelines review | `web-design-guidelines` | `quality-gates.md` | Reviewing or finishing any UI |
| React and Next.js performance | `vercel-react-best-practices` | React docs; avoid waterfalls, keep client bundles small | Any React or Next.js code |
| Component architecture | `vercel-composition-patterns` | Compound components, `children` over config props | Designing reusable components |
| Component library | `shadcn` | Hand-built accessible primitives (Radix or Base UI) | Buttons, dialogs, forms, menus, tables |
| Animated React components | `react-bits` | `references/react-bits.md` | Hero text, hero backgrounds, one feature grid |
| Animation core | `gsap-core`, `gsap-timeline`, `gsap-utils` | CSS animations and the Web Animations API | Sequenced or physics-like motion |
| Scroll motion | `gsap-scrolltrigger`, `gsap-plugins` | CSS scroll-driven animations with a fallback | Pinning, scrub, parallax, reveals |
| Framework motion | `gsap-react`, `gsap-frameworks` | Clean up on unmount yourself | GSAP inside components |
| Motion performance | `gsap-performance` | Animate only `transform` and `opacity` | Anything that animates |
| Micro-transitions | `transitions-dev` | Hand-written CSS transitions using the token scale below | Modals, dropdowns, tabs, toasts, accordions, page transitions |
| Motion tuning | `transitions-polish` | Token scale below | Before shipping any motion |
| Page transitions in React | `vercel-react-view-transitions` | `transitions-dev` page transitions | Route changes, shared-element moves |
| Test strategy | `frontend-testing` | Testing Library and Playwright docs | Writing or setting up tests |
| Browser QA | `playwright-cli` | `webapp-testing` | Screenshots, console, flows, responsive checks |
| Scripted app testing | `webapp-testing` | `playwright-cli` | Tests that start and stop a local server |

## Fallback motion tokens

Use these only when `transitions-polish` isn't available:

| Token | Value | Use |
|---|---|---|
| `--dur-instant` | 100ms | Hover colour, press feedback |
| `--dur-fast` | 150ms | Small UI: toggles, tooltips, dropdown close |
| `--dur-base` | 220ms | Dropdown open, tabs, cards |
| `--dur-slow` | 320ms | Modals, drawers, page sections |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Things entering |
| `--ease-in` | `cubic-bezier(0.55, 0, 1, 0.45)` | Things leaving (make exits about 30% faster than entrances) |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Things moving from A to B |

## Stack defaults (only when the project hasn't chosen)

- **App or site with routing and SEO**: Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui
- **Single-page tool or widget**: Vite + React + TypeScript + Tailwind CSS
- **Content site**: Astro + Tailwind CSS
- **Tests**: Vitest + Testing Library + Playwright + axe
- **Motion**: CSS transitions for UI states, GSAP for choreography

State the choice and the reason in one line. If the user already has a stack, use theirs.
