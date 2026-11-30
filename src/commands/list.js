import { readLock } from '../lib/lock.js';
import { c } from '../lib/log.js';
import { loadRegistry } from '../lib/registry.js';
import { allKnownTargets } from '../lib/targets.js';

export async function listSkills(flags, log) {
  const { registry, origin } = await loadRegistry({ offline: !!flags.offline, log });
  const installed = new Set();
  for (const t of allKnownTargets()) for (const name of Object.keys(readLock(t.dir)?.skills ?? {})) installed.add(name);

  if (flags.json) {
    console.log(JSON.stringify(registry.skills.map((s) => ({ ...s, installed: installed.has(s.name) })), null, 2));
    return 0;
  }

  log.step(`Registry ${c.dim(`(${registry.skills.length} skills, ${origin}, updated ${registry.updated ?? 'n/a'})`)}`);
  const packs = Object.keys(registry.packs).filter((p) => p !== 'all' && p !== 'core');
  const orchestrators = registry.skills.filter((s) => s.required);

  const row = (s) => {
    const src = registry.sources[s.source];
    const mark = installed.has(s.name) ? c.green('●') : c.gray('○');
    const tag = s.required ? c.magenta(' required') : s.default ? c.cyan(' core') : '';
    log.log(`  ${mark} ${c.bold(s.name.padEnd(30))}${tag}`);
    log.log(`      ${s.summary}`);
    log.log(c.dim(`      ${src.type === 'github' ? src.repo : 'bundled with frontend-shakti'} · ${src.license}`));
  };

  log.log(`\n${c.bold('orchestrator')}`);
  orchestrators.forEach(row);
  const shown = new Set();
  for (const pack of packs) {
    const items = registry.skills.filter((s) => !s.required && s.packs.includes(pack) && !shown.has(s.name));
    if (!items.length) continue;
    log.log(`\n${c.bold(pack)} ${c.dim(`— ${registry.packs[pack]}`)}`);
    for (const s of items) { row(s); shown.add(s.name); }
  }
  log.log(`\n${c.green('●')} installed  ${c.gray('○')} available   ${c.dim('Install a pack: shakti install --pack motion   ·   everything: --pack all')}`);
  return 0;
}
