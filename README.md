<div align="center">

<img src="https://raw.githubusercontent.com/dishantkapoor/frontend-shakti/main/assets/logo.svg" alt="frontend-shakti logo: a lightning bolt" width="128" height="128">

# frontend-shakti

**One install. Every frontend superpower.**

A master skill for AI coding agents. It installs the best open-source frontend skills straight from their original authors and teaches your agent to use them together as one workflow: art direction, design craft, React and Next.js, shadcn/ui, GSAP, transitions, testing and real-browser QA.

[![npm](https://img.shields.io/npm/v/frontend-shakti?color=7c3aed)](https://www.npmjs.com/package/frontend-shakti)
[![CI](https://github.com/dishantkapoor/frontend-shakti/actions/workflows/ci.yml/badge.svg)](https://github.com/dishantkapoor/frontend-shakti/actions/workflows/ci.yml)
[![Registry health](https://github.com/dishantkapoor/frontend-shakti/actions/workflows/registry-health.yml/badge.svg)](https://github.com/dishantkapoor/frontend-shakti/actions/workflows/registry-health.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

```bash
npx frontend-shakti install
```

</div>

---

## Why

Great frontend skills exist, but they're scattered across a dozen repos. Each one knows its own corner: typography, GSAP, accessibility, testing. Nobody tells the agent **which skill to use when, in what order, and what "done" means.**

*Shakti* (Sanskrit: power) fixes both problems:

1. **One command installs everything**: 78 skills from 22 upstream repos (design, React, Tailwind, motion, accessibility, performance, testing, browser and desktop automation, plus Vue, Svelte, Angular, Three.js and Expo packs), always fetched from the original authors.
2. **One master skill orchestrates them.** The `shakti` skill gives your agent a clear workflow, a routing table, a per-component checklist and quality gates, so it checks every state of every component and doesn't stop at "it renders".
3. **It learned from every skill.** Shakti carries five built-in playbooks that distil the core lessons of the specialist skills into one universal baseline. Even with nothing else installed, your agent knows the numbers, the rules and the mistakes to avoid.
4. **It uses them efficiently.** Every install writes a **skill atlas**: a one-file map of what's installed, what each skill is for, what it costs in tokens and which reference file holds which topic. Shakti reads that map, follows task recipes and a context budget, and opens only the two or three files a step needs: about 5k tokens of map instead of roughly 925k of skill text.
5. **It hunts edge cases.** The bundled `frontend-qa` skill drives a real browser through a 195-case catalogue and reports every bug with repro steps and evidence.
6. **It stays current.** The skill list is loaded live from this repo, and `update` pulls the latest version of every skill. Turn on auto-update and it happens daily in the background.

## Quick start

```bash
# Claude Code (default), installed in your home folder so every project gets it
npx frontend-shakti install

# Then open a new agent session and ask for anything frontend:
#   "Build a landing page for my coffee subscription app"
#   "Add tests to the checkout form"
#   "Audit this dashboard and fix what's wrong"
```

Other agents and options:

```bash
npx frontend-shakti install --agent claude,cursor,codex   # several agents at once
npx frontend-shakti install --project                     # into ./.claude/skills of this repo, to share with your team
npx frontend-shakti install --pack all                    # everything, including the optional skills
npx frontend-shakti install --pack testing                # just the testing pack (+ shakti)
npx frontend-shakti autoupdate on                         # refresh daily when Claude Code starts
```

Requires Node.js 18.17 or newer. It has no dependencies and doesn't need git.

## What your agent gets

### 🧠 The orchestrator: `shakti`

The master skill, written for this project. On every frontend task the agent:

| Step | What happens | Skills it calls on |
|---|---|---|
| 0. Know its powers | Maps installed skills to roles, uses fallbacks for missing ones | — |
| 1. Size the task | Tiny, Standard or Large, so ceremony matches the job | — |
| 2. Understand | Reads the codebase conventions first; extracts reference designs | `extract-design` |
| 3. Direction | Picks an art direction, writes a 6-line brief | `design-taste-frontend`, `impeccable`, `frontend-design` |
| 4. Build | Tokens → primitives → components → pages, with **every component checked against a 40+ point checklist** | `vercel-react-best-practices`, `vercel-composition-patterns`, `shadcn` |
| 5. Motion | One or two signature moments; micro-transitions tuned to tokens | `gsap-*`, `transitions-dev`, `transitions-polish`, React Bits |
| 6. Test | Component, e2e and accessibility tests, **actually run** | `frontend-testing`, `playwright-cli` |
| 7. Verify | Real-browser screenshots at 3 sizes, console, keyboard, reduced motion | `playwright-cli`, `webapp-testing` |
| 8. Audit and report | Design audit, quality gates, an honest report | `impeccable`, `web-design-guidelines` |

When two skills disagree, a clear order decides: user → project conventions → accessibility and performance → art direction → craft → motion tokens → defaults.

### 📚 The universal playbooks

Shakti studied every skill it installs and rewrote the lessons as five playbooks, in its own words, with credit to each source. When a specialist skill is installed, the agent follows it. When it isn't, the playbook covers the same ground.

| Playbook | What it teaches | Learned from |
|---|---|---|
| [Art direction](skills/shakti/playbooks/art-direction.md) | Choosing a direction, 20+ slop patterns with fixes, type pairings by register, palette families, layout as screens, hero types, landing-page blueprints, matching a reference site | taste-skill, frontend-design, designlang |
| [Design craft](skills/shakti/playbooks/design-craft.md) | Design modes, hierarchy, type and font loading, OKLCH colour, dark mode, spacing, UX copy, forms, responsive, 26 AI-UI anti-patterns, a scored audit and a polish procedure | Impeccable, Web Interface Guidelines |
| [React engineering](skills/shakti/playbooks/react-engineering.md) | Waterfalls, bundle size, Server Action security, caching in Next.js 15+, re-renders, composition, React 19 APIs, shadcn/ui, View Transitions, React Native | Vercel agent skills, shadcn/ui |
| [Motion](skills/shakti/playbooks/motion.md) | When to animate, picking the tool, timing and easing rules, UI recipes, GSAP and ScrollTrigger pitfalls, framework cleanup, performance, reduced motion | GSAP skills, transitions.dev |
| [Browser QA](skills/shakti/playbooks/browser-qa.md) | Reusing dev servers, driving the browser, screenshots you actually review, console and network, keyboard, dark mode, forcing error states, the verification loop | playwright-cli, webapp-testing |

### 📦 The skills it installs

Picked by benchmarking the most-installed and best-maintained frontend skills in the ecosystem, preferring official skills from the framework teams (Angular, Svelte, Vue, Expo, shadcn, GSAP, Vercel, Microsoft, Google's Addy Osmani). Each one is fetched from its author's repository and keeps its author's licence (`npx frontend-shakti list` shows it).

**78 skills** (75 from 22 upstream repos, plus 3 written here). **36** install by default; framework packs are opt-in and added automatically when your `package.json` uses that framework.

<details open>
<summary><b>design</b> (8) — Art direction, UX craft rules, design intelligence, design-system extraction, interface guidelines.</summary>

| Skill | What it does | From | Default |
|---|---|---|---|
| `design-taste-frontend` | Anti-slop art direction: researched directions for type, palette, layout and imagery. | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | ✓ |
| `impeccable` | Design craft rules plus audit, critique and polish commands for hierarchy, type, colour, spacing and a11y. | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | ✓ |
| `frontend-design` | Anthropic's distinctive, production-grade interface guidance. | [anthropics/skills](https://github.com/anthropics/skills) | ✓ |
| `extract-design` | Extract a reference site's design language into tokens, Tailwind, shadcn and CSS variables. | [Manavarya09/design-extract](https://github.com/Manavarya09/design-extract) | ✓ |
| `web-design-guidelines` | Review UI code against the Web Interface Guidelines (accessibility, performance, UX). | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | ✓ |
| `ui-ux-pro-max` | Searchable design data: styles, palettes and font pairings by product type, UX rules and per-stack guidance. | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | ✓ |
| `design-system` | Token architecture and component specs for building a design system. | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) |  |
| `ui-styling` | Accessible UI styling with shadcn/ui and Tailwind CSS, including theming and dark mode. | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) |  |

</details>

<details open>
<summary><b>engineering</b> (9) — React / Next.js, component architecture, shadcn/ui, Tailwind CSS, state, build tooling.</summary>

| Skill | What it does | From | Default |
|---|---|---|---|
| `vercel-react-best-practices` | Prioritised React and Next.js performance rules from Vercel Engineering. | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | ✓ |
| `vercel-composition-patterns` | React component composition patterns that scale. | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | ✓ |
| `shadcn` | Official shadcn/ui skill: components, registries, theming, CLI. | [shadcn-ui/ui](https://github.com/shadcn-ui/ui) | ✓ |
| `vercel-react-view-transitions` | React View Transitions for route and state changes. | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) |  |
| `tailwind-design-system` | Tailwind CSS v4 design systems: CSS-first @theme tokens, component variants, dark mode, migration from v3. | [wshobson/agents](https://github.com/wshobson/agents) | ✓ |
| `nextjs-app-router-patterns` | Next.js App Router patterns: layouts, Server Components, streaming, route handlers, Server Actions. | [wshobson/agents](https://github.com/wshobson/agents) | ✓ |
| `react-state-management` | Choosing and using React state: local, context, Zustand, Redux Toolkit, Jotai, TanStack Query. | [wshobson/agents](https://github.com/wshobson/agents) |  |
| `vite` | Vite config, plugins, SSR and library mode, by Anthony Fu. | [antfu/skills](https://github.com/antfu/skills) |  |
| `deploy-to-vercel` | Deploy a frontend to Vercel and share a preview URL. | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) |  |

</details>

<details open>
<summary><b>motion</b> (11) — GSAP, CSS transitions, motion tokens, View Transitions.</summary>

| Skill | What it does | From | Default |
|---|---|---|---|
| `gsap-core` | GSAP core API: tweens, easing, stagger, matchMedia and reduced motion. | [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | ✓ |
| `gsap-timeline` | GSAP timelines and sequencing. | [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | ✓ |
| `gsap-scrolltrigger` | Scroll-driven animation, pinning and scrub. | [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | ✓ |
| `gsap-plugins` | Flip, SplitText, Draggable, ScrollSmoother, SVG and physics plugins. | [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | ✓ |
| `gsap-utils` | gsap.utils helpers: clamp, mapRange, snap, wrap, toArray. | [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | ✓ |
| `gsap-react` | GSAP in React and Next.js: useGSAP, refs, cleanup. | [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | ✓ |
| `gsap-frameworks` | GSAP in Vue, Nuxt, Svelte and SvelteKit. | [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | ✓ |
| `gsap-performance` | 60fps animation: transforms, batching, avoiding layout thrash. | [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | ✓ |
| `transitions-dev` | Production CSS transitions for modals, dropdowns, tabs, toasts, page transitions and more. | [Jakubantalik/transitions.dev](https://github.com/Jakubantalik/transitions.dev) | ✓ |
| `transitions-polish` | Tune existing motion against duration, distance, scale, blur and easing tokens. | [Jakubantalik/transitions.dev](https://github.com/Jakubantalik/transitions.dev) | ✓ |
| `transitions-ui-generation` | "AI is generating this" reveal animations for UI, headlines and images. | [Jakubantalik/transitions.dev](https://github.com/Jakubantalik/transitions.dev) |  |

</details>

<details open>
<summary><b>quality</b> (6) — Accessibility, Core Web Vitals, performance, SEO and Lighthouse-style audits.</summary>

| Skill | What it does | From | Default |
|---|---|---|---|
| `web-quality-audit` | Lighthouse-style audit across performance, accessibility, SEO and best practices, with prioritised fixes. | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | ✓ |
| `accessibility` | WCAG audits and fixes: semantics, keyboard, screen readers, contrast, forms. | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | ✓ |
| `core-web-vitals` | Diagnose and fix LCP, INP and CLS using field data and traces. | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | ✓ |
| `performance` | Loading speed and runtime performance: resources, images, fonts, JavaScript cost, caching. | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | ✓ |
| `best-practices` | Security headers, modern APIs, browser compatibility and code-quality checks from Lighthouse. | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | ✓ |
| `seo` | Technical SEO for frontends: meta tags, structured data, crawlability, sitemaps. | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | ✓ |

</details>

<details open>
<summary><b>testing</b> (8) — Unit, component, end-to-end, accessibility and visual testing, TDD, debugging, real-browser QA.</summary>

| Skill | What it does | From | Default |
|---|---|---|---|
| `frontend-testing` | Test strategy and recipes: Vitest + Testing Library, MSW, Playwright e2e, axe accessibility, visual regression, CI. | this repo | ✓ |
| `frontend-qa` | Exploratory edge-case testing: a 150+ case catalogue, charters, a browser-driven hunt and a bug report with evidence. | this repo | ✓ |
| `playwright-cli` | Drive a real browser: navigate, click, screenshot, read console, write Playwright tests. | [microsoft/playwright-cli](https://github.com/microsoft/playwright-cli) | ✓ |
| `webapp-testing` | Test local web apps with Python Playwright scripts and server lifecycle management. | [anthropics/skills](https://github.com/anthropics/skills) | ✓ |
| `tdd` | Test-driven development loop (red, green, refactor) by Matt Pocock. | [mattpocock/skills](https://github.com/mattpocock/skills) | ✓ |
| `systematic-debugging` | Find the root cause before fixing: reproduce, isolate, hypothesise, verify. | [obra/superpowers](https://github.com/obra/superpowers) | ✓ |
| `verification-before-completion` | Run the checks and show the evidence before claiming work is done. | [obra/superpowers](https://github.com/obra/superpowers) | ✓ |
| `agent-browser` | Vercel's fast browser CLI for agents, with a built-in exploratory QA (dogfood) guide served by the CLI. | [vercel-labs/agent-browser](https://github.com/vercel-labs/agent-browser) | ✓ |

</details>

<details>
<summary><b>vue</b> (9) — Vue 3, Nuxt, Pinia, Vue Router, UnoCSS, VitePress. <i>opt-in</i></summary>

| Skill | What it does | From | Default |
|---|---|---|---|
| `vue-best-practices` | Vue 3 best practices: Composition API, reactivity, components, performance. | [vuejs-ai/skills](https://github.com/vuejs-ai/skills) |  |
| `vue-router-best-practices` | Vue Router patterns: typed routes, guards, lazy loading, data loading. | [vuejs-ai/skills](https://github.com/vuejs-ai/skills) |  |
| `vue-pinia-best-practices` | Pinia store design, composition stores, SSR and testing. | [vuejs-ai/skills](https://github.com/vuejs-ai/skills) |  |
| `vue-debug-guides` | Debugging guides for common Vue reactivity, rendering and hydration bugs. | [vuejs-ai/skills](https://github.com/vuejs-ai/skills) |  |
| `create-adaptable-composable` | Writing reusable Vue composables that accept refs, getters or plain values. | [vuejs-ai/skills](https://github.com/vuejs-ai/skills) |  |
| `nuxt` | Nuxt: file-based routing, server routes, modules, data fetching, deployment. By Anthony Fu. | [antfu/skills](https://github.com/antfu/skills) |  |
| `pinia` | Pinia reference from the official docs. By Anthony Fu. | [antfu/skills](https://github.com/antfu/skills) |  |
| `unocss` | UnoCSS atomic CSS engine: presets, rules, shortcuts. By Anthony Fu. | [antfu/skills](https://github.com/antfu/skills) |  |
| `vitepress` | VitePress docs sites: config, theming, Markdown extensions. By Anthony Fu. | [antfu/skills](https://github.com/antfu/skills) |  |

</details>

<details>
<summary><b>svelte</b> (2) — Svelte 5 and SvelteKit (official Svelte team skills). <i>opt-in</i></summary>

| Skill | What it does | From | Default |
|---|---|---|---|
| `svelte-code-writer` | Official: Svelte 5 docs lookup and an autofixer for .svelte and .svelte.ts files. | [sveltejs/ai-tools](https://github.com/sveltejs/ai-tools) |  |
| `svelte-core-bestpractices` | Official: Svelte 5 runes, reactivity and component best practices. | [sveltejs/ai-tools](https://github.com/sveltejs/ai-tools) |  |

</details>

<details>
<summary><b>angular</b> (2) — Angular v20+ (official Angular team skills). <i>opt-in</i></summary>

| Skill | What it does | From | Default |
|---|---|---|---|
| `angular-developer` | Official: modern Angular (v20+) code generation and architecture: signals, standalone components, control flow. | [angular/skills](https://github.com/angular/skills) |  |
| `angular-new-app` | Official: create a new Angular app with the Angular CLI and current defaults. | [angular/skills](https://github.com/angular/skills) |  |

</details>

<details>
<summary><b>3d</b> (13) — Three.js, React Three Fiber, shaders, post-processing, 3D performance. <i>opt-in</i></summary>

| Skill | What it does | From | Default |
|---|---|---|---|
| `threejs-fundamentals` | Three.js: Scenes, cameras, renderers, the render loop and resizing. | [cloudai-x/threejs-skills](https://github.com/cloudai-x/threejs-skills) |  |
| `threejs-geometry` | Three.js: Built-in and custom BufferGeometry, instancing. | [cloudai-x/threejs-skills](https://github.com/cloudai-x/threejs-skills) |  |
| `threejs-materials` | Three.js: PBR and other materials, when to use each. | [cloudai-x/threejs-skills](https://github.com/cloudai-x/threejs-skills) |  |
| `threejs-lighting` | Three.js: Lights, shadows and environment lighting. | [cloudai-x/threejs-skills](https://github.com/cloudai-x/threejs-skills) |  |
| `threejs-textures` | Three.js: Texture loading, colour space, UVs and compression. | [cloudai-x/threejs-skills](https://github.com/cloudai-x/threejs-skills) |  |
| `threejs-animation` | Three.js: Keyframe, skeletal and morph-target animation, AnimationMixer. | [cloudai-x/threejs-skills](https://github.com/cloudai-x/threejs-skills) |  |
| `threejs-loaders` | Three.js: GLTF, Draco, KTX2 and other loaders. | [cloudai-x/threejs-skills](https://github.com/cloudai-x/threejs-skills) |  |
| `threejs-shaders` | Three.js: ShaderMaterial, GLSL and custom effects. | [cloudai-x/threejs-skills](https://github.com/cloudai-x/threejs-skills) |  |
| `threejs-postprocessing` | Three.js: EffectComposer and post-processing passes. | [cloudai-x/threejs-skills](https://github.com/cloudai-x/threejs-skills) |  |
| `threejs-interaction` | Three.js: Raycasting, pointer events and controls. | [cloudai-x/threejs-skills](https://github.com/cloudai-x/threejs-skills) |  |
| `threejs-performance` | Three.js: Draw calls, instancing, LOD and profiling. | [cloudai-x/threejs-skills](https://github.com/cloudai-x/threejs-skills) |  |
| `threejs-react-three-fiber` | Three.js: Three.js in React with React Three Fiber and drei. | [cloudai-x/threejs-skills](https://github.com/cloudai-x/threejs-skills) |  |
| `threejs-asset-pipeline` | Three.js: Preparing, compressing and shipping 3D assets. | [cloudai-x/threejs-skills](https://github.com/cloudai-x/threejs-skills) |  |

</details>

<details>
<summary><b>mobile</b> (8) — React Native and Expo. <i>opt-in</i></summary>

| Skill | What it does | From | Default |
|---|---|---|---|
| `vercel-react-native-skills` | React Native and Expo best practices. | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) |  |
| `expo-overview` | Official: Expo overview and how its pieces fit together. | [expo/skills](https://github.com/expo/skills) |  |
| `expo-project-structure` | Official: how to structure an Expo app. | [expo/skills](https://github.com/expo/skills) |  |
| `expo-router` | Official: file-based navigation with Expo Router. | [expo/skills](https://github.com/expo/skills) |  |
| `expo-native-ui` | Official: native-feeling UI in Expo apps. | [expo/skills](https://github.com/expo/skills) |  |
| `expo-animation` | Official: animation in Expo with Reanimated and friends. | [expo/skills](https://github.com/expo/skills) |  |
| `expo-data-fetching` | Official: data fetching and caching in Expo apps. | [expo/skills](https://github.com/expo/skills) |  |
| `expo-design-system` | Official: building a design system for an Expo app. | [expo/skills](https://github.com/expo/skills) |  |

</details>

<details>
<summary><b>desktop</b> (1) — Desktop apps (Electron, Tauri, native) driven through OS accessibility trees. <i>opt-in</i></summary>

| Skill | What it does | From | Default |
|---|---|---|---|
| `agent-desktop` | Vercel's computer-use CLI: drive Electron, Tauri and native desktop apps through OS accessibility trees. | [vercel-labs/agent-desktop](https://github.com/vercel-labs/agent-desktop) |  |

</details>

Run `npx frontend-shakti list` for the live list. The table is generated from the registry with `node scripts/readme-table.js`.

### 🗺️ How Shakti uses 78 skills without drowning in them

Installing many skills is easy. Using them well is the hard part: an agent that reads everything runs out of context, and one that reads nothing ignores the skills you installed. Shakti solves this in four layers.

| Layer | What it does |
|---|---|
| **Skill atlas** (`shakti/ATLAS.md`) | Generated on every `install`, `update` and `remove` from the skills actually on disk, including ones you installed yourself. One line per skill: role, when to use it, entry size in tokens, and its most useful reference files with their titles and sizes. On a 59-skill install we measured it at about 5k tokens, against roughly 925k to read every skill in full. Rebuild it any time with `npx frontend-shakti atlas`. |
| **Recipes** (`references/recipes.md`) | The shortest reading path for common jobs (landing page, dashboard, form, animation, accessibility fix, slow page, adding tests, QA pass, bug report), naming the skill and the topic file for each step. |
| **Context budget** (in `SKILL.md`) | Route then drill; one skill per role; reading sized to the task; version-matched docs from tools (`agent-browser skills get`, `shadcn docs`, Next.js bundled docs) over memory; read once; hand wide QA and audit passes to a subagent. |
| **Playbooks** | When a specialist isn't installed, or the task is tiny, a few hundred lines of distilled rules replace thousands. |

### 🐞 The QA skill: `frontend-qa`

Written for this project. Where `frontend-testing` writes the tests you keep, `frontend-qa` finds the bugs nobody thought to test. It maps the app, ranks risk (money and data loss first), writes charters, then hunts through a **195-case edge-case catalogue** in 15 categories: hostile text input, numbers, dates and time zones, forms and double submits, lists and pagination, slow, failing and out-of-order networks, expired sessions, back/forward and deep links, 320px to ultrawide and 400% zoom, keyboard and screen readers, dark mode, RTL and locales, private mode and full storage, uploads, multi-tab races, memory leaks and frontend security checks. Every finding gets repro steps, evidence (screenshots, video, console and network lines) and a severity, and the P0/P1s become regression tests.

It drives the browser with [agent-browser](https://github.com/vercel-labs/agent-browser) (and its built-in `dogfood` guide), `playwright-cli`, or a short Playwright script, whichever is available. For Electron, Tauri and native desktop apps, the opt-in `desktop` pack adds Vercel's [agent-desktop](https://github.com/vercel-labs/agent-desktop), which works through the operating system's accessibility tree.

### 🧪 The testing skill: `frontend-testing`

Written for this project and bundled with it: test strategy (what to test, at which layer, and what to skip) plus copy-ready recipes for **Vitest + Testing Library + MSW**, **Playwright** end-to-end tests, **axe** accessibility scans, **visual regression** screenshots and **GitHub Actions** CI. It covers React, Next.js (including async server components), Vue and Svelte.

## How it works

```mermaid
flowchart LR
    A["npx frontend-shakti install"] --> B["Live registry<br/>(registry/skills.json on GitHub)"]
    B --> C{"For each upstream repo"}
    C --> D["Download one snapshot<br/>from codeload.github.com"]
    D --> E["Extract only the listed skill folders"]
    E --> F["~/.claude/skills/&lt;skill&gt;"]
    F --> G[".shakti-lock.json<br/>commit SHA + content hash per skill"]
    G -. "update: skip repos whose SHA hasn't moved" .-> C
```

- **Live registry.** The list of skills lives in [`registry/skills.json`](registry/skills.json) and is fetched from GitHub at run time. When a skill is added, moved or renamed, every user gets the change on their next `update`, with no npm release needed. If GitHub is unreachable, the copy bundled in the package is used.
- **Original sources.** Skills are downloaded from their authors' repos, so you always get the authors' latest work and this project never redistributes their files.
- **Smart updates.** Each repo is downloaded once per run. If its latest commit matches the lock file, nothing is downloaded at all.
- **Safe by default.**
  - It never overwrites a skill you installed some other way. It skips it and tells you; `--force` replaces it and keeps a backup in `~/.shakti/backups/`.
  - `remove` only ever deletes skills that shakti installed.
  - Archive paths are checked so nothing can be written outside the skill folder, and symlinks are skipped.
  - Registry entries are validated: safe names, safe relative paths, well-formed repo names.
- **Health-checked weekly.** A scheduled GitHub Action resolves every registry entry against its upstream repo and opens an issue if anything moved.

## Commands

| Command | What it does |
|---|---|
| `install` | Install `shakti` and the selected skills |
| `update` | Pull the latest version of every installed skill, plus any new skills added to your packs |
| `list` | Show every skill in the registry, grouped by pack, marking the installed ones |
| `status` (`doctor`) | Check installs, freshness, missing files and the tools the skills rely on |
| `remove <names…>` / `remove --all` | Remove skills shakti installed |
| `autoupdate on` / `off` | Add or remove a Claude Code `SessionStart` hook that refreshes skills in the background, at most once a day |
| `atlas` | Rebuild the skill atlas, for example after installing other skills by hand |

| Option | Meaning |
|---|---|
| `-a, --agent` | `claude` (default), `codex`, `cursor`, `agents` (the universal `.agents/skills`), or `all` |
| `-p, --project` | Install into the current project instead of your home folder |
| `--dir <path>` | Install into any folder |
| `--pack <list>` | `core` (default), `design`, `engineering`, `motion`, `quality`, `testing`, `vue`, `svelte`, `angular`, `3d`, `mobile`, `desktop`, `all` |
| `--no-detect` | Don't add framework packs detected from `./package.json` |
| `--only <list>` / `--skip <list>` | Pick or drop individual skills |
| `-f, --force` | Replace same-name skills installed by other tools (backup kept) |
| `--dry-run` | Show what would change |
| `--if-stale <24h>` | `update` only if the last update is older than this |
| `--offline` | Use the registry bundled in the package |

Where skills go:

| Agent | Global (default) | `--project` |
|---|---|---|
| Claude Code | `~/.claude/skills` | `.claude/skills` |
| OpenAI Codex | `~/.codex/skills` | `.agents/skills` |
| Cursor | `~/.cursor/skills` | `.cursor/skills` |
| Universal | `~/.agents/skills` | `.agents/skills` |

Set `GITHUB_TOKEN` to raise GitHub's API rate limit if you update very often.

## FAQ

**Does it replace the skills I already have?**
No. Same-name skills installed another way are left alone unless you pass `--force`, and then a backup is kept.

**Why not copy all the skills into this package?**
Copies go stale, and redistributing other people's work raises licence problems. Fetching from the source means you always get the authors' latest version, under their own licence.

**Is it only for Claude Code?**
No. The skills use the open Agent Skills format (`SKILL.md`), so they work in any agent that reads it. Auto-update via hooks is Claude Code only; elsewhere, run `npx frontend-shakti@latest update` yourself or on a schedule.

**Won't 36 skills crowd my agent's context?**
Agents load only each skill's one-line description up front, and the full skill only when a task needs it. On top of that, Shakti routes through the skill atlas and opens only the files a step needs. If you want a leaner setup, install a pack (`--pack testing`) or pick skills (`--only …` / `--skip …`).

**I use Vue (or Svelte, Angular, Three.js, Expo). Do I get those skills?**
Yes. Run `install` inside your project and the matching pack is added automatically, or ask for it: `--pack vue`.

**Will the agent run the whole 8-step process for a one-line fix?**
No. Step 1 sizes the task, so tiny fixes get a tiny process.

**A skill failed to install. What now?**
Run `npx frontend-shakti status`. An upstream repo may have moved a folder; the weekly health check catches this, and a registry fix reaches you on your next `update`.

## Contributing

New skill suggestions, registry fixes and improvements to the orchestrator are very welcome. See [CONTRIBUTING.md](CONTRIBUTING.md): adding a skill is a single JSON entry.

```bash
git clone https://github.com/dishantkapoor/frontend-shakti && cd frontend-shakti
npm test                 # unit and integration tests (offline)
npm run check:registry   # resolve every entry against the live upstream repos
node bin/shakti.js install --dir /tmp/shakti-try --pack all
```

## Credits

frontend-shakti stands on the work of the people who wrote these skills. Thank you to [GreenSock](https://github.com/greensock), [pbakaus](https://github.com/pbakaus) (Impeccable), [Leonxlnx](https://github.com/Leonxlnx) (Taste Skill), [Anthropic](https://github.com/anthropics), [Vercel](https://github.com/vercel-labs), [shadcn](https://github.com/shadcn-ui), [Microsoft Playwright](https://github.com/microsoft/playwright-cli), [Jakubantalik](https://github.com/Jakubantalik) (transitions.dev), [Manavarya09](https://github.com/Manavarya09) (designlang) [DavidHDev](https://github.com/DavidHDev) (React Bits), [addyosmani](https://github.com/addyosmani) (Web Quality), [nextlevelbuilder](https://github.com/nextlevelbuilder) (UI UX Pro Max), [wshobson](https://github.com/wshobson), [antfu](https://github.com/antfu), the [Vue](https://github.com/vuejs-ai), [Svelte](https://github.com/sveltejs), [Angular](https://github.com/angular) and [Expo](https://github.com/expo) teams, [CloudAI-X](https://github.com/cloudai-x) (Three.js), [mattpocock](https://github.com/mattpocock) and [obra](https://github.com/obra) (Superpowers). Each skill is installed from its own repository under its own licence. Please star the originals.

## License

[MIT](LICENSE) for this project's code and its two bundled skills (`shakti`, `frontend-testing`). Third-party skills keep their own licences, listed above.
