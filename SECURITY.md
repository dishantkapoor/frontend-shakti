# Security

## What frontend-shakti does on your machine

- Downloads skill folders from the GitHub repos listed in [`registry/skills.json`](registry/skills.json), and nothing else.
- Writes only inside the skills folder you chose (for example `~/.claude/skills`) and `~/.shakti/` (backups and a short-lived update lock).
- With `autoupdate on`, adds one `SessionStart` hook to `~/.claude/settings.json`, after backing the file up. `autoupdate off` removes it.
- Never runs code from the skills it downloads. Your agent may run a skill's scripts later, as that skill instructs.

## Things to know

Skills are instructions and scripts that your AI agent follows. Installing one is like installing a dependency: you trust its author. Every source in the registry is the author's own repository, and changes to the registry are reviewed. You can read any skill before using it in your skills folder, and pin a source to a tag or commit by editing `ref` in your own fork.

## Reporting a vulnerability

Please don't open a public issue. Use GitHub's private vulnerability reporting on this repository (Security → Report a vulnerability). We aim to reply within 72 hours.

If you find a problem in a third-party skill, report it to that skill's repository as well.
