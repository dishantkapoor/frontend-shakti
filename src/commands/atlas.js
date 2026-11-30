import { writeAtlas } from '../lib/atlas.js';
import { readLock } from '../lib/lock.js';
import { loadRegistry } from '../lib/registry.js';
import { allKnownTargets, parseAgents, resolveTargets } from '../lib/targets.js';

/** Rebuild ATLAS.md, e.g. after installing other skills by hand. */
export async function atlas(flags, log) {
  const { registry } = await loadRegistry({ offline: !!flags.offline, log });
  const targets = (flags.dir || flags.project || flags.agent
    ? resolveTargets({ agents: parseAgents(flags.agent), project: !!flags.project, dir: flags.dir })
    : allKnownTargets()
  ).filter((t) => readLock(t.dir));
  let written = 0;
  for (const t of targets) {
    const file = writeAtlas(t.dir, registry);
    if (file) { log.ok(`Atlas rebuilt: ${file}`); written++; }
  }
  if (!written) log.warn('No shakti install found. Run: npx frontend-shakti install');
  return written ? 0 : 1;
}
