import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { unzipSync } from 'fflate';
import { createOfflineArchive } from '../scripts/package-offline.mjs';

test('an offline archive preserves files, licenses and reproducible checksums', () => {
  const root = mkdtempSync(join(tmpdir(), 'bridge-archive-'));
  try {
    const directory = join(root, 'offline');
    mkdirSync(join(directory, 'learn'), { recursive: true });
    const contents = {
      'index.html': '<!doctype html><a href="learn/index.html">Learn</a>',
      'learn/index.html': '<!doctype html><h1>Read offline</h1>',
      LICENSE: 'Code license',
      'LICENSE-CONTENT.md': 'Content license',
    };
    for (const [path, text] of Object.entries(contents)) writeFileSync(join(directory, path), text);
    const first = createOfflineArchive({ directory, output: join(root, 'one.zip') });
    const second = createOfflineArchive({ directory, output: join(root, 'two.zip') });
    assert.equal(
      first.sha256,
      second.sha256,
      'Packaging equal files must produce equal ZIP bytes.',
    );
    const packed = readFileSync(first.output);
    assert.equal(createHash('sha256').update(packed).digest('hex'), first.sha256);
    assert.equal(readFileSync(`${first.output}.sha256`, 'utf8'), `${first.sha256}  one.zip\n`);
    const unpacked = unzipSync(packed);
    assert.equal(Object.keys(unpacked).length, Object.keys(contents).length);
    for (const [path, text] of Object.entries(contents)) {
      assert.equal(Buffer.from(unpacked[`bridge-offline/${path}`]).toString(), text);
    }
    assert.throws(
      () => createOfflineArchive({ directory, output: join(directory, 'nested.zip') }),
      /outside/,
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('offline packaging rejects links to files outside its delivery tree', () => {
  const root = mkdtempSync(join(tmpdir(), 'bridge-archive-link-'));
  try {
    const directory = join(root, 'offline');
    mkdirSync(directory);
    writeFileSync(join(root, 'private.txt'), 'Not a delivery file');
    symlinkSync(join(root, 'private.txt'), join(directory, 'linked.txt'));
    assert.throws(
      () => createOfflineArchive({ directory, output: join(root, 'kit.zip') }),
      /Symlinks/,
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
