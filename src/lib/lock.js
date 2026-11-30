import { existsSync, readFileSync, writeFileSync, renameSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { LOCK_FILE, VERSION } from './meta.js';

export function lockPath(dir) {
  return join(dir, LOCK_FILE);
}

export function readLock(dir) {
  const file = lockPath(dir);
  if (!existsSync(file)) return null;
  try {
    const lock = JSON.parse(readFileSync(file, 'utf8'));
    if (lock.lockVersion !== 1 || typeof lock.skills !== 'object') return null;
    return lock;
  } catch {
    return null;
  }
}

export function emptyLock({ agent, scope, selection }) {
  return {
    lockVersion: 1,
    tool: 'frontend-shakti',
    toolVersion: VERSION,
    agent,
    scope,
    selection,
    lastUpdate: null,
    skills: {},
  };
}

export function writeLock(dir, lock) {
  mkdirSync(dir, { recursive: true });
  const file = lockPath(dir);
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, `${JSON.stringify({ ...lock, toolVersion: VERSION }, null, 2)}\n`);
  renameSync(tmp, file);
}
