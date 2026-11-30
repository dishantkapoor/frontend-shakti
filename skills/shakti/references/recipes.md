# Recipes: the shortest path through the skills

Each recipe is the minimum set of things to read, in order, for a common task. Resolve every "→ topic" through [../ATLAS.md](../ATLAS.md): open the skill's entry file, then only the reference file whose name matches the topic. If a skill isn't installed, use the playbook named in brackets.

Budgets assume a Standard task. Tiny tasks skip straight to the checklist line.

## Landing page or marketing site
1. `design-taste-frontend` entry → the direction or section blueprint for this kind of page [playbooks/art-direction.md §1–3, §8]
2. `ui-ux-pro-max` → palette and font pairing for the product type (run its search script; don't read its data files)
3. `impeccable` → typography and colour references [playbooks/design-craft.md §3–4]
4. Build with `tailwind-design-system` or `shadcn` entry, whichever the project uses
5. One signature moment: `gsap-scrolltrigger` or a React Bits component [playbooks/motion.md §1, §5]
6. Verify: [playbooks/browser-qa.md §9], then `web-quality-audit`, then `frontend-qa` charters for the main CTA flow
Checklist: `references/component-checklist.md`, `references/quality-gates.md`

## Dashboard or app screen
1. `impeccable` → layout and hierarchy for product UI [playbooks/design-craft.md §1–2, §5]
2. `shadcn` entry → `info --json`, then `docs <component>` for each component you use
3. `vercel-react-best-practices` → data fetching and re-render rules [playbooks/react-engineering.md §1, §4–5]
4. `react-state-management` only if state is shared across distant components
5. Tables and lists: edge-case catalogue §4 in `frontend-qa`
6. Test with `frontend-testing` (component tests for each state), verify with [playbooks/browser-qa.md §9]

## Form or multi-step flow
1. [playbooks/design-craft.md §6–7] for copy, validation timing and error placement
2. `shadcn` → form and field docs, or the project's form library docs
3. `tdd` for validation logic
4. `frontend-qa` → catalogue §1 (text input), §2 (numbers and dates), §3 (forms), §6 (auth) if logged in
5. `accessibility` → forms and errors

## Animation or interaction polish
1. [playbooks/motion.md §1–3]: decide whether it should move, then pick the tool
2. `gsap-core` entry, then only the GSAP skill for the job: `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, and `gsap-react` or `gsap-frameworks` for the stack
3. Micro-transitions: `transitions-dev` → the one recipe file for the component (dropdown, modal, toast…)
4. `transitions-polish` on everything that moves; `gsap-performance` if anything janks

## Accessibility fix or audit
1. `accessibility` entry → the area that's failing
2. `frontend-testing` → `references/accessibility-testing.md` to lock it in with axe
3. `frontend-qa` → catalogue §9 (accessibility and input methods) and §10 (preferences)

## Slow page or Core Web Vitals
1. Measure first: `core-web-vitals` entry (field data and traces), not guesses
2. `performance` → the bottleneck you measured (images, fonts, JS, caching)
3. React or Next.js: `vercel-react-best-practices` → bundle and waterfall rules [playbooks/react-engineering.md §1–2]
4. Re-measure and report before/after numbers

## Adding tests to an existing feature
1. `frontend-testing` entry → decide the layers, then the one recipe file you need
2. `tdd` for new logic or any bug fix
3. `frontend-qa` → a short charter on the feature to find what the tests should cover
4. `verification-before-completion` before reporting

## "QA this" / "is it ready to ship?"
1. `frontend-qa` entry → map, rank, charters
2. Driver: `agent-browser` (load its `dogfood` guide from the CLI) or `playwright-cli`
3. `references/edge-cases.md` → only the categories that fit each surface
4. `web-quality-audit` for the Lighthouse-style pass
5. Regression tests for P0/P1 with `frontend-testing`

## Bug report from a user
1. `systematic-debugging` entry: reproduce before touching code
2. Reproduce in the browser [playbooks/browser-qa.md §3–6]
3. `tdd`: a failing test first, then the fix
4. `frontend-qa` → the catalogue category the bug belongs to, to find its siblings

## Vue, Svelte, Angular, Three.js, Expo or desktop
Use the framework pack's entry skill in place of the React skills in any recipe above (see the framework table in `routing.md`). Design, motion, quality and QA steps stay the same.
