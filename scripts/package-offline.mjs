import { createHash } from 'node:crypto';
import { lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { zipSync } from 'fflate';
import { auditOfflineKit } from './offline-export.mjs';

/** Package a verified reading copy. Fixed entry metadata makes equal inputs reproducible. */
export function createOfflineArchive({
  directory = 'offline',
  output = 'dist/downloads/bridge-offline-kit.zip',
} = {}) {
  const root = resolve(directory);
  const destination = resolve(output);
  if (destination === root || destination.startsWith(`${root}${sep}`)) {
    throw new Error('Write the archive outside the offline directory.');
  }
  const files = {};
  const walk = (folder) => {
    for (const name of readdirSync(folder).sort()) {
      const path = join(folder, name);
      const stat = lstatSync(path);
      if (stat.isSymbolicLink())
        throw new Error(`Symlinks are not allowed in the offline kit: ${path}`);
      if (stat.isDirectory()) walk(path);
      else if (stat.isFile()) {
        const entry = relative(root, path).split(sep).join('/');
        files[`bridge-offline/${entry}`] = readFileSync(path);
      } else throw new Error(`Unsupported offline file: ${path}`);
    }
  };
  walk(root);
  for (const required of ['index.html', 'LICENSE', 'LICENSE-CONTENT.md']) {
    if (!files[`bridge-offline/${required}`]) throw new Error(`Missing offline file: ${required}`);
  }
  // ZIP timestamps contain local calendar fields. This local date keeps them identical across zones.
  const bytes = zipSync(files, { level: 9, mtime: new Date(1980, 0, 1, 0, 0, 0), os: 0, attrs: 0 });
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, bytes);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  writeFileSync(`${destination}.sha256`, `${sha256}  ${destination.split(sep).at(-1)}\n`);
  return { output: destination, files: Object.keys(files).length, bytes: bytes.length, sha256 };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const audit = auditOfflineKit('offline');
  if (audit.errors.length)
    throw new Error(`Offline archive audit failed:\n${audit.errors.join('\n')}`);
  const result = createOfflineArchive();
  console.log(
    `Offline archive: ${result.files} files, ${result.bytes} bytes; SHA-256 ${result.sha256}`,
  );
}
