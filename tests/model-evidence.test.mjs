import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const record = JSON.parse(
  readFileSync(new URL('../docs/model-evals/results.json', import.meta.url), 'utf8'),
);
const hash = (value) => createHash('sha256').update(value).digest('hex');

test('published prompt evidence retains exact inputs and all recorded failures', () => {
  let executions = 0;
  let rejected = 0;
  assert.equal(new Set(record.runs.map((run) => run.id)).size, record.runs.length);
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

test('each advertised workflow points to the exact recorded prompt and assessment', () => {
  for (const summary of record.summary) {
    const source = readFileSync(
      new URL(`../src/content/tools/${summary.blueprint}.md`, import.meta.url),
      'utf8',
    );
    const run = record.runs.find((item) => item.id === summary.runId);
    assert.ok(run, 'Every displayed result must have a recorded run.');
    assert.equal(summary.blueprint, run.blueprint);
    assert.equal(summary.version, run.version, 'Display the revision actually tested.');
    assert.equal(summary.workflow, run.workflow, 'Do not mix simplification with translation.');
    const prompts = [...source.matchAll(/```text\n([\s\S]*?)\n```/g)].map((match) => match[1]);
    const prompt = prompts[run.inputs.templateIndex ?? 0];
    assert.ok(prompt, 'The recorded prompt must still exist in this blueprint.');
    assert.equal(
      hash(prompt),
      run.inputs.templateSha256,
      'Do not advertise old evidence for a changed prompt. An unchanged prompt may retain its original tested revision.',
    );
    assert.equal(summary.passed, run.assessments.filter((item) => item.passed).length);
    assert.equal(summary.total, run.inputs.cases.length);
  }
});
