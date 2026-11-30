import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readTarGz, parsePax } from '../src/lib/tar.js';
import { parseFrontmatter } from '../src/lib/frontmatter.js';
import { parseArgs, list } from '../src/lib/args.js';
import { compareVersions, parseDuration } from '../src/lib/meta.js';
import { loadBundledRegistry, selectSkills, validateRegistry } from '../src/lib/registry.js';
import { parseAgents, resolveTargets } from '../src/lib/targets.js';
import { makeTarGz } from './helpers/tar-writer.js';
import { join, resolve } from 'node:path';

test('tar: reads files, dirs, long pax paths and the global commit header', () => {
  const longPath = `repo-main/${'deep/'.repeat(25)}SKILL.md`;
  const gz = makeTarGz(
    [
      { path: 'repo-main/', type: '5' },
      { path: 'repo-main/skills/a/SKILL.md', content: '---\nname: a\n---\nhi' },
      { path: 'repo-main/bin/run.sh', content: '#!/bin/sh', mode: 0o755 },
      { path: longPath, content: 'long' },
    ],
    { globalPax: { comment: 'a'.repeat(40) } },
  );
  const entries = [...readTarGz(gz)];
  assert.equal(entries[0].type, 'global');
  assert.equal(entries[0].pax.comment, 'a'.repeat(40));
  const files = entries.filter((e) => e.type === 'file');
  assert.deepEqual(files.map((f) => f.path), ['repo-main/skills/a/SKILL.md', 'repo-main/bin/run.sh', longPath]);
  assert.equal(files[0].data.toString(), '---\nname: a\n---\nhi');
  assert.equal(files[1].mode & 0o111, 0o111);
});

test('tar: parses multi-record pax data', () => {
  const pax = parsePax(Buffer.from('18 path=a/b/c.txt\n11 foo=bar\n'));
  assert.deepEqual(pax, { path: 'a/b/c.txt', foo: 'bar' });
});

test('frontmatter: plain, quoted and folded values', () => {
  const fm = parseFrontmatter('---\nname: shakti\ndescription: "Quoted: yes"\nlong: >-\n  one\n  two\nversion: 1.2.0\n---\n# body');
  assert.deepEqual(fm, { name: 'shakti', description: 'Quoted: yes', long: 'one two', version: '1.2.0' });
  assert.equal(parseFrontmatter('# no frontmatter'), null);

  const plain = parseFrontmatter('---\nname: x\ndescription:\n  React patterns that\n  scale.\nlicense: MIT\nmetadata:\n  author: vercel\n---\n');
  assert.deepEqual(plain, { name: 'x', description: 'React patterns that scale.', license: 'MIT' });
});

test('args: flags, values, aliases and negation', () => {
  const { flags, positionals } = parseArgs(['install', '-a', 'claude,cursor', '--pack=all', '--force', '--no-color', 'extra'], {
    boolean: ['force'],
    alias: { a: 'agent' },
  });
  assert.deepEqual(positionals, ['install', 'extra']);
  assert.equal(flags.agent, 'claude,cursor');
  assert.equal(flags.pack, 'all');
  assert.equal(flags.force, true);
  assert.equal(flags.color, false);
  assert.deepEqual(list('a, b,,c'), ['a', 'b', 'c']);
  assert.deepEqual(list(undefined), []);
});

test('meta: versions and durations', () => {
  assert.equal(compareVersions('1.10.0', '1.9.9'), 1);
  assert.equal(compareVersions('1.0.0', '1.0.0'), 0);
  assert.equal(compareVersions('0.9.0', '1.0.0'), -1);
  assert.equal(parseDuration('24h'), 86400e3);
  assert.equal(parseDuration('30m'), 1800e3);
  assert.equal(parseDuration('7d'), 7 * 86400e3);
  assert.throws(() => parseDuration('soon'));
});

test('registry: the bundled registry is valid and names are unique', () => {
  const reg = loadBundledRegistry();
  assert.ok(reg.skills.length >= 20);
  assert.ok(reg.skills.some((s) => s.name === 'shakti' && s.required));
  assert.ok(reg.skills.some((s) => s.name === 'frontend-testing'));
});

test('registry: rejects unsafe paths, bad repos and unknown sources', () => {
  const base = { registryVersion: 1, packs: { core: '' }, sources: { x: { type: 'github', repo: 'a/b' } } };
  assert.throws(() => validateRegistry({ ...base, skills: [{ name: 'ok', source: 'x', path: '../etc', packs: ['core'] }] }), /unsafe path/);
  assert.throws(() => validateRegistry({ ...base, skills: [{ name: 'ok', source: 'nope', path: 'a', packs: ['core'] }] }), /unknown source/);
  assert.throws(() => validateRegistry({ ...base, sources: { x: { type: 'github', repo: 'not a repo' } }, skills: [] }), /invalid repo/);
  assert.throws(() => validateRegistry({ ...base, skills: [{ name: 'Bad Name', source: 'x', path: 'a', packs: ['core'] }] }), /Invalid skill name/);
});

test('registry: selection by pack, only and skip', () => {
  const reg = loadBundledRegistry();
  const core = selectSkills(reg).map((s) => s.name);
  assert.ok(core.includes('shakti'));
  assert.ok(core.includes('gsap-core'));
  assert.ok(!core.includes('vercel-react-native-skills'));

  const motion = selectSkills(reg, { packs: ['motion'] }).map((s) => s.name);
  assert.ok(motion.includes('transitions-ui-generation'));
  assert.ok(!motion.includes('impeccable'));
  assert.ok(motion.includes('shakti'), 'required skill always included');

  const only = selectSkills(reg, { only: ['impeccable'] }).map((s) => s.name);
  assert.deepEqual(only.sort(), ['impeccable', 'shakti']);

  const skipped = selectSkills(reg, { skip: ['shakti', 'impeccable'] }).map((s) => s.name);
  assert.ok(skipped.includes('shakti'), 'required skill cannot be skipped');
  assert.ok(!skipped.includes('impeccable'));

  assert.equal(selectSkills(reg, { packs: ['all'] }).length, reg.skills.length);
  assert.throws(() => selectSkills(reg, { only: ['nope'] }), /Unknown skill/);
  assert.throws(() => selectSkills(reg, { packs: ['nope'] }), /Unknown pack/);
});

test('targets: agents and directories', () => {
  assert.deepEqual(parseAgents(), ['claude']);
  assert.equal(parseAgents('all').length, 4);
  assert.throws(() => parseAgents('vim'), /Unknown agent/);
  const [g] = resolveTargets({ agents: ['claude'], home: '/h', cwd: '/p' });
  assert.equal(g.dir, join('/h', '.claude/skills'));
  const [p] = resolveTargets({ agents: ['codex'], project: true, home: '/h', cwd: '/p' });
  assert.equal(p.dir, join('/p', '.agents/skills'));
  const [d] = resolveTargets({ agents: ['cursor'], dir: 'x', cwd: '/p' });
  assert.equal(d.dir, resolve('/p', 'x'));
});

test('detect: framework packs come from package.json dependencies', async () => {
  const { detectPacks } = await import('../src/lib/detect.js');
  const { mkdtempSync, writeFileSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const dir = mkdtempSync(join(tmpdir(), 'shakti-detect-'));
  try {
    assert.deepEqual(detectPacks(dir), []);
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ dependencies: { nuxt: '4', three: '1' }, devDependencies: { svelte: '5' } }));
    assert.deepEqual(detectPacks(dir).map((d) => d.pack), ['vue', 'svelte', '3d']);
    writeFileSync(join(dir, 'package.json'), '{ broken');
    assert.deepEqual(detectPacks(dir), []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('registry: every pack named by a skill is declared, and framework packs stay opt-in', () => {
  const reg = loadBundledRegistry();
  for (const s of reg.skills) for (const p of s.packs) assert.ok(reg.packs[p], `${s.name}: undeclared pack ${p}`);
  const optIn = ['vue', 'svelte', 'angular', '3d', 'mobile'];
  const leaked = reg.skills.filter((s) => s.default && s.packs.every((p) => optIn.includes(p) || p === 'core') && s.packs.some((p) => optIn.includes(p)));
  assert.deepEqual(leaked.map((s) => s.name), []);
});
