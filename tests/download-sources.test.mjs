import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { auditDownloadSources } from '../scripts/audit-downloads.mjs';

const sha = (text) => createHash('sha256').update(text).digest('hex');
const pdf = (subject) => `%PDF-1.4\n1 0 obj << /Subject (${subject}) >> endobj\n%%EOF\n`;

function fixture(t) {
  const downloadsDir = mkdtempSync(join(tmpdir(), 'bridge-downloads-'));
  t.after(() => rmSync(downloadsDir, { recursive: true, force: true }));
  const put = (name, content) => writeFileSync(join(downloadsDir, name), content);
  return { put, audit: () => auditDownloadSources({ downloadsDir }) };
}

test('a PDF generated from the current Markdown source passes', (t) => {
  const f = fixture(t);
  const source = '# Fictional kit\n\nCheck the result against its source.\n';
  f.put('kit.md', source);
  f.put('kit.pdf', pdf(`Source: kit.md; SHA-256: ${sha(source)}; edition: 2026-12-12`));
  assert.deepEqual(f.audit(), { errors: [], checked: 1 });
});

test('editing the Markdown without regenerating its PDF fails', (t) => {
  const f = fixture(t);
  f.put('kit.md', '# Fictional kit\n\nReviewed wording.\n');
  f.put('kit.pdf', pdf(`Source: kit.md; SHA-256: ${sha('# Fictional kit\n\nOld wording.\n')}; edition: 2026-12-12`));
  const { errors } = f.audit();
  assert.equal(errors.length, 1);
  assert.match(errors[0], /kit\.pdf.*kit\.md.*generate-downloads\.py/);
});

test('a PDF without a recorded source checksum, or naming another source, fails', (t) => {
  const f = fixture(t);
  f.put('kit.md', '# Fictional kit\n');
  f.put('kit.pdf', '%PDF-1.4\n%%EOF\n');
  assert.match(f.audit().errors[0], /no recorded source SHA-256/);
  f.put('kit.pdf', pdf(`Source: other.md; SHA-256: ${sha('# Fictional kit\n')}; edition: 2026-12-12`));
  assert.match(f.audit().errors[0], /names other\.md/);
});

test('a Markdown-only download needs no PDF, and a PDF without a Markdown source fails', (t) => {
  const f = fixture(t);
  f.put('worksheet.md', '# Fictional worksheet\n');
  assert.deepEqual(f.audit(), { errors: [], checked: 0 });
  f.put('orphan.pdf', pdf('Source: orphan.md; SHA-256: 0; edition: 2026-12-12'));
  assert.match(f.audit().errors[0], /orphan\.pdf.*no Markdown source/);
});

test('the committed handouts match their Markdown sources', () => {
  const result = auditDownloadSources({ downloadsDir: new URL('../public/downloads/', import.meta.url).pathname });
  assert.deepEqual(result.errors, []);
  assert.equal(result.checked, 2);
});
