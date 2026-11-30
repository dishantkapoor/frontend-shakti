# Routing: which skill owns which job

Use the **primary** skill when it is installed. If it isn't, use the **fallback** and mention the missing skill to the user once. Every role also has a built-in playbook in [../playbooks/](../playbooks/), so a missing skill never means missing knowledge.

| Role | Primary skill | Fallback | Reach for it when |
|---|---|---|---|
| Reference extraction | `extract-design` | `playbooks/art-direction.md` §9 (computed styles via `playwright-cli`) | The user gives a URL or brand to match |
| Art direction | `design-taste-frontend` | `frontend-design`, then `playbooks/art-direction.md` | Any public-facing page, or a UI that "looks generic" |
| Design craft and UX | `impeccable` | `playbooks/design-craft.md` | Hierarchy, type, colour, spacing, layout, UX copy; audits and critiques |
| Interface guidelines review | `web-design-guidelines` | `playbooks/design-craft.md` §10 audit + `quality-gates.md` | Reviewing or finishing any UI |
| React and Next.js performance | `vercel-react-best-practices` | `playbooks/react-engineering.md` §1–6 | Any React or Next.js code |
| Component architecture | `vercel-composition-patterns` | `playbooks/react-engineering.md` §7–8 | Designing reusable components |
| Component library | `shadcn` | `playbooks/react-engineering.md` §9 | Buttons, dialogs, forms, menus, tables |
| Animated React components | `react-bits` | `references/react-bits.md` | Hero text, hero backgrounds, one feature grid |
| Animation core | `gsap-core`, `gsap-timeline`, `gsap-utils` | CSS animations and the Web Animations API | Sequenced or physics-like motion |
| Scroll motion | `gsap-scrolltrigger`, `gsap-plugins` | CSS scroll-driven animations with a fallback | Pinning, scrub, parallax, reveals |
| Framework motion | `gsap-react`, `gsap-frameworks` | Clean up on unmount yourself | GSAP inside components |
| Motion performance | `gsap-performance` | Animate only `transform` and `opacity` | Anything that animates |
| Micro-transitions | `transitions-dev` | `playbooks/motion.md` §4 recipes + the token scale below | Modals, dropdowns, tabs, toasts, accordions, page transitions |
| Motion tuning | `transitions-polish` | `playbooks/motion.md` §3 and §8 | Before shipping any motion |
| Page transitions in React | `vercel-react-view-transitions` | `transitions-dev` page transitions | Route changes, shared-element moves |
| Test strategy | `frontend-testing` | Testing Library and Playwright docs | Writing or setting up tests |
| Browser QA | `playwright-cli` | `webapp-testing`, then `playbooks/browser-qa.md` | Screenshots, console, flows, responsive checks |
| Scripted app testing | `webapp-testing` | `playwright-cli` | Tests that start and stop a local server |
| Design intelligence | `ui-ux-pro-max` | `playbooks/art-direction.md` §4–5 | Looking up styles, palettes and font pairings for a product type |
| Design system | `design-system`, `ui-styling` | `playbooks/design-craft.md` §3–5 | Token architecture, component specs, shadcn + Tailwind styling |
| Tailwind CSS | `tailwind-design-system` | `shadcn` theming rules in `playbooks/react-engineering.md` §9 | Tailwind v4 tokens, variants, dark mode, v3 → v4 migration |
| Next.js App Router | `nextjs-app-router-patterns` | `playbooks/react-engineering.md`; in Next.js 16.3+ also read `node_modules/next/dist/docs/` and the `AGENTS.md` that `next dev` writes | Layouts, streaming, route handlers, Server Actions |
| State management | `react-state-management` | `playbooks/react-engineering.md` §4–5 | Choosing between local state, context, Zustand, Redux, TanStack Query |
| Build tooling | `vite` | The project's Vite docs | Vite config, plugins, SSR, library mode |
| Web quality audit | `web-quality-audit` | `quality-gates.md` | A full pass before shipping: performance, a11y, SEO, best practices |
| Accessibility | `accessibility` | `component-checklist.md` + `frontend-testing` a11y recipes | WCAG fixes, keyboard, screen readers |
| Core Web Vitals | `core-web-vitals`, `performance` | `quality-gates.md` performance table | Slow LCP, janky INP, layout shift, heavy bundles |
| SEO | `seo` | `quality-gates.md` SEO section | Public pages: meta, structured data, crawlability |
| Security and modern APIs | `best-practices` | `quality-gates.md` code health | Headers, deprecated APIs, browser compatibility |
| Test-first work | `tdd` | `frontend-testing` | Logic-heavy features and every bug fix |
| Debugging | `systematic-debugging` | Reproduce → isolate → fix → verify | Any bug you can't explain in one sentence |
| Done means verified | `verification-before-completion` | SKILL.md step 8 | Before you tell the user anything is finished |
| Browser automation | `agent-browser` or `playwright-cli` (whichever CLI is installed) | `playbooks/browser-qa.md` §7 script | Driving the browser; `agent-browser skills get dogfood` for its exploratory QA guide |
| Edge-case QA | `frontend-qa` | `playbooks/browser-qa.md` | "QA this", "try to break it", before shipping |
| Desktop apps | `agent-desktop` | `agent-browser` (Electron only) | Electron, Tauri or native app UIs, through the OS accessibility tree |
| Deploy previews | `deploy-to-vercel` | The host's own CLI | Sharing a preview URL |

## Framework packs

Opt-in packs for non-React stacks. `npx frontend-shakti install` adds them automatically when `package.json` uses the framework. When one is installed, its skills outrank the React-specific rules above for code in that framework; the design, motion, quality and testing rules still apply.

| Stack | Skills | Pack |
|---|---|---|
| Vue 3 / Nuxt | `vue-best-practices`, `vue-router-best-practices`, `vue-pinia-best-practices`, `vue-debug-guides`, `create-adaptable-composable`, `nuxt`, `pinia`, `unocss`, `vitepress` | `vue` |
| Svelte 5 / SvelteKit | `svelte-code-writer`, `svelte-core-bestpractices` (official) | `svelte` |
| Angular v20+ | `angular-developer`, `angular-new-app` (official) | `angular` |
| Three.js / R3F | `threejs-fundamentals`, `-geometry`, `-materials`, `-lighting`, `-textures`, `-animation`, `-loaders`, `-shaders`, `-postprocessing`, `-interaction`, `-performance`, `-react-three-fiber`, `-asset-pipeline` | `3d` |
| React Native / Expo | `vercel-react-native-skills`, `expo-overview`, `expo-project-structure`, `expo-router`, `expo-native-ui`, `expo-animation`, `expo-data-fetching`, `expo-design-system` (official) | `mobile` |

GSAP works in every stack: use `gsap-frameworks` for Vue and Svelte. Keep 3D out of the LCP element and lazy-load it, as with any WebGL effect.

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
