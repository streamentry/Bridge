import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { parse } from 'yaml';

const record = JSON.parse(
  readFileSync(new URL('../docs/model-evals/results.json', import.meta.url), 'utf8'),
);
const hash = (value) => createHash('sha256').update(value).digest('hex');

test('published prompt evidence retains exact inputs and all recorded failures', () => {
  let executions = 0;
  let rejected = 0;
  for (const run of record.runs) {
    const cases = run.inputs.cases;
    assert.equal(new Set(cases.map((item) => item.id)).size, cases.length);
    assert.deepEqual(
      run.outputs.outputs.map((item) => item.id),
      cases.map((item) => item.id),
    );
    assert.deepEqual(
      run.assessments.map((item) => item.id),
      cases.map((item) => item.id),
    );
    for (const item of cases) assert.equal(hash(item.prompt), item.promptSha256);
    for (const output of run.outputs.outputs) assert.ok(output.response.trim().length > 0);
    executions += cases.length;
    rejected += run.assessments.filter((assessment) => !assessment.passed).length;
  }
  assert.equal(executions, record.totalExecutions);
  assert.ok(rejected >= 1, 'Do not erase the known initial failure from the development record.');
});

test('the currently advertised model checks match the actual blueprint prompt and version', () => {
  for (const summary of record.summary) {
    const source = readFileSync(
      new URL(`../src/content/tools/${summary.blueprint}.md`, import.meta.url),
      'utf8',
    );
    const frontmatter = parse(source.split('---')[1]);
    const prompt = source.match(/```text\n([\s\S]*?)\n```/)?.[1];
    const run = record.runs.find(
      (item) => item.blueprint === summary.blueprint && item.version === summary.version,
    );
    assert.ok(run, 'Every displayed result must have a recorded run.');
    assert.equal(
      frontmatter.version,
      summary.version,
      `Update evidence when ${summary.blueprint} changes.`,
    );
    assert.equal(
      hash(prompt),
      run.inputs.templateSha256,
      'Do not advertise an old prompt test for a changed prompt.',
    );
    assert.equal(summary.passed, run.assessments.filter((item) => item.passed).length);
    assert.equal(summary.total, run.inputs.cases.length);
  }
});
