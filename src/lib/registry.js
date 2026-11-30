import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PACKAGE_ROOT, VERSION, compareVersions, pkg } from './meta.js';
import { readLimited } from './sources.js';

const NAME_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
const REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const REF_RE = /^[A-Za-z0-9_./-]+$/;

function safeRelPath(p) {
  return typeof p === 'string' && p.length > 0 && !p.startsWith('/') && !/^[A-Za-z]:/.test(p) &&
    !p.split(/[\\/]/).includes('..');
}

/** Throws with a readable list of problems if the registry is malformed. */
export function validateRegistry(reg) {
  const problems = [];
  if (!reg || typeof reg !== 'object') throw new Error('Registry is not an object.');
  if (reg.registryVersion !== 1) problems.push(`Unsupported registryVersion ${reg.registryVersion}.`);
  if (!reg.sources || typeof reg.sources !== 'object') problems.push('Missing "sources".');
  if (!Array.isArray(reg.skills)) problems.push('Missing "skills" array.');

  for (const [id, src] of Object.entries(reg.sources ?? {})) {
    if (src.type === 'github') {
      if (!REPO_RE.test(src.repo ?? '')) problems.push(`Source "${id}": invalid repo "${src.repo}".`);
      if (src.ref && !REF_RE.test(src.ref)) problems.push(`Source "${id}": invalid ref "${src.ref}".`);
    } else if (src.type !== 'bundled') {
      problems.push(`Source "${id}": unknown type "${src.type}".`);
    }
  }

  const seen = new Set();
  for (const s of reg.skills ?? []) {
    if (!NAME_RE.test(s.name ?? '')) problems.push(`Invalid skill name "${s.name}".`);
    if (seen.has(s.name)) problems.push(`Duplicate skill "${s.name}".`);
    seen.add(s.name);
    if (!reg.sources?.[s.source]) problems.push(`Skill "${s.name}": unknown source "${s.source}".`);
    if (!safeRelPath(s.path)) problems.push(`Skill "${s.name}": unsafe path "${s.path}".`);
    for (const p of Object.values(s.paths ?? {})) {
      if (!safeRelPath(p)) problems.push(`Skill "${s.name}": unsafe path "${p}".`);
    }
    if (!Array.isArray(s.packs) || s.packs.length === 0) problems.push(`Skill "${s.name}": needs at least one pack.`);
  }

  if (problems.length) throw new Error(`Invalid registry:\n  - ${problems.join('\n  - ')}`);
  return reg;
}

export function loadBundledRegistry() {
  return validateRegistry(JSON.parse(readFileSync(join(PACKAGE_ROOT, 'registry', 'skills.json'), 'utf8')));
}

/**
 * The registry is fetched live from GitHub so new or moved skills reach users
 * without a new npm release. Falls back to the copy shipped in the package.
 */
export async function loadRegistry({ offline = false, log } = {}) {
  const bundled = loadBundledRegistry();
  const url = process.env.SHAKTI_REGISTRY_URL ?? pkg.shakti?.registryUrl;
  if (offline || !url || url.includes('/OWNER/')) return { registry: bundled, origin: 'bundled' };

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000), headers: { 'user-agent': `frontend-shakti/${VERSION}` } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = (await readLimited(res, 2 * 1024 * 1024, 'registry')).toString('utf8');
    const remote = validateRegistry(JSON.parse(text));
    if (remote.minCliVersion && compareVersions(VERSION, remote.minCliVersion) < 0) {
      log?.warn(`The live registry needs frontend-shakti ${remote.minCliVersion}+. Using the bundled registry; run with npx frontend-shakti@latest.`);
      return { registry: bundled, origin: 'bundled' };
    }
    return { registry: remote, origin: 'live' };
  } catch (err) {
    log?.warn(`Could not load the live registry (${err.message}). Using the bundled copy.`);
    return { registry: bundled, origin: 'bundled' };
  }
}

/** Resolve which skills a selection means. Required skills are always included. */
export function selectSkills(registry, { packs = ['core'], only = [], skip = [] } = {}) {
  const all = registry.skills;
  const unknown = [...only, ...skip].filter((n) => !all.some((s) => s.name === n));
  const knownPacks = new Set(Object.keys(registry.packs ?? {}));
  const badPacks = packs.filter((p) => !knownPacks.has(p));
  if (unknown.length) throw new Error(`Unknown skill(s): ${unknown.join(', ')}. Run "shakti list" to see them all.`);
  if (badPacks.length) throw new Error(`Unknown pack(s): ${badPacks.join(', ')}. Packs: ${[...knownPacks].join(', ')}.`);

  const picked = all.filter((s) => {
    if (s.required) return true;
    if (skip.includes(s.name)) return false;
    if (only.length) return only.includes(s.name);
    if (packs.includes('all')) return true;
    if (packs.includes('core') && s.default) return true;
    return s.packs.some((p) => p !== 'core' && packs.includes(p));
  });
  return picked;
}

export function skillPathFor(skill, agent) {
  return skill.paths?.[agent] ?? skill.path;
}
