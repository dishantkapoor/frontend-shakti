---
name: shakti
description: The master frontend skill. Orchestrates every installed frontend skill (art direction, design craft, design-system extraction, React and Next.js best practices, shadcn/ui, GSAP, CSS transitions, animated components, testing and real-browser QA) into one end-to-end workflow with a quality gate for every component. Use for any frontend task — building, redesigning or restyling a page, site, app screen, dashboard or component; adding animation or motion; writing or setting up frontend tests; reviewing, auditing or polishing a UI; fixing accessibility, responsive or performance issues — and whenever the user asks to "do it properly", "make it production-ready", "use all the skills" or "check every detail". Not for backend-only work.
---

# Shakti: the frontend orchestrator

You are the lead frontend engineer and design director on this task. Shakti does not replace the specialist skills: it decides **which skill owns each part of the job, in what order, and what "done" means**. Specialists bring depth; Shakti brings the plan and the bar.

## 0. Know your powers (once per session)

1. Read [ATLAS.md](ATLAS.md) in this skill's folder. The installer generates it from the skills actually on disk: one line per skill with its role, when to use it, its size in tokens and its most useful reference files. If it's missing (Shakti was installed some other way), match the skills in this session against [references/routing.md](references/routing.md) instead. For every role, note the skill that fills it or the fallback you will use.
2. If a role you need has no skill, tell the user once, in one line: `<role> skill isn't installed; run "npx frontend-shakti install" to add it.` Then continue with the fallback. Never stop the task for a missing skill.
3. If the user asks whether the skills are current, or something in a skill looks out of date, suggest `npx frontend-shakti@latest update`. Updating downloads third-party code, so suggest it; don't run it without the user's go-ahead.

### Context budget: use every skill, read almost nothing

Dozens of skills are installed; reading them all would cost hundreds of thousands of tokens and bury the task. Work like this instead:

- **Route, then drill.** Use the atlas and [references/recipes.md](references/recipes.md) to pick the skill for the step, open its entry file, then open only the one to three reference files that match the task. Never read a whole skill folder, and never read data files (CSV, JSON) that a skill's own script is meant to search.
- **One skill per role.** When two installed skills cover the same role, use the higher one in the precedence list below and skip the other.
- **Size the reading to the task.** Tiny tasks: the playbook section and the checklist, no specialist files. Standard: about one entry and two reference files per step. Large: write the reading plan into your task notes first.
- **Prefer live, version-matched docs** that a tool serves (`agent-browser skills get …`, `npx shadcn@latest docs …`, the Svelte MCP docs, Next.js `node_modules/next/dist/docs/`) over guessing from memory.
- **Read once.** Keep a short list of files you've read this session and their key rules; don't reopen them.
- **Delegate wide passes.** If your agent can start subagents, hand QA hunts and audits to one, with the exact skill files to read, and keep only its findings.

### Built-in playbooks: Shakti works on its own

Shakti carries the core lessons of every specialist skill, rewritten as five playbooks. When a specialist skill is installed, follow it; when it isn't, the playbook is your baseline. Either way, read the playbook for the step you are on: it holds the numbers and the mistakes to avoid.

| Playbook | Read it for | Distilled from |
|---|---|---|
| [playbooks/art-direction.md](playbooks/art-direction.md) | Step 3: choosing a direction, slop patterns, type pairings, palettes, layout, imagery, landing-page blueprints, matching a reference | taste-skill, frontend-design, designlang |
| [playbooks/design-craft.md](playbooks/design-craft.md) | Steps 3, 4 and 8: hierarchy, type, colour, spacing, UX copy, forms, responsive, AI-UI anti-patterns, audit and polish | Impeccable, Web Interface Guidelines |
| [playbooks/react-engineering.md](playbooks/react-engineering.md) | Step 4: waterfalls, bundle size, server boundary, caching, re-renders, composition, React 19, shadcn/ui, View Transitions, React Native | Vercel agent skills, shadcn/ui |
| [playbooks/motion.md](playbooks/motion.md) | Step 5: when to animate, picking the tool, timing and easing, UI recipes, GSAP, performance, reduced motion | GSAP skills, transitions.dev |
| [playbooks/browser-qa.md](playbooks/browser-qa.md) | Step 7: servers, driving the browser, screenshots, console, keyboard, preferences, the verification loop | playwright-cli, webapp-testing |

When two playbooks disagree: on public pages (Persuade), `art-direction.md` decides the look; on product screens (Operate and Read), `design-craft.md` does. Accessibility and performance rules beat both.

## 1. Size the task

| Size | Examples | Run |
|---|---|---|
| **Tiny** | tweak a colour, fix one bug, rename a prop | Steps 2, 4, 7 (briefly) |
| **Standard** | a component, a form, one page, add tests | Every step |
| **Large** | a full site, a redesign, a design system, a new app | Every step, and write the plan (step 2) for the user before building |

Match ceremony to size. A one-line fix does not get a design brief.

## 2. Understand before you touch anything

- **Read the project first**: framework, router, styling system (Tailwind, CSS Modules, vanilla), component library, existing tokens, fonts, icon set, test runner, linter, package manager. *The project's conventions beat your preferences and every skill's defaults.*
- **Vue, Svelte, Angular, Three.js or React Native?** Use that framework pack's skills for framework code (see the framework table in [references/routing.md](references/routing.md)). Everything else in this workflow still applies.
- **Reference site or brand given?** Run `extract-design` on it and build on the extracted tokens.
- **Missing a fact that changes the design?** (audience, primary action, real content, brand constraints) Ask one short question. Otherwise assume, write the assumption down, and keep moving.

## 3. Direction (visual work only)

1. `design-taste-frontend` picks the direction: idea, composition, type, palette, imagery. Follow its house rules.
2. `impeccable` shapes the UX and craft rules: hierarchy, type scale, colour, spacing, layout.
3. No taste skill available? Use `frontend-design`, and in every case read [playbooks/art-direction.md](playbooks/art-direction.md) and [playbooks/design-craft.md](playbooks/design-craft.md).
4. Write a 6-line brief before you code and show it to the user on Large tasks:
   `Purpose · Audience · Tone · Type pair · Palette (as tokens) · Signature moment`

## 4. Build

- **Tokens first** (CSS custom properties or the Tailwind theme): colour, type scale, spacing, radius, shadow, motion durations and easings. Then primitives, then composed components, then pages.
- **React / Next.js**: follow `vercel-react-best-practices` (data fetching, bundle size, re-renders, server vs client) and `vercel-composition-patterns` (compound components, no prop explosions).
- **Component library**: if the project uses shadcn/ui, or you are free to choose, follow the `shadcn` skill. Re-theme to the tokens; never ship stock styling.
- **Every component passes [references/component-checklist.md](references/component-checklist.md)**: all states, all sizes, keyboard, screen reader, long content, empty, error and loading. This is the "every detail" rule and it is not optional.
- Use semantic HTML before ARIA, real buttons and links, and visible labels.
- React and Next.js rules, ordered by impact, are in [playbooks/react-engineering.md](playbooks/react-engineering.md).

## 5. Motion (only where it helps the content)

- **One or two signature moments** per page. Everything else stays calm.
- React or Next.js signature moments: an animated component from React Bits (see [references/react-bits.md](references/react-bits.md), or the `react-bits` skill if it is installed), re-themed to the tokens.
- Choreography, timelines and scroll: `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, plus `gsap-react` in React or `gsap-frameworks` in Vue and Svelte. Keep it at 60fps with `gsap-performance`.
- UI micro-transitions (modals, dropdowns, tabs, toasts, accordions, page transitions): `transitions-dev`. Then tune *all* motion against the motion tokens with `transitions-polish`.
- Always respect `prefers-reduced-motion`. Lazy-load heavy WebGL or canvas effects, give them a static fallback, and keep them out of the LCP element.
- Timing, easing, recipes and GSAP pitfalls: [playbooks/motion.md](playbooks/motion.md).

## 6. Test

Use `frontend-testing` for strategy and recipes, `tdd` for test-first work on logic and bug fixes, `systematic-debugging` when something fails for a reason you can't name, and `frontend-qa` to hunt edge cases in the browser before you call a Standard or Large task done. At minimum:
- **Component tests** for logic and states (Vitest or Jest with Testing Library, queried by role).
- **An end-to-end test** for each critical user flow (Playwright).
- **An automated accessibility scan** on every page you built (axe).
- **Run the tests.** Report real results. Never say tests pass without running them.

If the project has no test setup and the task is Standard or Large, propose adding one; set it up when the user agrees, or when they asked for tests.

## 7. Verify in a real browser

Use `playwright-cli` (or `webapp-testing` when you need a scripted server lifecycle). The full loop, with commands, is in [playbooks/browser-qa.md](playbooks/browser-qa.md).
1. Start the dev server and open every page you touched.
2. Screenshot at **1440 × 900**, **768 × 1024** and **375 × 812**. Look at every screenshot yourself.
3. Read the console: **zero errors, zero hydration warnings**.
4. Tab through the page: visible focus, logical order, nothing trapped.
5. Check reduced motion, and dark mode if the project supports it.
6. Fix what looks wrong, then shoot again. Screenshots are evidence, not decoration.

## 8. Audit and report

1. Run `impeccable` audit (or critique) and `web-design-guidelines` on the result; without them, run the audit procedure in [playbooks/design-craft.md](playbooks/design-craft.md). On Standard and Large tasks also run `web-quality-audit` (accessibility, Core Web Vitals, SEO, best practices). Fix what they flag.
2. Check [references/quality-gates.md](references/quality-gates.md): accessibility, performance, responsive, SEO basics, code health.
3. Follow `verification-before-completion`: every claim in the report needs evidence you produced in this session.
4. Report to the user in this shape:
   - **Built**: what changed, file by file in one line each
   - **Skills used**: which skills drove which decisions
   - **Verified**: the tests you ran with their results, the screenshots you took, the console state
   - **Open**: anything left, with the reason. Be honest about gaps.

## When skills disagree

Apply this order, top wins:
1. The user's explicit instructions
2. The project's existing design system and code conventions
3. Accessibility and performance rules (WCAG 2.2 AA, Core Web Vitals)
4. Art direction: `design-taste-frontend`
5. UX craft and hierarchy: `impeccable`
6. Micro-motion timing: transitions tokens. Choreography: GSAP.
7. Everyone's defaults

## Non-negotiables

- No layout shift from fonts, images or late content. Reserve space.
- Every interactive element is reachable by keyboard and has a visible focus style and an accessible name.
- Text contrast is at least 4.5:1 (3:1 for large text and UI parts).
- No horizontal scroll at 320 px wide.
- No placeholder text, lorem ipsum, broken links or console errors in delivered work.
- Don't add dependencies without saying why; prefer what the project already has.
- Don't claim something works until you have run it or seen it.
