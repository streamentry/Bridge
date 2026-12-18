import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { parse } from 'yaml';
import { checkPilot } from '../src/lib/pilot.mjs';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('count the two overlapping outcomes independently with all starters in the denominator', () => {
  const check = (...counts) => checkPilot(counts.map(String), 'no');
  assert.match(check(5, 4, 4, 4), /^Both targets met.*needs 4/);
  assert.match(check(6, 6, 5, 5), /^Both targets met.*needs 5/);
  assert.match(check(6, 5, 4, 5), /^Review verification/);
  assert.match(check(6, 5, 5, 4), /^Review timing/);
  assert.match(check(7, 5, 5, 5), /^Review verification and timing/);
  assert.match(check(1, 0, 0, 0), /^Review/);
  assert.match(check(0, 0, 0, 0), /^Unassessed/);
});

test('an incident takes priority even if totals are incomplete or perfect', () => {
  for (const counts of [[], ['5', '5', '5', '5']]) {
    assert.match(checkPilot(counts, 'yes'), /^Pause/);
  }
  for (const blocker of ['', 'unknown', undefined]) {
    assert.match(checkPilot(['5', '5', '5', '5'], blocker), /^Unassessed/);
  }
});

test('impossible, missing, fractional and unsafe totals never produce a result', () => {
  for (const counts of [
    ['4', '5', '4', '4'],
    ['5', '4', '5', '4'],
    ['5', '4', '4', '5'],
    ['0', '1', '0', '0'],
  ]) {
    assert.match(checkPilot(counts, 'no'), /^Check the counts/);
  }
  for (const bad of [
    '',
    '  ',
    'unknown',
    '-1',
    '1.2',
    '0x0',
    '5e0',
    '5 books',
    '9007199254740992',
  ]) {
    assert.match(checkPilot(['5', '5', '5', bad], 'no'), /^Enter four/);
  }
});

test('a separate public issue form asks for consent and one real trial with both outcome counts', () => {
  const { body } = parse(read('.github/ISSUE_TEMPLATE/pilot-report.yml'));
  const fields = new Map(body.filter((field) => field.id).map((field) => [field.id, field]));
  assert.equal(
    fields.get('consent').attributes.options.filter((option) => option.required).length,
    2,
  );
  for (const key of [
    'activity',
    'mode',
    'coverage',
    'starters',
    'checked',
    'verified',
    'timely',
    'blocker',
    'change',
  ]) {
    assert.equal(fields.get(key)?.validations?.required, true, key);
  }
  assert.deepEqual(fields.get('blocker').attributes.options, ['Yes', 'No', 'Unknown']);
});

test('print and web tasks use the same source and draft and leave the answer to the host', () => {
  const task = read('public/downloads/bridge-pilot-task.md');
  const web = read('src/pages/pilot/task.astro');
  for (const section of ['Original note', 'Draft to check']) {
    const quote = task.split('## ' + section + '\n\n')[1].split('\n')[0];
    assert.ok(web.includes(quote), section);
  }
  const answer = 'Room 4 is unsupported';
  for (const learner of [task, web]) assert.ok(!learner.includes(answer));
  for (const host of ['public/downloads/bridge-pilot-host.md', 'src/pages/pilot/index.astro']) {
    assert.ok(read(host).includes(answer));
    assert.ok(read(host).includes('The room is still unconfirmed.'));
  }
});
