import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

export const PACKAGE_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const pkg = JSON.parse(readFileSync(join(PACKAGE_ROOT, 'package.json'), 'utf8'));
export const VERSION = pkg.version;
export const LOCK_FILE = '.shakti-lock.json';

export function compareVersions(a, b) {
  const pa = String(a).split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b).split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) > (pb[i] ?? 0) ? 1 : -1;
  }
  return 0;
}

export function parseDuration(text) {
  const m = /^(\d+)\s*(m|h|d)?$/.exec(String(text).trim());
  if (!m) throw new Error(`Invalid duration "${text}". Use e.g. 30m, 24h or 7d.`);
  const n = Number(m[1]);
  const unit = { m: 60e3, h: 3600e3, d: 86400e3 }[m[2] ?? 'h'];
  return n * unit;
}
