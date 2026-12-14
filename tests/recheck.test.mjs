import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { recheckSchedule } from '../scripts/audit-content.mjs';
import { STALE_AFTER_DAYS, recheckByDate } from '../src/lib/recheck.mjs';

test('recheckByDate adds the stale window to a date or ISO string', () => {
  assert.equal(recheckByDate('2026-12-12'), '2027-03-12');
  assert.equal(recheckByDate(new Date('2026-12-12T00:00:00Z')), '2027-03-12');
  assert.equal(recheckByDate('2026-01-01', 1), '2026-01-02');
});

test('page footer date matches the offline kit schedule', () => {
  assert.equal(STALE_AFTER_DAYS, 90);
  for (const row of recheckSchedule()) assert.equal(recheckByDate(row.lastVerified), row.recheckBy);
});

test('the printed provenance line shows the re-check date', () => {
  const component = readFileSync(new URL('../src/components/LastVerified.astro', import.meta.url), 'utf8');
  assert.match(component, /Re-check by/);
  assert.match(component, /recheckByDate\(date\)/);
});
