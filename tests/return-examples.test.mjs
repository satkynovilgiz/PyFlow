import assert from 'node:assert/strict';
import { runPython } from './python.mjs';
import test from 'node:test';
import { returnExamples, returnSource } from '../content/return-examples.ts';

for (const example of returnExamples) {
  test(`return diagram matches Python for ${example.id}`, () => {
    const source = returnSource(example) + '\nimport sys\nprint(repr(result), file=sys.stderr)';
    const run = runPython(source);
    assert.equal(run.status, 0, run.stderr);
    assert.equal(run.stdout.trimEnd(), example.output);
    assert.equal(run.stderr.trimEnd(), example.value);
  });
}
