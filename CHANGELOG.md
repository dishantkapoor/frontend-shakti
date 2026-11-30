# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-11-30

### Added
- `shakti` orchestrator skill: an 8-step workflow, a routing table, a per-component checklist and quality gates.
- Five universal playbooks inside `shakti` (art direction, design craft, React engineering, motion, browser QA) that distil the lessons of every skill in the registry, so Shakti works even when the specialists aren't installed.
- Project logo.
- `frontend-testing` skill: strategy plus recipes for Vitest, Testing Library, MSW, Playwright, axe, visual regression and CI.
- A registry of 76 skills from 21 upstream repos, grouped into packs: core, design, engineering, motion, quality, testing, and opt-in framework packs for Vue, Svelte, Angular, Three.js and React Native / Expo.
- Framework detection: `install` adds the matching framework pack when `./package.json` uses Vue, Nuxt, Svelte, Angular, Three.js, Expo or React Native (`--no-detect` to skip).
- CLI commands: `install`, `update`, `list`, `status`, `remove`, `autoupdate`.
- Support for Claude Code, OpenAI Codex, Cursor and the universal `.agents/skills` folder, globally or per project.
- A live registry loaded from GitHub, with the bundled copy as a fallback.
- Lock file with the commit SHA and content hash of each skill; updates skip repos that haven't changed.
- Safety: never overwrites skills installed by other tools without `--force`, keeps backups, guards against path traversal.
- A weekly upstream health check in CI.
