import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter } from '../src/lib/frontmatter.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'skills');

function markdownFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const abs = join(dir, name);
    if (statSync(abs).isDirectory()) return markdownFiles(abs);
    return name.endsWith('.md') ? [abs] : [];
  });
}

for (const skill of readdirSync(root)) {
  const dir = join(root, skill);

  test(`${skill}: SKILL.md has a matching name and a description`, () => {
    const fm = parseFrontmatter(readFileSync(join(dir, 'SKILL.md'), 'utf8'));
    assert.equal(fm?.name, skill);
    assert.ok(fm.description && fm.description.length > 80, 'description should say when to use the skill');
    assert.ok(fm.description.length <= 1024, 'description must fit the 1024-character limit');
  });

  test(`${skill}: every relative markdown link points to a real file`, () => {
    const broken = [];
    for (const file of markdownFiles(dir)) {
      const text = readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, '');
      for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
        if (/^(https?:|mailto:|#)/.test(target)) continue;
        if (/(^|\/)ATLAS\.md$/.test(target)) continue; // generated at install time
        const path = resolve(dirname(file), target.split('#')[0]);
        if (!existsSync(path)) broken.push(`${file.slice(root.length + 1)} → ${target}`);
      }
    }
    assert.deepEqual(broken, []);
  });
}

test('shakti: every playbook is linked from SKILL.md', () => {
  const skill = readFileSync(join(root, 'shakti', 'SKILL.md'), 'utf8');
  for (const name of readdirSync(join(root, 'shakti', 'playbooks'))) {
    assert.ok(skill.includes(`playbooks/${name}`), `${name} is not linked from SKILL.md`);
  }
});
