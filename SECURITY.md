# Security

## What frontend-shakti does on your machine

- Downloads skill folders from the GitHub repos listed in [`registry/skills.json`](registry/skills.json), and nothing else.
- Writes only inside the skills folder you chose (for example `~/.claude/skills`) and `~/.shakti/` (backups and a short-lived update lock).
- With `autoupdate on`, adds one `SessionStart` hook to `~/.claude/settings.json`, after backing the file up. `autoupdate off` removes it.
- Never runs code from the skills it downloads. Your agent may run a skill's scripts later, as that skill instructs.

## Built-in safeguards

- **No dependencies and no install scripts.** Nothing runs when you `npm install` the package.
- **Validated registry.** Skill names, repo names, refs and paths are checked before use; absolute paths, `..` segments and odd repo strings are rejected. The live registry is capped at 2 MB.
- **Bounded downloads.** Snapshots come only from `codeload.github.com`, are capped at 300 MB compressed and 512 MB unpacked (zip-bomb protection), and time out after two minutes.
- **Safe extraction.** Every file is checked to stay inside its skill folder; symlinks and hard links are skipped; file modes are limited to 644 or 755.
- **No surprises on disk.** Skills installed by other tools are never overwritten without `--force`, and a backup is kept when they are. `remove` only deletes what shakti installed.
- **Tokens stay with GitHub.** `GITHUB_TOKEN`, if set, is sent only to `api.github.com` and `codeload.github.com`.
- **Hardened CI.** GitHub Actions are pinned to commit SHAs, run with read-only tokens by default and without persisted credentials, and are kept current by Dependabot. Releases are published from CI with npm provenance after tests and `npm audit` pass.

## Things to know

Skills are instructions and scripts that your AI agent follows. Installing one is like installing a dependency: you trust its author. Every source in the registry is the author's own repository, and changes to the registry are reviewed. You can read any skill before using it in your skills folder, and pin a source to a tag or commit by editing `ref` in your own fork.

## Reporting a vulnerability

Please don't open a public issue. Use GitHub's private vulnerability reporting on this repository (Security → Report a vulnerability). We aim to reply within 72 hours.

If you find a problem in a third-party skill, report it to that skill's repository as well.
