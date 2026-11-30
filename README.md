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

1. **One command installs everything**: 25 skills from 9 upstream repos, always fetched from the original authors.
2. **One master skill orchestrates them.** The `shakti` skill gives your agent a clear workflow, a routing table, a per-component checklist and quality gates, so it checks every state of every component and doesn't stop at "it renders".
3. **It learned from every skill.** Shakti carries five built-in playbooks that distil the core lessons of all 25 skills into one universal baseline. Even with nothing else installed, your agent knows the numbers, the rules and the mistakes to avoid.
4. **It stays current.** The skill list is loaded live from this repo, and `update` pulls the latest version of every skill. Turn on auto-update and it happens daily in the background.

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

| Pack | Skill | From | License |
|---|---|---|---|
| **core** | `shakti` (orchestrator + 5 universal playbooks) | this repo | MIT |
| **core · testing** | `frontend-testing` | this repo | MIT |
| **core · design** | `design-taste-frontend` | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | MIT |
| | `impeccable` | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Apache-2.0 |
| | `frontend-design` | [anthropics/skills](https://github.com/anthropics/skills) | Apache-2.0 |
| | `extract-design` | [Manavarya09/design-extract](https://github.com/Manavarya09/design-extract) | MIT |
| | `web-design-guidelines` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | MIT |
| **core · engineering** | `vercel-react-best-practices` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | MIT |
| | `vercel-composition-patterns` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | MIT |
| | `shadcn` | [shadcn-ui/ui](https://github.com/shadcn-ui/ui) | MIT |
| **core · motion** | `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-utils`, `gsap-react`, `gsap-frameworks`, `gsap-performance` | [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | MIT |
| | `transitions-dev`, `transitions-polish` | [Jakubantalik/transitions.dev](https://github.com/Jakubantalik/transitions.dev) | [Custom](https://github.com/Jakubantalik/transitions.dev/blob/main/LICENSE) |
| **core · testing** | `playwright-cli` | [microsoft/playwright-cli](https://github.com/microsoft/playwright-cli) | Apache-2.0 |
| | `webapp-testing` | [anthropics/skills](https://github.com/anthropics/skills) | Apache-2.0 |
| **motion** (optional) | `transitions-ui-generation` | [Jakubantalik/transitions.dev](https://github.com/Jakubantalik/transitions.dev) | Custom |
| **motion · engineering** (optional) | `vercel-react-view-transitions` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | MIT |
| **mobile** (optional) | `vercel-react-native-skills` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | MIT |

Run `npx frontend-shakti list` for the live list.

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

| Option | Meaning |
|---|---|
| `-a, --agent` | `claude` (default), `codex`, `cursor`, `agents` (the universal `.agents/skills`), or `all` |
| `-p, --project` | Install into the current project instead of your home folder |
| `--dir <path>` | Install into any folder |
| `--pack <list>` | `core` (default), `design`, `engineering`, `motion`, `testing`, `mobile`, `all` |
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

frontend-shakti stands on the work of the people who wrote these skills. Thank you to [GreenSock](https://github.com/greensock), [pbakaus](https://github.com/pbakaus) (Impeccable), [Leonxlnx](https://github.com/Leonxlnx) (Taste Skill), [Anthropic](https://github.com/anthropics), [Vercel](https://github.com/vercel-labs), [shadcn](https://github.com/shadcn-ui), [Microsoft Playwright](https://github.com/microsoft/playwright-cli), [Jakubantalik](https://github.com/Jakubantalik) (transitions.dev), [Manavarya09](https://github.com/Manavarya09) (designlang) and [DavidHDev](https://github.com/DavidHDev) (React Bits). Each skill is installed from its own repository under its own licence. Please star the originals.

## License

[MIT](LICENSE) for this project's code and its two bundled skills (`shakti`, `frontend-testing`). Third-party skills keep their own licences, listed above.
