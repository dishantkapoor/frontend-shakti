import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { readTarGz } from './tar.js';
import { PACKAGE_ROOT, VERSION } from './meta.js';

const UA = { 'user-agent': `frontend-shakti/${VERSION}` };

// Largest compressed snapshot we accept. The biggest repo in the registry is
// well under this; anything larger is refused rather than buffered.
export const MAX_DOWNLOAD_BYTES = 300 * 1024 * 1024;

/** Reads a response body, aborting as soon as it passes `limit` bytes. */
export async function readLimited(res, limit, label = 'download') {
  const declared = Number(res.headers.get('content-length'));
  if (declared > limit) throw new Error(`${label} is ${Math.round(declared / 1048576)} MB, over the ${Math.round(limit / 1048576)} MB limit.`);
  const chunks = [];
  let total = 0;
  for await (const chunk of res.body) {
    total += chunk.length;
    if (total > limit) throw new Error(`${label} is over the ${Math.round(limit / 1048576)} MB limit; refusing it.`);
    chunks.push(chunk);
  }
  return Buffer.concat(chunks.map((c) => Buffer.from(c)));
}

function ghHeaders(extra = {}) {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  return { ...UA, ...extra, ...(token ? { authorization: `Bearer ${token}` } : {}) };
}

/** Latest commit SHA for a ref, or null if GitHub's API is unavailable / rate limited. */
export async function latestSha(repo, ref) {
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/commits/${encodeURIComponent(ref)}`, {
      headers: ghHeaders({ accept: 'application/vnd.github.sha' }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    const sha = (await res.text()).trim();
    return /^[0-9a-f]{40}$/.test(sha) ? sha : null;
  } catch {
    return null;
  }
}

/**
 * Downloads a repo snapshot and keeps only files under the given prefixes.
 * Returns { sha, files } where files maps repo-relative paths to { data, mode }.
 */
export async function fetchGithubSource({ repo, ref = 'main' }, prefixes) {
  const url = `https://codeload.github.com/${repo}/tar.gz/${ref}`;
  const res = await fetch(url, { headers: ghHeaders(), signal: AbortSignal.timeout(120000) });
  if (!res.ok) throw new Error(`Download failed for ${repo}@${ref}: HTTP ${res.status}`);
  const gz = await readLimited(res, MAX_DOWNLOAD_BYTES, `${repo}@${ref}`);

  const wanted = prefixes.map((p) => p.replace(/\/+$/, '') + '/');
  const files = new Map();
  const skipped = [];
  let sha = null;

  for (const entry of readTarGz(gz)) {
    if (entry.type === 'global') {
      if (/^[0-9a-f]{40}$/.test(entry.pax.comment ?? '')) sha = entry.pax.comment;
      continue;
    }
    // GitHub prefixes every entry with "<repo>-<ref>/".
    const rel = entry.path.split('/').slice(1).join('/');
    if (!wanted.some((w) => rel.startsWith(w))) continue;
    if (entry.type === 'file') files.set(rel, { data: Buffer.from(entry.data), mode: entry.mode });
    else if (entry.type === 'symlink' || entry.type === 'link') skipped.push(rel);
  }
  return { sha, files, skipped };
}

/** Reads a skill that ships inside this npm package. */
export function readBundledSource(prefixes) {
  const files = new Map();
  for (const prefix of prefixes) {
    const root = join(PACKAGE_ROOT, prefix);
    const walk = (dir) => {
      for (const name of readdirSync(dir)) {
        if (name === '.DS_Store') continue;
        const abs = join(dir, name);
        const st = statSync(abs);
        if (st.isDirectory()) walk(abs);
        else if (st.isFile()) {
          const rel = relative(PACKAGE_ROOT, abs).split(sep).join('/');
          files.set(rel, { data: readFileSync(abs), mode: st.mode & 0o777 });
        }
      }
    };
    walk(root);
  }
  return { sha: `v${VERSION}`, files, skipped: [] };
}

/** Default fetcher used by the installer; tests inject their own. */
export async function defaultFetcher(source, prefixes) {
  if (source.type === 'bundled') return readBundledSource(prefixes);
  return fetchGithubSource(source, prefixes);
}
