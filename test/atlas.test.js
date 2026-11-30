import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { renderAtlas, scanSkills, writeAtlas } from '../src/lib/atlas.js';

function skill(dir, name, description, files = {}) {
  mkdirSync(join(dir, name), { recursive: true });
  writeFileSync(join(dir, name, 'SKILL.md'), `---\nname: ${name}\ndescription: ${description}\n---\n# ${name}\n${'body '.repeat(200)}`);
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(join(dir, name, rel, '..'), { recursive: true });
    writeFileSync(join(dir, name, rel), text);
  }
}

test('atlas: maps installed skills with role, when-to-use, token cost and reference files', () => {
  const dir = mkdtempSync(join(tmpdir(), 'shakti-atlas-'));
  try {
    skill(dir, 'shakti', 'The master frontend skill. More text.', { 'playbooks/motion.md': '# Motion playbook\n...' });
    skill(dir, 'impeccable', 'Use when the user wants to design or audit a UI. Second sentence.', {
      'reference/typography.md': '## Not a title\ntext',
      'reference/color.md': '# Colour\ntext',
      'assets/huge.md': '# Should be skipped',
    });
    skill(dir, 'my-own-skill', 'Something the user installed themselves.');
    mkdirSync(join(dir, 'not-a-skill'));

    const skills = scanSkills(dir);
    assert.deepEqual(skills.map((s) => s.name), ['impeccable', 'my-own-skill', 'shakti']);
    const imp = skills.find((s) => s.name === 'impeccable');
    assert.equal(imp.role, 'design-craft');
    assert.equal(imp.pack, 'design');
    assert.equal(imp.when, 'Use when the user wants to design or audit a UI.');
    assert.deepEqual(imp.files.map((f) => [f.rel, f.title]), [['reference/color.md', 'Colour'], ['reference/typography.md', null]]);
    assert.equal(skills.find((s) => s.name === 'my-own-skill').pack, 'other');

    const file = writeAtlas(dir);
    const atlas = readFileSync(file, 'utf8');
    assert.match(atlas, /^# Skill atlas/);
    assert.match(atlas, /## orchestrator[\s\S]*## design[\s\S]*## Other installed skills/);
    assert.match(atlas, /\| `impeccable` \| design-craft \| Use when the user wants to design or audit a UI\. \| ~\d/);
    assert.match(atlas, /`reference\/color\.md` Colour \(~\d+\)/);
    assert.doesNotMatch(atlas, /huge\.md/);

    writeAtlas(dir);
    assert.doesNotMatch(readFileSync(file, 'utf8'), /ATLAS\.md/, 'the atlas never lists itself');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('atlas: not written when shakti is not installed in the folder', () => {
  const dir = mkdtempSync(join(tmpdir(), 'shakti-atlas-'));
  try {
    skill(dir, 'impeccable', 'x');
    assert.equal(writeAtlas(dir), null);
    assert.ok(!existsSync(join(dir, 'shakti')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('atlas: long descriptions are cut to one short line and pipes are escaped', () => {
  const out = renderAtlas([{ name: 'a', role: 'r', pack: 'design', when: 'x | y', entryTokens: 1500, files: [] }]);
  assert.match(out, /\| `a` \| r \| x \/ y \| ~1\.5k \|/);
});
