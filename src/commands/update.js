import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { syncTarget } from '../lib/installer.js';
import { readLock } from '../lib/lock.js';
import { c } from '../lib/log.js';
import { parseDuration } from '../lib/meta.js';
import { loadRegistry, selectSkills } from '../lib/registry.js';
import { printResults, summarize } from '../lib/report.js';
import { AGENTS, allKnownTargets, parseAgents, resolveTargets } from '../lib/targets.js';

const stateDir = () => process.env.SHAKTI_HOME ?? join(homedir(), '.shakti');

/** Prevents two updates (e.g. two sessions starting at once) from racing. */
function acquireRunLock() {
  const dir = stateDir();
  mkdirSync(dir, { recursive: true });
  const file = join(dir, 'update.pid');
  if (existsSync(file) && Date.now() - statSync(file).mtimeMs < 10 * 60e3) return null;
  writeFileSync(file, String(process.pid));
  return () => rmSync(file, { force: true });
}

function findInstalledTargets(flags) {
  if (flags.dir || flags.project || flags.agent) {
    return resolveTargets({ agents: parseAgents(flags.agent), project: !!flags.project, dir: flags.dir });
  }
  return allKnownTargets();
}

export async function update(flags, log) {
  if (flags.background) {
    // Detach so agent start-up hooks never wait on the network.
    const bin = fileURLToPath(new URL('../../bin/shakti.js', import.meta.url));
    const args = process.argv.slice(2).filter((a) => a !== '--background');
    spawn(process.execPath, [bin, ...args, '--quiet'], { detached: true, stdio: 'ignore' }).unref();
    return 0;
  }

  const targets = findInstalledTargets(flags)
    .map((t) => ({ ...t, lock: readLock(t.dir) }))
    .filter((t) => t.lock);

  if (!targets.length) {
    log.warn('No shakti install found. Run: npx frontend-shakti install');
    return flags.quiet ? 0 : 1;
  }

  const maxAge = flags['if-stale'] ? parseDuration(flags['if-stale']) : 0;
  const due = targets.filter((t) => !maxAge || !t.lock.lastUpdate || Date.now() - Date.parse(t.lock.lastUpdate) > maxAge);
  if (!due.length) {
    log.info('All installs are fresh.');
    return 0;
  }

  const release = acquireRunLock();
  if (!release) {
    log.info('Another update is already running.');
    return 0;
  }

  try {
    const { registry, origin } = await loadRegistry({ offline: !!flags.offline, log });
    log.step(`Updating from upstream ${c.dim(`(registry: ${origin})`)}`);
    const cache = new Map();
    let failed = 0;
    let changed = 0;

    for (const target of due) {
      const selection = target.lock.selection ?? { packs: ['core'], only: [], skip: [] };
      let skills;
      try {
        skills = selectSkills(registry, selection);
      } catch {
        skills = selectSkills(registry, { packs: ['core'] });
      }
      log.log(`\n${c.bold(AGENTS[target.agent]?.label ?? target.agent)} ${c.dim(`→ ${target.dir}`)}`);
      const { results } = await syncTarget({ target, skills, registry, selection, cache, force: !!flags.force });

      const orphans = Object.keys(target.lock.skills).filter((n) => !registry.skills.some((s) => s.name === n));
      for (const name of orphans) results.push({ name, status: 'skipped', detail: 'no longer in the registry; remove with "shakti remove ' + name + '"' });

      printResults(log, results);
      log.log(c.dim(`  ${summarize(results)}`));
      failed += results.filter((r) => r.status === 'failed').length;
      changed += results.filter((r) => r.status === 'installed' || r.status === 'updated').length;
    }

    if (changed) log.ok(`Refreshed ${changed} skill(s).`);
    else log.ok('Everything is already up to date.');
    return failed && !flags.quiet ? 1 : 0;
  } finally {
    release();
  }
}
