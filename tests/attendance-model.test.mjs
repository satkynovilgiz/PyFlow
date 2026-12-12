import assert from 'node:assert/strict';
import { runPython } from './python.mjs';
import test from 'node:test';
import { attendanceExperiment, cutoff, experimentOutput, modelExample } from '../content/attendance-model.ts';

test('training stays before the cutoff and baseline uses only training attendance', () => {
  const result = attendanceExperiment();
  assert.equal(result.training.length, 9);
  assert.equal(result.later.length, 4);
  assert(result.training.every(row => row.date < cutoff));
  assert(result.later.every(row => row.date >= cutoff));
  assert.equal(result.baseline, 188 / 9);
  assert.deepEqual(result.results.map(row => row.id), ['m11', 'm12', 'm13', 'm14']);
  assert.equal(result.baselineMae.toFixed(2), '3.89');
  assert.equal(result.modelMae.toFixed(2), '1.73');
});

test('browser lesson Python agrees with displayed metrics', () => {
  const run = runPython(modelExample);
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout.trimEnd(), experimentOutput());
});
