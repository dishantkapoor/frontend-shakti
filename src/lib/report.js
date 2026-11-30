import { c } from './log.js';

const ICON = {
  installed: c.green('+'),
  updated: c.cyan('↑'),
  unchanged: c.gray('='),
  skipped: c.yellow('-'),
  failed: c.red('✖'),
  removed: c.red('−'),
  'would install': c.green('+'),
  'would update': c.cyan('↑'),
};

export function printResults(log, results, { verbose = false } = {}) {
  for (const r of results) {
    if (r.status === 'unchanged' && !verbose) continue;
    const detail = r.detail ? c.dim(`  ${r.detail}`) : '';
    log.log(`  ${ICON[r.status] ?? ' '} ${r.name.padEnd(30)} ${c.dim(r.status)}${detail}`);
  }
}

export function summarize(results) {
  const count = {};
  for (const r of results) count[r.status] = (count[r.status] ?? 0) + 1;
  return Object.entries(count).map(([k, v]) => `${v} ${k}`).join(', ');
}
