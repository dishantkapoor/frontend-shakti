#!/usr/bin/env node
// Prints the README skills table from registry/skills.json, so the docs never drift.
import { loadBundledRegistry } from '../src/lib/registry.js';

const reg = loadBundledRegistry();
const order = ['design', 'engineering', 'motion', 'quality', 'testing', 'vue', 'svelte', 'angular', '3d', 'mobile', 'desktop'];
const shown = new Set();
const out = [];
const link = (src) => (src.type === 'github' ? `[${src.repo}](https://github.com/${src.repo})` : 'this repo');

const thirdParty = reg.skills.filter((s) => reg.sources[s.source].type === 'github');
const repos = new Set(thirdParty.map((s) => reg.sources[s.source].repo));
const defaults = reg.skills.filter((s) => s.default || s.required).length;
const bundled = reg.skills.length - thirdParty.length;
out.push(`**${reg.skills.length} skills** (${thirdParty.length} from ${repos.size} upstream repos, plus ${bundled} written here). **${defaults}** install by default; framework packs are opt-in and added automatically when your \`package.json\` uses that framework.\n`);

for (const pack of order) {
  const items = reg.skills.filter((s) => !s.required && s.packs.includes(pack) && !shown.has(s.name));
  if (!items.length) continue;
  const optIn = !items.some((s) => s.default);
  out.push(`<details${['vue', 'svelte', 'angular', '3d', 'mobile', 'desktop'].includes(pack) ? '' : ' open'}>`);
  out.push(`<summary><b>${pack}</b> (${items.length}) — ${reg.packs[pack]}${optIn ? ' <i>opt-in</i>' : ''}</summary>\n`);
  out.push('| Skill | What it does | From | Default |');
  out.push('|---|---|---|---|');
  for (const s of items) {
    const src = reg.sources[s.source];
    out.push(`| \`${s.name}\` | ${s.summary} | ${link(src)} | ${s.default ? '✓' : ''} |`);
    shown.add(s.name);
  }
  out.push('\n</details>\n');
}
console.log(out.join('\n'));
