// Builds small ustar / pax archives in memory so tests never hit the network.
import { gzipSync } from 'node:zlib';

function header(name, size, type = '0', mode = 0o644) {
  const h = Buffer.alloc(512);
  h.write(name.slice(0, 100), 0, 'utf8');
  h.write(mode.toString(8).padStart(7, '0') + '\0', 100);
  h.write('0000000\0', 108);
  h.write('0000000\0', 116);
  h.write(size.toString(8).padStart(11, '0') + '\0', 124);
  h.write('00000000000\0', 136);
  h.write('        ', 148);
  h.write(type, 156);
  h.write('ustar\0', 257);
  h.write('00', 263);
  let sum = 0;
  for (const b of h) sum += b;
  h.write(sum.toString(8).padStart(6, '0') + '\0 ', 148);
  return h;
}

function pad(buf) {
  const rest = buf.length % 512;
  return rest ? Buffer.concat([buf, Buffer.alloc(512 - rest)]) : buf;
}

function paxRecord(key, value) {
  const body = ` ${key}=${value}\n`;
  let len = Buffer.byteLength(body) + 1;
  len = Buffer.byteLength(body) + String(len).length;
  return `${len}${body}`;
}

/** entries: [{ path, content?, type?, mode? }]; globalPax: { comment } */
export function makeTarGz(entries, { globalPax } = {}) {
  const parts = [];
  if (globalPax) {
    const data = Buffer.from(Object.entries(globalPax).map(([k, v]) => paxRecord(k, v)).join(''));
    parts.push(header('pax_global_header', data.length, 'g'), pad(data));
  }
  for (const e of entries) {
    const data = Buffer.from(e.content ?? '');
    if (Buffer.byteLength(e.path) > 100) {
      const pax = Buffer.from(paxRecord('path', e.path));
      parts.push(header('PaxHeader', pax.length, 'x'), pad(pax));
    }
    parts.push(header(e.path, e.type === '5' ? 0 : data.length, e.type ?? '0', e.mode), e.type === '5' ? Buffer.alloc(0) : pad(data));
  }
  parts.push(Buffer.alloc(1024));
  return gzipSync(Buffer.concat(parts));
}
