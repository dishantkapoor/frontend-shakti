import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, renameSync, rmSync, writeFileSync, chmodSync, cpSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { parseFrontmatter } from './frontmatter.js';
import { emptyLock, readLock, writeLock } from './lock.js';
import { skillPathFor } from './registry.js';
import { defaultFetcher, latestSha } from './sources.js';
import { writeAtlas } from './atlas.js';

function hashFiles(files) {
  const h = createHash('sha256');
  for (const [rel, { data }] of [...files].sort(([a], [b]) => (a < b ? -1 : 1))) {
    h.update(rel).update('\0').update(data).update('\0');
  }
  return h.digest('hex').slice(0, 16);
}

function isSafeRel(rel) {
  return rel && !rel.startsWith('/') && !rel.split('/').some((seg) => seg === '..' || seg === '');
}

function writeTree(root, files) {
  for (const [rel, { data, mode }] of files) {
    const abs = resolve(root, rel);
    if (!abs.startsWith(root + sep)) throw new Error(`Refusing to write outside the skill folder: ${rel}`);
    mkdirSync(dirname(abs), { recursive: true });
    writeFileSync(abs, data);
    try { chmodSync(abs, mode & 0o111 ? 0o755 : 0o644); } catch { /* best effort on Windows */ }
  }
}

function backupDir(agent, name) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  return join(process.env.SHAKTI_HOME ?? join(homedir(), '.shakti'), 'backups', stamp, `${agent}-${name}`);
}

/** Extract one skill's files from a source snapshot. */
export function extractSkill(snapshot, path) {
  const prefix = path.replace(/\/+$/, '') + '/';
  const files = new Map();
  for (const [key, value] of snapshot.files) {
    if (!key.startsWith(prefix)) continue;
    const rel = key.slice(prefix.length);
    if (isSafeRel(rel)) files.set(rel, value);
  }
  return files;
}

function installOne({ skill, source, snapshot, target, lock, force, dryRun }) {
  const path = skillPathFor(skill, target.agent);
  const files = extractSkill(snapshot, path);
  const where = source.type === 'github' ? `${source.repo}/${path}` : path;

  if (!files.has('SKILL.md')) {
    return { name: skill.name, status: 'failed', detail: `No SKILL.md at ${where} (upstream may have moved it)` };
  }

  const notes = [];
  const fm = parseFrontmatter(files.get('SKILL.md').data.toString('utf8'));
  if (fm?.name && fm.name !== skill.name) notes.push(`upstream calls it "${fm.name}"`);

  const hash = hashFiles(files);
  const dest = join(target.dir, skill.name);
  const entry = lock.skills[skill.name];
  const exists = existsSync(dest);

  if (entry && exists && entry.hash === hash) {
    entry.sha = snapshot.sha ?? entry.sha;
    return { name: skill.name, status: 'unchanged' };
  }
  if (exists && !entry && !force) {
    return { name: skill.name, status: 'skipped', detail: 'already installed by another tool; use --force to replace it (a backup is kept)' };
  }
  if (dryRun) return { name: skill.name, status: exists ? 'would update' : 'would install' };

  mkdirSync(target.dir, { recursive: true });
  const tmp = join(target.dir, `.shakti-tmp-${skill.name}-${process.pid}`);
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });

  let backup = null;
  try {
    writeTree(resolve(tmp), files);
    if (exists) {
      if (entry) {
        rmSync(dest, { recursive: true, force: true });
      } else {
        backup = backupDir(target.agent, skill.name);
        mkdirSync(dirname(backup), { recursive: true });
        try { renameSync(dest, backup); } catch { cpSync(dest, backup, { recursive: true }); rmSync(dest, { recursive: true, force: true }); }
      }
    }
    renameSync(tmp, dest);
  } catch (err) {
    rmSync(tmp, { recursive: true, force: true });
    return { name: skill.name, status: 'failed', detail: err.message };
  }

  const now = new Date().toISOString();
  lock.skills[skill.name] = {
    source: skill.source,
    repo: source.repo ?? 'bundled',
    ref: source.ref ?? null,
    path,
    sha: snapshot.sha ?? null,
    hash,
    installedAt: entry?.installedAt ?? now,
    updatedAt: now,
  };
  if (backup) notes.push(`previous copy backed up to ${backup}`);
  return { name: skill.name, status: exists ? 'updated' : 'installed', detail: notes.join('; ') || undefined };
}

/**
 * Install or refresh a set of skills into one target directory.
 * Each upstream repo is downloaded once per run (shared through `cache`).
 */
export async function syncTarget({
  target,
  skills,
  registry,
  selection,
  fetcher = defaultFetcher,
  shaLookup = latestSha,
  cache = new Map(),
  force = false,
  dryRun = false,
}) {
  const lock = readLock(target.dir) ?? emptyLock({ agent: target.agent, scope: target.scope, selection });
  if (selection) lock.selection = selection;

  const results = [];
  const groups = new Map();
  for (const s of skills) groups.set(s.source, [...(groups.get(s.source) ?? []), s]);

  for (const [sourceId, group] of groups) {
    const source = registry.sources[sourceId];
    const paths = [...new Set(group.map((s) => skillPathFor(s, target.agent)))].sort();

    // Cheap path: everything from this repo is already at the latest commit.
    if (source.type === 'github' && !force) {
      const allCurrent = group.every((s) => {
        const e = lock.skills[s.name];
        return e && e.repo === source.repo && e.path === skillPathFor(s, target.agent) && existsSync(join(target.dir, s.name, 'SKILL.md'));
      });
      if (allCurrent) {
        const sha = await shaLookup(source.repo, source.ref ?? 'main');
        if (sha && group.every((s) => lock.skills[s.name].sha === sha)) {
          for (const s of group) results.push({ name: s.name, status: 'unchanged' });
          continue;
        }
      }
    }

    const key = `${sourceId}|${paths.join(',')}`;
    let snapshot = cache.get(key);
    if (!snapshot) {
      try {
        snapshot = await fetcher(source, paths);
        cache.set(key, snapshot);
      } catch (err) {
        for (const s of group) results.push({ name: s.name, status: 'failed', detail: err.message });
        continue;
      }
    }
    for (const skill of group) results.push(installOne({ skill, source, snapshot, target, lock, force, dryRun }));
  }

  if (!dryRun) {
    lock.lastUpdate = new Date().toISOString();
    writeLock(target.dir, lock);
    writeAtlas(target.dir, registry);
  }
  return { results, lock };
}

/** Remove skills that shakti installed. Never touches anything it did not install. */
export function removeSkills({ target, names, all = false }) {
  const lock = readLock(target.dir);
  if (!lock) return [];
  const results = [];
  const list = all ? Object.keys(lock.skills) : names;
  for (const name of list) {
    if (!lock.skills[name]) {
      results.push({ name, status: 'skipped', detail: 'not installed by shakti here' });
      continue;
    }
    rmSync(join(target.dir, name), { recursive: true, force: true });
    delete lock.skills[name];
    results.push({ name, status: 'removed' });
  }
  if (all || Object.keys(lock.skills).length === 0) rmSync(join(target.dir, '.shakti-lock.json'), { force: true });
  else writeLock(target.dir, lock);
  writeAtlas(target.dir);
  return results;
}
