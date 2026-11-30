import { list } from '../lib/args.js';
import { detectPacks } from '../lib/detect.js';
import { syncTarget } from '../lib/installer.js';
import { c } from '../lib/log.js';
import { loadRegistry, selectSkills } from '../lib/registry.js';
import { printResults, summarize } from '../lib/report.js';
import { AGENTS, parseAgents, resolveTargets } from '../lib/targets.js';

export async function install(flags, log) {
  const agents = parseAgents(flags.agent);
  const targets = resolveTargets({ agents, project: !!flags.project, dir: flags.dir });
  const selection = {
    packs: list(flags.pack).length ? list(flags.pack) : ['core'],
    only: list(flags.only),
    skip: list(flags.skip),
  };

  const { registry, origin } = await loadRegistry({ offline: !!flags.offline, log });

  if (flags.detect !== false && !selection.only.length && !selection.packs.includes('all')) {
    for (const { pack, label, dep } of detectPacks()) {
      if (selection.packs.includes(pack) || !registry.packs?.[pack]) continue;
      selection.packs.push(pack);
      log.info(`Detected ${label} (${dep} in package.json): adding the ${c.bold(pack)} pack. Skip with --no-detect.`);
    }
  }
  const skills = selectSkills(registry, selection);

  log.step(`Installing ${skills.length} skill${skills.length === 1 ? "" : "s"} ${c.dim(`(packs: ${selection.only.length ? 'custom' : selection.packs.join(', ')}, registry: ${origin})`)}`);

  const cache = new Map();
  let failed = 0;
  for (const target of targets) {
    log.log(`\n${c.bold(AGENTS[target.agent].label)} ${c.dim(`→ ${target.dir}`)}`);
    const { results } = await syncTarget({ target, skills, registry, selection, cache, force: !!flags.force, dryRun: !!flags['dry-run'] });
    printResults(log, results, { verbose: true });
    log.log(c.dim(`  ${summarize(results)}`));
    failed += results.filter((r) => r.status === 'failed').length;
  }

  if (flags['dry-run']) {
    log.info('Dry run: nothing was written.');
  } else {
    log.log('');
    log.ok(`Done. Start a new agent session and ask for any frontend task: the ${c.bold('shakti')} skill takes it from there.`);
    log.log(c.dim('  Keep it fresh: npx frontend-shakti@latest update   ·   Auto-update daily: npx frontend-shakti autoupdate on'));
  }
  return failed ? 1 : 0;
}
