import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { autoupdate, hookInstalled, HOOK_COMMAND } from '../src/commands/autoupdate.js';
import { createLogger } from '../src/lib/log.js';

let dir;
let file;
const log = createLogger({ quiet: true });

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'shakti-settings-'));
  file = join(dir, 'settings.json');
  process.env.SHAKTI_CLAUDE_SETTINGS = file;
});
afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
  delete process.env.SHAKTI_CLAUDE_SETTINGS;
});

test('on: adds the hook and keeps existing settings and hooks', async () => {
  const other = { matcher: 'startup', hooks: [{ type: 'command', command: 'echo hi' }] };
  writeFileSync(file, JSON.stringify({ theme: 'dark', hooks: { SessionStart: [other], Stop: [] } }));

  assert.equal(await autoupdate(['on'], log), 0);
  const s = JSON.parse(readFileSync(file, 'utf8'));
  assert.equal(s.theme, 'dark');
  assert.deepEqual(s.hooks.Stop, []);
  assert.equal(s.hooks.SessionStart.length, 2);
  assert.deepEqual(s.hooks.SessionStart[0], other);
  assert.equal(s.hooks.SessionStart[1].hooks[0].command, HOOK_COMMAND);
  assert.ok(hookInstalled());
  assert.ok(existsSync(`${file}.shakti-backup`));

  await autoupdate(['on'], log);
  assert.equal(JSON.parse(readFileSync(file, 'utf8')).hooks.SessionStart.length, 2, 'idempotent');
});

test('off: removes only our hook and cleans up empty keys', async () => {
  await autoupdate(['on'], log);
  await autoupdate(['off'], log);
  const s = JSON.parse(readFileSync(file, 'utf8'));
  assert.equal(s.hooks, undefined);
  assert.equal(hookInstalled(), false);
});

test('refuses to touch invalid JSON', async () => {
  writeFileSync(file, '{ not json');
  assert.equal(await autoupdate(['on'], log), 1);
  assert.equal(readFileSync(file, 'utf8'), '{ not json');
});
