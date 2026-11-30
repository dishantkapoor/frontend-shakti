import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { readTarGz } from '../src/lib/tar.js';
import { readLimited } from '../src/lib/sources.js';
import { validateRegistry } from '../src/lib/registry.js';
import { makeTarGz } from './helpers/tar-writer.js';

test('security: refuses archives that unpack beyond the limit (zip bomb)', () => {
  const bomb = gzipSync(Buffer.alloc(8 * 1024 * 1024)); // 8 MB of zeros, a few KB compressed
  assert.ok(bomb.length < 64 * 1024);
  assert.throws(() => [...readTarGz(bomb, { maxBytes: 1024 * 1024 })], /refusing to extract/);
});

test('security: refuses data that is not gzip', () => {
  assert.throws(() => [...readTarGz(Buffer.from('<html>not a tarball</html>'))], /not valid gzip/);
});

test('security: normal archives still extract under the limit', () => {
  const gz = makeTarGz([{ path: 'r-main/skills/a/SKILL.md', content: 'ok' }]);
  assert.equal([...readTarGz(gz, { maxBytes: 1024 * 1024 })].length, 1);
});

test('security: downloads stop at the size limit, whether declared or streamed', async () => {
  const big = new Response(new Uint8Array(2048), { headers: { 'content-length': '2048' } });
  await assert.rejects(readLimited(big, 1024, 'x'), /over the/);

  const stream = new ReadableStream({
    pull(controller) { controller.enqueue(new Uint8Array(512)); },
  });
  await assert.rejects(readLimited(new Response(stream), 4096, 'x'), /over the/);

  const ok = await readLimited(new Response('hello'), 1024);
  assert.equal(ok.toString(), 'hello');
});

test('security: the registry cannot point outside a skill folder or at odd repos', () => {
  const base = { registryVersion: 1, packs: { core: '' } };
  const reg = (repo, path, ref) => ({ ...base, sources: { s: { type: 'github', repo, ref } }, skills: [{ name: 'a', source: 's', path, packs: ['core'] }] });
  assert.throws(() => validateRegistry(reg('a/b', '/etc/passwd')), /unsafe path/);
  assert.throws(() => validateRegistry(reg('a/b', 'skills/../../x')), /unsafe path/);
  assert.throws(() => validateRegistry(reg('a/b', 'C:\\Windows')), /unsafe path/);
  assert.throws(() => validateRegistry(reg('https://evil.example/a', 'skills/a')), /invalid repo/);
  assert.throws(() => validateRegistry(reg('a/b', 'skills/a', 'main; rm -rf /')), /invalid ref/);
  assert.throws(() => validateRegistry({ ...base, sources: { s: { type: 'github', repo: 'a/b' } }, skills: [{ name: '../x', source: 's', path: 'a', packs: ['core'] }] }), /Invalid skill name/);
});
