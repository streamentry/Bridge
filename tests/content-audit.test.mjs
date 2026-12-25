import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { stringify } from 'yaml';
import { auditContent, recheckSchedule } from '../scripts/audit-content.mjs';

function fixture(t) {
  const contentDir = mkdtempSync(join(tmpdir(), 'bridge-content-'));
  t.after(() => rmSync(contentDir, { recursive: true, force: true }));
  const write = (id, overrides = {}, collection = 'learn', body = 'Start with a small, fictional example and compare the result with its source.\n') => {
    const data = {
      title: `Practical Bridge lesson about ${id}`,
      description: `Learn a practical community skill with the ${id} lesson, including a fictional exercise and source checks.`,
      locale: 'en', translationKey: id, author: 'Bridge contributors',
      reviewStatus: 'needs-human-review', lastVerified: '2026-12-12', published: '2026-12-12',
      version: '0.1.0', draft: false, order: 1, duration: 12, prerequisites: [], ...overrides,
    };
    const file = join(contentDir, collection, `${id}.md`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `---\n${stringify(data)}---\n${body}`);
  };
  const audit = (options = {}) => auditContent({ contentDir, today: '2026-12-12', minimums: { learn: 1, tools: 0, playbook: 0 }, ...options });
  return { write, audit, contentDir };
}

test('a published ordered curriculum with known prerequisites passes', (t) => {
  const f = fixture(t);
  f.write('first');
  f.write('second', { order: 2, prerequisites: ['first'] });
  assert.deepEqual(f.audit().errors, []);
});

test('duplicate and skipped lesson orders cannot pass', (t) => {
  const f = fixture(t);
  f.write('first');
  f.write('second', { order: 1 });
  assert.ok(f.audit().errors.some((error) => error.includes('unique and contiguous')));
  f.write('second', { order: 3 });
  assert.ok(f.audit().errors.some((error) => error.includes('unique and contiguous')));
});

test('missing, draft, and later prerequisites are rejected', (t) => {
  const f = fixture(t);
  f.write('first', { prerequisites: ['private', 'missing', 'second'] });
  f.write('second', { order: 2 });
  f.write('private', { draft: true, order: 3 });
  const errors = f.audit().errors.join('\n');
  assert.match(errors, /prerequisite does not name a published lesson: private/);
  assert.match(errors, /prerequisite does not name a published lesson: missing/);
  assert.match(errors, /prerequisite must precede this lesson: second/);
});

test('cycles are detected without an infinite traversal', (t) => {
  const f = fixture(t);
  f.write('first', { prerequisites: ['second'] });
  f.write('second', { order: 2, prerequisites: ['first'] });
  assert.ok(f.audit().errors.some((error) => error.includes('prerequisite cycle')));
});

test('future and impossible verification dates are rejected', (t) => {
  const f = fixture(t);
  f.write('first', { lastVerified: '2026-12-13' });
  assert.ok(f.audit().errors.some((error) => error.includes('cannot be in the future')));
  f.write('first', { lastVerified: '2026-02-30' });
  assert.ok(f.audit().errors.some((error) => error.includes('must be a real date')));
});

test('human-reviewed status requires a distinct named reviewer', (t) => {
  const f = fixture(t);
  f.write('first', { reviewStatus: 'human-reviewed' });
  assert.ok(f.audit().errors.some((error) => error.includes('requires a named reviewer')));
  f.write('first', { reviewStatus: 'human-reviewed', reviewer: 'Bridge contributors' });
  assert.ok(f.audit().errors.some((error) => error.includes('other than the author')));
  f.write('first', { reviewStatus: 'human-reviewed', reviewer: 'A recorded reviewer' });
  assert.ok(f.audit().errors.some((error) => error.includes('reviewEvidence URL')));
  f.write('first', { reviewStatus: 'human-reviewed', reviewer: 'A recorded reviewer', reviewEvidence: 'https://example.test/reviews/first' });
  assert.deepEqual(f.audit().errors, []);
});

test('published content minima do not count drafts', (t) => {
  const f = fixture(t);
  f.write('first', { draft: true });
  assert.ok(f.audit().errors.some((error) => error.includes('found 0')));
});

test('omitting draft cannot publish unreviewed content or satisfy publication minima', (t) => {
  const f = fixture(t);
  f.write('unmarked', { draft: undefined, lastVerified: '2025-01-01' });
  const unmarked = f.audit();
  assert.equal(unmarked.counts.learn, 0);
  assert.deepEqual(unmarked.errors, ['learn: expected at least 1 published English entries; found 0']);
  assert.deepEqual(unmarked.warnings, []);

  // Deliberate pilot inclusion still works; the unmarked draft does not duplicate its order.
  f.write('included', { draft: false });
  const included = f.audit();
  assert.equal(included.counts.learn, 1);
  assert.deepEqual(included.errors, []);
  assert.deepEqual(included.warnings, []);
});

test('duplicate YAML fields fail instead of silently replacing provenance', (t) => {
  const f = fixture(t);
  mkdirSync(join(f.contentDir, 'learn'), { recursive: true });
  writeFileSync(join(f.contentDir, 'learn/first.md'), '---\ntitle: One lesson\nreviewStatus: needs-human-review\nreviewStatus: human-reviewed\n---\nExample.');
  assert.ok(f.audit().errors.some((error) => error.includes('invalid frontmatter')));
});

test('stale lastVerified dates on published entries warn without failing the build', (t) => {
  const f = fixture(t);
  f.write('first', { lastVerified: '2026-09-12' });
  f.write('second', { order: 2, lastVerified: '2026-09-13' });
  f.write('private', { draft: true, order: 3, lastVerified: '2025-01-01' });
  const result = f.audit();
  assert.deepEqual(result.errors, []);
  assert.equal(result.warnings.length, 1);
  assert.match(result.warnings[0], /learn\/first\.md: lastVerified 2026-09-12 is 91 days old/);
});

test('the staleness window is configurable and must be a positive whole number', (t) => {
  const f = fixture(t);
  f.write('first', { lastVerified: '2026-12-01' });
  assert.equal(f.audit({ staleAfterDays: 10 }).warnings.length, 1);
  assert.equal(f.audit({ staleAfterDays: 11 }).warnings.length, 0);
  assert.ok(f.audit({ staleAfterDays: 0 }).errors.some((error) => error.includes('staleAfterDays')));
});

test('the re-check schedule lists published pages by earliest due date', (t) => {
  const f = fixture(t);
  f.write('first', { lastVerified: '2026-12-12' });
  f.write('second', { order: 2, lastVerified: '2026-11-01', title: 'An older practical Bridge lesson' });
  f.write('private', { order: 3, draft: true });
  assert.deepEqual(recheckSchedule({ contentDir: f.contentDir }), [
    { path: 'learn/second.md', title: 'An older practical Bridge lesson', lastVerified: '2026-11-01', recheckBy: '2027-01-30' },
    { path: 'learn/first.md', title: 'Practical Bridge lesson about first', lastVerified: '2026-12-12', recheckBy: '2027-03-12' },
  ]);
  assert.equal(recheckSchedule({ contentDir: f.contentDir, staleAfterDays: 1 })[0].recheckBy, '2026-11-02');
  assert.throws(() => recheckSchedule({ contentDir: f.contentDir, staleAfterDays: 0 }), /positive whole number/);
});

// AGENTS.md standard 3: every tool blueprint must prominently include a privacy risk level
// and a redaction checklist. The level is a schema field; these cover the checklist, which
// the audit locates through the heading the blueprint itself declares.
const REDACTION_BODY = `## What should you remove before using a model?

- Names, contact details, account identifiers, signatures, and exact addresses.
- Health, immigration, legal, financial, or family details that could identify a person.
- Free-text details that reconnect a person to a place, rare event, or small group.

Inspect the text locally first; never ask a chatbot to redact a real record for you.

## Which prompt should you copy?

\`\`\`text
## This heading is sample prompt text, not a section of the page.
\`\`\`
`;

function blueprint(f, overrides = {}, body = REDACTION_BODY) {
  const data = { privacyRisk: 'high', redactionAnchor: 'what-should-you-remove-before-using-a-model', ...overrides };
  f.write('intake', data, 'tools', body);
  // A draft or non-English blueprint cannot meet the published English minimum.
  const tools = data.draft === false && (data.locale ?? 'en') === 'en' ? 1 : 0;
  return f.audit({ minimums: { learn: 0, tools, playbook: 0 } }).errors;
}

test('a blueprint whose declared redaction section exists and gives guidance passes', (t) => {
  assert.deepEqual(blueprint(fixture(t)), []);
});

test('a blueprint without a usable declared redaction section cannot pass', (t) => {
  const f = fixture(t);
  for (const redactionAnchor of [undefined, '   ', 'What should you remove?', '-leading-hyphen']) {
    assert.ok(blueprint(f, { redactionAnchor }).some((error) => error.includes('redactionAnchor must be the heading slug')), `accepted ${redactionAnchor}`);
  }
});

test('a declared redaction anchor that names no heading on the page cannot pass', (t) => {
  const errors = blueprint(fixture(t), { redactionAnchor: 'what-should-you-remove' });
  assert.ok(errors.some((error) => error.includes('names no heading')), errors.join('\n'));
});

test('a heading inside a fenced code block is not a redaction section', (t) => {
  const errors = blueprint(fixture(t), { redactionAnchor: 'this-heading-is-sample-prompt-text-not-a-section-of-the-page' });
  assert.ok(errors.some((error) => error.includes('names no heading')), errors.join('\n'));
});

test('a near-empty redaction section cannot pass', (t) => {
  const stub = '## What should you remove before using a model?\n\nRemove private details.\n\n## Next\n\nCopy the prompt below and keep the five-field review sheet open beside it while you work.\n';
  const errors = blueprint(fixture(t), {}, stub);
  assert.ok(errors.some((error) => error.includes('characters of guidance')), errors.join('\n'));
});

test('the redaction requirement applies to blueprints in any locale, drafts included', (t) => {
  const f = fixture(t);
  const vietnamese = '## Bạn nên bỏ những gì trước khi dùng mô hình?\n\n- Tên, chi tiết liên lạc, mã tài khoản, chữ ký và địa chỉ chính xác của một người.\n- Chi tiết y tế, pháp lý hoặc tài chính có thể nhận ra hoặc gây hại cho một người nào đó.\n- Hướng dẫn nằm trong ghi chú, liên kết hoặc phần chân thư được sao chép vào đây.\n';
  assert.deepEqual(blueprint(f, { locale: 'vi', draft: true, redactionAnchor: 'bạn-nên-bỏ-những-gì-trước-khi-dùng-mô-hình' }, vietnamese), []);
  assert.ok(blueprint(f, { locale: 'vi', draft: true, redactionAnchor: 'what-should-you-remove-before-using-a-model' }, vietnamese)
    .some((error) => error.includes('names no heading')));
});
