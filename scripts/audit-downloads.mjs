import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const SUBJECT = /\/Subject\s*\(Source: ([^;()]+); SHA-256: ([0-9a-f]{64});/;

/**
 * Printed handouts travel further than the site. scripts/generate-downloads.py
 * records each PDF's Markdown source SHA-256 in its Subject metadata; fail when
 * a source was edited (for example during editorial review) without
 * regenerating the PDF, so a printed copy never contradicts the reviewed text.
 */
export function auditDownloadSources({ downloadsDir = 'public/downloads' } = {}) {
  const errors = [];
  let checked = 0;
  const pdfs = existsSync(downloadsDir) ? readdirSync(downloadsDir).filter((name) => name.endsWith('.pdf')).sort() : [];
  for (const pdf of pdfs) {
    const sourceName = pdf.replace(/\.pdf$/, '.md');
    const sourcePath = join(downloadsDir, sourceName);
    if (!existsSync(sourcePath)) {
      errors.push(`downloads/${pdf}: has no Markdown source (${sourceName}); handouts must be generated from a committed source.`);
      continue;
    }
    const match = readFileSync(join(downloadsDir, pdf)).toString('latin1').match(SUBJECT);
    if (!match) {
      errors.push(`downloads/${pdf}: no recorded source SHA-256 in PDF metadata; regenerate with scripts/generate-downloads.py.`);
      continue;
    }
    const [, recordedName, recordedHash] = match;
    if (recordedName !== sourceName) {
      errors.push(`downloads/${pdf}: metadata names ${recordedName}, expected ${sourceName}.`);
      continue;
    }
    const actualHash = createHash('sha256').update(readFileSync(sourcePath)).digest('hex');
    if (actualHash !== recordedHash) {
      errors.push(`downloads/${pdf}: out of date with ${sourceName} (recorded ${recordedHash.slice(0, 12)}…, current ${actualHash.slice(0, 12)}…); run python3 scripts/generate-downloads.py and inspect the pages.`);
      continue;
    }
    checked += 1;
  }
  return { errors, checked };
}
