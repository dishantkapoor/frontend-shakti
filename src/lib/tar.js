// Minimal, dependency-free reader for the gzipped tarballs GitHub serves.
// Supports ustar, GNU long names (L) and pax headers (x / g), which is
// everything codeload.github.com emits.

import { gunzipSync } from 'node:zlib';

const BLOCK = 512;

function cstr(buf, start, len) {
  const slice = buf.subarray(start, start + len);
  const nul = slice.indexOf(0);
  return slice.subarray(0, nul === -1 ? slice.length : nul).toString('utf8');
}

function octal(buf, start, len) {
  const text = cstr(buf, start, len).trim();
  return text ? parseInt(text, 8) : 0;
}

export function parsePax(buf) {
  const out = {};
  let i = 0;
  while (i < buf.length) {
    const space = buf.indexOf(0x20, i);
    if (space === -1) break;
    const len = parseInt(buf.toString('utf8', i, space), 10);
    if (!Number.isFinite(len) || len <= 0) break;
    const record = buf.toString('utf8', space + 1, i + len - 1);
    const eq = record.indexOf('=');
    if (eq > 0) out[record.slice(0, eq)] = record.slice(eq + 1);
    i += len;
  }
  return out;
}

const TYPES = { '0': 'file', '\0': 'file', '7': 'file', '5': 'dir', '1': 'link', '2': 'symlink' };

/**
 * Iterate over entries of an uncompressed tar buffer.
 * Yields { path, type, data, mode } where type is file | dir | link | symlink | other.
 * Also yields { type: 'global', pax } for global pax headers (GitHub puts the commit SHA there).
 */
export function* readTar(buf) {
  let offset = 0;
  let pax = null;
  let longName = null;

  while (offset + BLOCK <= buf.length) {
    const header = buf.subarray(offset, offset + BLOCK);
    if (header[0] === 0 && header.every((b) => b === 0)) break;

    const name = cstr(header, 0, 100);
    const mode = octal(header, 100, 8);
    const size = octal(header, 124, 12);
    const typeflag = String.fromCharCode(header[156] || 0);
    const magic = cstr(header, 257, 6);
    const prefix = magic.startsWith('ustar') ? cstr(header, 345, 155) : '';

    offset += BLOCK;
    const data = buf.subarray(offset, offset + size);
    offset += Math.ceil(size / BLOCK) * BLOCK;

    if (typeflag === 'g') {
      yield { type: 'global', pax: parsePax(data) };
      continue;
    }
    if (typeflag === 'x') {
      pax = parsePax(data);
      continue;
    }
    if (typeflag === 'L') {
      longName = cstr(data, 0, data.length);
      continue;
    }

    const path = pax?.path ?? longName ?? (prefix ? `${prefix}/${name}` : name);
    pax = null;
    longName = null;

    yield { path, type: TYPES[typeflag] ?? 'other', data, mode };
  }
}

// Upper bound for an unpacked repo snapshot. Real skill repos are far smaller;
// this stops a malicious or broken archive from exhausting memory (zip bomb).
export const MAX_UNPACKED_BYTES = 512 * 1024 * 1024;

export function readTarGz(gz, { maxBytes = MAX_UNPACKED_BYTES } = {}) {
  let raw;
  try {
    raw = gunzipSync(gz, { maxOutputLength: maxBytes });
  } catch (err) {
    if (err.code === 'ERR_BUFFER_TOO_LARGE' || /maxOutputLength|buffer/i.test(err.message)) {
      throw new Error(`Archive unpacks to more than ${Math.round(maxBytes / 1048576)} MB; refusing to extract it.`);
    }
    throw new Error(`Archive is not valid gzip (${err.message}).`);
  }
  return readTar(raw);
}
