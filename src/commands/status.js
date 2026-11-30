import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { readLock } from '../lib/lock.js';
import { c } from '../lib/log.js';
import { VERSION, compareVersions } from '../lib/meta.js';
import { AGENTS, allKnownTargets, parseAgents, resolveTargets } from '../lib/targets.js';
import { hookInstalled } from './autoupdate.js';

function hasCommand(cmd) {
  const r = spawnSync(cmd, ['--version'], { encoding: 'utf8', shell: process.platform === 'win32', timeout: 15000 });
  return r.status === 0 ? (r.stdout || r.stderr).trim().split('\n')[0] : null;
}

function age(iso) {
  if (!iso) return 'never';
  const h = (Date.now() - Date.parse(iso)) / 3600e3;
  if (h < 1) return 'less than an hour ago';
  if (h < 48) return `${Math.round(h)}h ago`;
  return `${Math.round(h / 24)} days ago`;
}

export async function status(flags, log) {
  log.step(`frontend-shakti ${VERSION}`);
  let problems = 0;

  const nodeOk = compareVersions(process.versions.node, '18.17.0') >= 0;
  log.log(`  ${nodeOk ? c.green('✔') : c.red('✖')} Node.js ${process.versions.node} ${nodeOk ? '' : c.red('(18.17+ required)')}`);
  if (!nodeOk) problems++;

  const candidates = flags.dir || flags.project || flags.agent
    ? resolveTargets({ agents: parseAgents(flags.agent), project: !!flags.project, dir: flags.dir })
    : allKnownTargets();
  const targets = candidates.map((t) => ({ ...t, lock: readLock(t.dir) })).filter((t) => t.lock);
  if (!targets.length) {
    log.log(`  ${c.yellow('!')} No install found. Run: ${c.bold('npx frontend-shakti install')}`);
    return 1;
  }

  for (const t of targets) {
    const names = Object.keys(t.lock.skills);
    const missing = names.filter((n) => !existsSync(join(t.dir, n, 'SKILL.md')));
    const stale = t.lock.lastUpdate && Date.now() - Date.parse(t.lock.lastUpdate) > 7 * 86400e3;
    log.log(`\n  ${c.bold(AGENTS[t.agent]?.label ?? t.agent)} ${c.dim(`(${t.scope}) ${t.dir}`)}`);
    log.log(`    ${c.green('✔')} ${names.length} skills · packs: ${t.lock.selection?.only?.length ? 'custom' : (t.lock.selection?.packs ?? ['core']).join(', ')}`);
    log.log(`    ${stale ? c.yellow('!') : c.green('✔')} last update ${age(t.lock.lastUpdate)}${stale ? c.yellow(' — run: npx frontend-shakti@latest update') : ''}`);
    if (missing.length) {
      problems++;
      log.log(`    ${c.red('✖')} missing on disk: ${missing.join(', ')} ${c.dim('(run update to restore)')}`);
    }
  }

  log.log(`\n  ${c.bold('Tools the skills call')}`);
  const tools = [
    ['npx', 'needed by shadcn, react-bits and designlang'],
    ['playwright-cli', 'browser QA (install: npm i -g @playwright/cli@latest)'],
    ['python3', 'webapp-testing helper scripts'],
  ];
  for (const [cmd, why] of tools) {
    const v = hasCommand(cmd);
    log.log(`    ${v ? c.green('✔') : c.yellow('!')} ${cmd.padEnd(15)} ${c.dim(v ?? `not found — ${why}`)}`);
  }

  log.log(`\n  ${hookInstalled() ? c.green('✔') + ' daily auto-update is on (Claude Code)' : c.gray('○') + ' auto-update is off ' + c.dim('(turn on: npx frontend-shakti autoupdate on)')}`);
  return problems ? 1 : 0;
}
