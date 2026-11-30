import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { syncTarget, removeSkills } from '../src/lib/installer.js';
import { readLock } from '../src/lib/lock.js';
import { readBundledSource } from '../src/lib/sources.js';

const registry = {
  registryVersion: 1,
  packs: { core: '' },
  sources: {
    up: { type: 'github', repo: 'acme/skills', ref: 'main' },
    local: { type: 'bundled' },
  },
  skills: [
    { name: 'alpha', source: 'up', path: 'skills/alpha', paths: { cursor: '.cursor/skills/alpha' }, packs: ['core'], default: true },
    { name: 'beta', source: 'up', path: 'skills/beta', packs: ['core'], default: true },
    { name: 'shakti', source: 'local', path: 'skills/shakti', packs: ['core'], required: true },
  ],
};

let work;
let calls;
let upstream;

function fetcher(source, prefixes) {
  calls.push({ source: source.repo ?? 'bundled', prefixes });
  if (source.type === 'bundled') return readBundledSource(prefixes);
  const files = new Map();
  for (const [k, v] of Object.entries(upstream.files)) {
    if (prefixes.some((p) => k.startsWith(p + '/'))) files.set(k, { data: Buffer.from(v), mode: 0o644 });
  }
  return { sha: upstream.sha, files, skipped: [] };
}

const target = () => ({ agent: 'claude', scope: 'custom', dir: join(work, 'skills') });

beforeEach(() => {
  work = mkdtempSync(join(tmpdir(), 'shakti-test-'));
  process.env.SHAKTI_HOME = join(work, 'state');
  calls = [];
  upstream = {
    sha: '1'.repeat(40),
    files: {
      'skills/alpha/SKILL.md': '---\nname: alpha\n---\nv1',
      'skills/alpha/references/a.md': 'ref',
      'skills/beta/SKILL.md': '---\nname: beta\n---\nv1',
      '.cursor/skills/alpha/SKILL.md': '---\nname: alpha\n---\ncursor flavour',
      'skills/gamma/SKILL.md': 'not selected',
    },
  };
});

afterEach(() => {
  rmSync(work, { recursive: true, force: true });
  delete process.env.SHAKTI_HOME;
});

const run = (opts = {}) => syncTarget({ target: target(), skills: registry.skills, registry, fetcher, shaLookup: async () => null, ...opts });

test('fresh install writes every skill, the bundled orchestrator and a lock', async () => {
  const { results } = await run({ selection: { packs: ['core'], only: [], skip: [] } });
  assert.deepEqual(results.map((r) => r.status), ['installed', 'installed', 'installed']);

  const dir = target().dir;
  assert.equal(readFileSync(join(dir, 'alpha/SKILL.md'), 'utf8'), '---\nname: alpha\n---\nv1');
  assert.ok(existsSync(join(dir, 'alpha/references/a.md')));
  assert.ok(existsSync(join(dir, 'shakti/SKILL.md')));
  assert.ok(existsSync(join(dir, 'shakti/references/routing.md')));
  assert.ok(!existsSync(join(dir, 'gamma')));

  const lock = readLock(dir);
  assert.equal(lock.skills.alpha.sha, '1'.repeat(40));
  assert.equal(lock.skills.alpha.repo, 'acme/skills');
  assert.deepEqual(lock.selection.packs, ['core']);
  assert.ok(lock.lastUpdate);
  assert.equal(calls.filter((c) => c.source === 'acme/skills').length, 1, 'one download per repo');
});

test('re-running with identical upstream reports unchanged', async () => {
  await run();
  const { results } = await run();
  assert.ok(results.every((r) => r.status === 'unchanged'));
});

test('skips the download entirely when the commit SHA has not moved', async () => {
  await run();
  calls = [];
  const { results } = await run({ shaLookup: async () => '1'.repeat(40) });
  assert.ok(results.every((r) => r.status === 'unchanged'));
  assert.equal(calls.filter((c) => c.source === 'acme/skills').length, 0);
});

test('upstream changes are pulled in and files deleted upstream disappear', async () => {
  await run();
  upstream.sha = '2'.repeat(40);
  upstream.files['skills/alpha/SKILL.md'] = '---\nname: alpha\n---\nv2';
  delete upstream.files['skills/alpha/references/a.md'];

  const { results } = await run();
  assert.equal(results.find((r) => r.name === 'alpha').status, 'updated');
  assert.equal(results.find((r) => r.name === 'beta').status, 'unchanged');
  const dir = target().dir;
  assert.match(readFileSync(join(dir, 'alpha/SKILL.md'), 'utf8'), /v2/);
  assert.ok(!existsSync(join(dir, 'alpha/references/a.md')));
  assert.equal(readLock(dir).skills.alpha.sha, '2'.repeat(40));
});

test('never overwrites a skill installed by another tool unless forced, and backs it up', async () => {
  const dir = target().dir;
  mkdirSync(join(dir, 'alpha'), { recursive: true });
  writeFileSync(join(dir, 'alpha/SKILL.md'), 'hand-installed');

  const first = await run();
  assert.equal(first.results.find((r) => r.name === 'alpha').status, 'skipped');
  assert.equal(readFileSync(join(dir, 'alpha/SKILL.md'), 'utf8'), 'hand-installed');

  const forced = await run({ force: true });
  const alpha = forced.results.find((r) => r.name === 'alpha');
  assert.equal(alpha.status, 'updated');
  assert.match(alpha.detail, /backed up/);
  assert.match(readFileSync(join(dir, 'alpha/SKILL.md'), 'utf8'), /v1/);
});

test('uses agent-specific upstream paths', async () => {
  await syncTarget({ target: { ...target(), agent: 'cursor' }, skills: registry.skills.slice(0, 1), registry, fetcher, shaLookup: async () => null });
  assert.match(readFileSync(join(target().dir, 'alpha/SKILL.md'), 'utf8'), /cursor flavour/);
});

test('reports a missing upstream skill as failed without breaking the rest', async () => {
  delete upstream.files['skills/beta/SKILL.md'];
  const { results } = await run();
  const beta = results.find((r) => r.name === 'beta');
  assert.equal(beta.status, 'failed');
  assert.match(beta.detail, /No SKILL\.md/);
  assert.equal(results.find((r) => r.name === 'alpha').status, 'installed');
});

test('a failed download marks only that source as failed', async () => {
  const broken = (source, prefixes) => (source.type === 'github' ? Promise.reject(new Error('HTTP 503')) : fetcher(source, prefixes));
  const { results } = await run({ fetcher: broken });
  assert.deepEqual(results.map((r) => [r.name, r.status]), [['alpha', 'failed'], ['beta', 'failed'], ['shakti', 'installed']]);
});

test('dry run writes nothing', async () => {
  const { results } = await run({ dryRun: true });
  assert.ok(results.every((r) => r.status === 'would install'));
  assert.ok(!existsSync(target().dir));
});

test('remove deletes only managed skills', async () => {
  await run();
  const dir = target().dir;
  mkdirSync(join(dir, 'mine'), { recursive: true });
  const results = removeSkills({ target: target(), names: ['alpha', 'mine'] });
  assert.deepEqual(results.map((r) => r.status), ['removed', 'skipped']);
  assert.ok(!existsSync(join(dir, 'alpha')));
  assert.ok(existsSync(join(dir, 'mine')));

  removeSkills({ target: target(), all: true });
  assert.ok(!existsSync(join(dir, 'beta')));
  assert.ok(!existsSync(join(dir, '.shakti-lock.json')));
  assert.ok(existsSync(join(dir, 'mine')));
});

test('refuses path traversal from upstream archives', async () => {
  upstream.files['skills/alpha/../../escape.txt'] = 'nope';
  await run();
  assert.ok(!existsSync(join(work, 'escape.txt')));
});
