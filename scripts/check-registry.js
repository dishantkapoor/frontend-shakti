#!/usr/bin/env node
// Verifies every registry entry against its live upstream repo:
// the SKILL.md exists at the listed path and its frontmatter name matches.
// Runs weekly in CI so a moved or renamed upstream skill is caught fast.

import { loadBundledRegistry, skillPathFor } from '../src/lib/registry.js';
import { fetchGithubSource, readBundledSource } from '../src/lib/sources.js';
import { extractSkill } from '../src/lib/installer.js';
import { parseFrontmatter } from '../src/lib/frontmatter.js';

const registry = loadBundledRegistry();
const problems = [];
const rows = [];

const bySource = new Map();
for (const s of registry.skills) bySource.set(s.source, [...(bySource.get(s.source) ?? []), s]);

for (const [sourceId, skills] of bySource) {
  const source = registry.sources[sourceId];
  const paths = [...new Set(skills.flatMap((s) => [s.path, ...Object.values(s.paths ?? {})]))];
  let snapshot;
  try {
    snapshot = source.type === 'bundled' ? readBundledSource(paths) : await fetchGithubSource(source, paths);
  } catch (err) {
    problems.push(`${sourceId}: ${err.message}`);
    continue;
  }
  for (const skill of skills) {
    for (const agent of [null, ...Object.keys(skill.paths ?? {})]) {
      const path = agent ? skillPathFor(skill, agent) : skill.path;
      const files = extractSkill(snapshot, path);
      const label = `${skill.name}${agent ? ` (${agent})` : ''}`;
      if (!files.has('SKILL.md')) {
        problems.push(`${label}: no SKILL.md at ${source.repo ?? 'bundled'}/${path}`);
        rows.push([label, 'missing']);
        continue;
      }
      const fm = parseFrontmatter(files.get('SKILL.md').data.toString('utf8'));
      if (!fm?.name || !fm?.description) problems.push(`${label}: SKILL.md frontmatter lacks name or description`);
      else if (fm.name !== skill.name) problems.push(`${label}: upstream name is "${fm.name}", registry says "${skill.name}"`);
      rows.push([label, `ok · ${files.size} files · ${snapshot.sha?.slice(0, 7) ?? 'bundled'}`]);
    }
  }
}

for (const [name, state] of rows) console.log(`${state.startsWith('ok') ? '✔' : '✖'} ${name.padEnd(36)} ${state}`);
if (problems.length) {
  console.log(`\n${problems.length} problem(s):\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`\nAll ${rows.length} registry entries resolve upstream.`);
