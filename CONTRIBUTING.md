# Contributing to frontend-shakti

Thanks for helping. There are three kinds of contribution, from quickest to biggest.

## 1. Add or fix a skill in the registry

Every skill is one entry in [`registry/skills.json`](registry/skills.json). Changes reach every user on their next `update`, with no npm release needed.

**What makes a good candidate**
- It is useful for frontend work that many people do.
- It is published by its author in a public GitHub repo, in the Agent Skills format (a folder with a `SKILL.md` that has `name` and `description` frontmatter).
- Its licence allows people to install and use it.
- It is maintained, and isn't a copy or fork of a skill already in the registry.

**Steps**
1. If the repo is new to the registry, add it under `sources`:
   ```json
   "my-source": { "type": "github", "repo": "owner/repo", "ref": "main", "license": "MIT", "homepage": "https://…" }
   ```
2. Add the skill under `skills`:
   ```json
   {
     "name": "exact-name-from-its-SKILL.md-frontmatter",
     "source": "my-source",
     "path": "skills/folder-in-the-repo",
     "role": "what job it does (see skills/shakti/references/routing.md)",
     "packs": ["core", "design"],
     "default": true,
     "summary": "One sentence, under 110 characters."
   }
   ```
   - `default: true` puts it in the default install. Be conservative: only skills most users need.
   - If the repo ships per-agent variants, add `"paths": { "claude": ".claude/skills/x", "cursor": ".cursor/skills/x" }`.
3. If the skill fills a role, add it to [`skills/shakti/references/routing.md`](skills/shakti/references/routing.md) so the orchestrator knows when to use it.
4. Run the checks:
   ```bash
   npm test
   npm run check:registry
   node bin/shakti.js install --dir /tmp/shakti-try --only your-skill
   ```
5. Open a pull request saying what the skill adds that the registry doesn't already cover.

## 2. Improve the bundled skills

`skills/shakti` (the orchestrator) and `skills/frontend-testing` are written here. Guidelines:
- Keep `SKILL.md` short and procedural. Put long reference material in `references/`.
- Every rule should change what the agent does. Delete anything that is just nice to know.
- Code samples must be correct for current library versions. Say which version you checked.
- Test a change by installing it (`node bin/shakti.js install --dir …`) and running a real task with your agent.

## 3. Work on the CLI

- Node.js 18.17+, ES modules, **no runtime dependencies**. Please keep it that way.
- `npm test` runs offline; tests inject a fake fetcher (see `test/installer.test.js`).
- Anything that writes to disk must be safe to re-run, must never touch files shakti didn't create (unless `--force` is passed), and must keep backups when it replaces something.

## Releasing (maintainers)

1. Update `CHANGELOG.md` and bump the version: `npm version minor` (or `patch` / `major`).
2. `git push --follow-tags`. The `release` workflow publishes to npm with provenance when a `v*` tag is pushed.

## Code of conduct

Be kind, assume good intent, and keep discussion about the work. Harassment of any kind isn't tolerated; maintainers may remove comments or contributors that break this.
