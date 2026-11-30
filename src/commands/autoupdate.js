import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

const MARKER = 'frontend-shakti';
export const HOOK_COMMAND = 'npx -y frontend-shakti@latest update --if-stale 24h --background';

const settingsFile = () => process.env.SHAKTI_CLAUDE_SETTINGS ?? join(homedir(), '.claude', 'settings.json');

function readSettings(file) {
  if (!existsSync(file)) return {};
  const text = readFileSync(file, 'utf8');
  if (!text.trim()) return {};
  return JSON.parse(text); // throws on invalid JSON: we never overwrite a file we can't read
}

const isOurs = (group) => (group?.hooks ?? []).some((h) => String(h.command ?? '').includes(MARKER));

export function hookInstalled() {
  try {
    return (readSettings(settingsFile()).hooks?.SessionStart ?? []).some(isOurs);
  } catch {
    return false;
  }
}

/**
 * Adds (or removes) a Claude Code SessionStart hook that refreshes skills at
 * most once a day, in the background, so session start-up never waits.
 */
export async function autoupdate(positionals, log) {
  const mode = positionals[0];
  if (mode !== 'on' && mode !== 'off') {
    log.log(`Usage: shakti autoupdate on|off\n\n  on   adds a Claude Code SessionStart hook: ${HOOK_COMMAND}\n  off  removes it`);
    return mode ? 1 : 0;
  }

  const file = settingsFile();
  let settings;
  try {
    settings = readSettings(file);
  } catch (err) {
    log.error(`${file} is not valid JSON (${err.message}). Fix it first; nothing was changed.`);
    return 1;
  }

  const groups = (settings.hooks?.SessionStart ?? []).filter((g) => !isOurs(g));
  if (mode === 'on') {
    groups.push({ matcher: 'startup', hooks: [{ type: 'command', command: HOOK_COMMAND, timeout: 30 }] });
  }

  settings.hooks = { ...(settings.hooks ?? {}), SessionStart: groups };
  if (!groups.length) delete settings.hooks.SessionStart;
  if (!Object.keys(settings.hooks).length) delete settings.hooks;

  mkdirSync(dirname(file), { recursive: true });
  if (existsSync(file)) copyFileSync(file, `${file}.shakti-backup`);
  writeFileSync(file, `${JSON.stringify(settings, null, 2)}\n`);

  log.ok(mode === 'on'
    ? `Auto-update on. Claude Code will refresh your skills in the background at most once a day.\n  Hook added to ${file} (backup: settings.json.shakti-backup).`
    : `Auto-update off. Hook removed from ${file}.`);
  return 0;
}
