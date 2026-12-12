import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runPython } from './python.mjs';

const helper = readFileSync(new URL('../public/python/grade.py', import.meta.url), 'utf8');
export function grade(source, tests) {
  const run = runPython(`${helper}\nprint(grade_code(*json.loads(sys.argv[1])))`, [JSON.stringify([source, tests])]);
  assert.equal(run.status, 0, run.stderr);
  return JSON.parse(run.stdout);
}

test('each call is compared by value and type', () => {
  const { results } = grade('def f(n):\n    print("noise")\n    return n > 1', [
    { call: 'f(2)', expected: 'True' }, { call: 'f(2)', expected: '1' }, { call: 'f("a")', expected: 'True' },
  ]);
  assert.deepEqual(results.map(result => result.passed), [true, false, false]);
  assert.match(results[2].error, /^TypeError/);
  assert.equal(results[2].line, 3);
});

test('code that cannot run reports the line', () => {
  assert.deepEqual(grade('x = 1\nprint(y)', []).failure, { error: "NameError: name 'y' is not defined", line: 2 });
  assert.equal(grade('x = 1\ndef f(:', []).failure.line, 2);
});
