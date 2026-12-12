import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runPython } from './python.mjs';

const helper = readFileSync(new URL('../public/python/trace.py', import.meta.url), 'utf8');
function trace(source, input = [], limit = 800) {
  const run = runPython(`${helper}\nprint(trace_code(*json.loads(sys.argv[1])))`, [JSON.stringify([source, input, limit])]);
  assert.equal(run.status, 0, run.stderr);
  return JSON.parse(run.stdout);
}

test('every line is recorded before it runs, with the values so far', () => {
  const { steps, error } = trace('x = 1\nx = x + 1\nprint(x)');
  assert.equal(error, null);
  assert.deepEqual(steps.map(step => [step.line, step.vars.x?.repr, step.stdout]), [
    [1, undefined, ''], [2, '1', ''], [3, '2', ''], [null, '2', '2\n'],
  ]);
});

test('functions, collections and input are visible', () => {
  const { steps } = trace('def double(n):\n    return n * 2\npairs = {"a": double(int(input()))}\nnums = list(range(20))', ['4']);
  assert(steps.some(step => step.func === 'double' && step.vars.n.repr === '4'));
  const { vars } = steps.at(-1);
  assert.deepEqual(vars.pairs.items, ["'a': 8"]);
  assert.equal(vars.nums.items.length, 12);
  assert.equal(vars.nums.more, true);
  assert.equal(vars.double, undefined);
});

test('errors keep the steps before them', () => {
  const { steps, error } = trace('x = 1\nprint(y)');
  assert.equal(error, "NameError: name 'y' is not defined");
  assert.equal(steps.at(-2).line, 2);
  assert.match(trace('print(').error, /^SyntaxError/);
});

test('an endless loop stops at the limit even if the code catches exceptions', () => {
  const { steps, limit, error } = trace('while True:\n    try:\n        n = 1\n    except Exception:\n        pass', [], 50);
  assert.equal(limit, 50);
  assert.equal(error, null);
  assert.equal(steps.length, 51);
});
