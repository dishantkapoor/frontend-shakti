# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-11-30

### Added
- `shakti` orchestrator skill: an 8-step workflow, a routing table, a per-component checklist and quality gates.
- Five universal playbooks inside `shakti` (art direction, design craft, React engineering, motion, browser QA) that distil the lessons of every skill in the registry, so Shakti works even when the specialists aren't installed.
- Project logo.
- `frontend-testing` skill: strategy plus recipes for Vitest, Testing Library, MSW, Playwright, axe, visual regression and CI.
- A registry of 78 skills from 22 upstream repos, grouped into packs: core, design, engineering, motion, quality, testing, and opt-in packs for Vue, Svelte, Angular, Three.js, React Native / Expo and desktop apps.
- Skill atlas: every install, update and remove writes `shakti/ATLAS.md`, a token-costed map of every installed skill and its reference files; `shakti atlas` rebuilds it on demand.
- Task recipes and a context budget in `shakti`, so the agent opens only the files each step needs.
- `frontend-qa` skill: exploratory edge-case testing with a 195-case catalogue, charters, evidence-first bug reports and regression tests. Uses agent-browser (with its dogfood guide) or playwright-cli.
- `agent-browser` in the default install, and Vercel's `agent-desktop` in an opt-in `desktop` pack.
- Framework detection: `install` adds the matching framework pack when `./package.json` uses Vue, Nuxt, Svelte, Angular, Three.js, Expo, React Native, Electron or Tauri (`--no-detect` to skip).
- CLI commands: `install`, `update`, `list`, `status`, `remove`, `autoupdate`.
- Support for Claude Code, OpenAI Codex, Cursor and the universal `.agents/skills` folder, globally or per project.
- A live registry loaded from GitHub, with the bundled copy as a fallback.
- Lock file with the commit SHA and content hash of each skill; updates skip repos that haven't changed.
- Safety: never overwrites skills installed by other tools without `--force`, keeps backups, guards against path traversal.
- A weekly upstream health check in CI.
