import { removeSkills } from '../lib/installer.js';
import { readLock } from '../lib/lock.js';
import { c } from '../lib/log.js';
import { printResults } from '../lib/report.js';
import { AGENTS, allKnownTargets, parseAgents, resolveTargets } from '../lib/targets.js';

export async function remove(flags, positionals, log) {
  const all = !!flags.all;
  if (!all && !positionals.length) {
    log.error('Name the skills to remove, or pass --all to remove everything shakti installed.');
    return 1;
  }
  const targets = (flags.dir || flags.project || flags.agent
    ? resolveTargets({ agents: parseAgents(flags.agent), project: !!flags.project, dir: flags.dir })
    : allKnownTargets()
  ).filter((t) => readLock(t.dir));

  if (!targets.length) {
    log.warn('No shakti install found.');
    return 1;
  }
  for (const target of targets) {
    log.log(`\n${c.bold(AGENTS[target.agent]?.label ?? target.agent)} ${c.dim(`→ ${target.dir}`)}`);
    printResults(log, removeSkills({ target, names: positionals, all }), { verbose: true });
  }
  log.log(c.dim('\nSkills installed by other tools were left untouched.'));
  return 0;
}
