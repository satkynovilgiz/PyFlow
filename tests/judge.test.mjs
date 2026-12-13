import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import { loadJudge } from '../scripts/judge-runtime.mjs';

const judge = await loadJudge();
after(() => setImmediate(() => process.exit()));
const run = (source, cases, options = {}) => judge({ source, functionName: 'f', cases, ...options });
const passes = (source, args, expected, options) => run(source, [{ args, expected }], options).results[0].passed;

test('exact answers may be tuples but not a different type', () => {
  assert.ok(passes('def f(a): return (1, 2)', [0], [1, 2]));
  assert.ok(!passes('def f(a): return 1', [0], true));
  assert.ok(!passes('def f(a): return True', [0], 1));
  assert.ok(!passes('def f(a): return "1"', [0], 1));
  assert.ok(!passes('def f(a): return [2, 1]', [0], [1, 2]));
  assert.ok(!passes('def f(a): pass', [0], []));
});

test('unordered, float and custom comparisons', () => {
  assert.ok(passes('def f(a): return [[3, 2], [1]]', [0], [[1], [2, 3]], { compare: 'unordered' }));
  assert.ok(passes('def f(a): return {2, 1}', [0], [1, 2], { compare: 'unordered' }));
  assert.ok(!passes('def f(a): return [1, 1, 2]', [0], [1, 2, 2], { compare: 'unordered' }));
  assert.ok(passes('def f(a): return 0.1 + 0.2', [0], 0.3, { compare: 'float' }));
  assert.ok(!passes('def f(a): return 0.301', [0], 0.3, { compare: 'float' }));
  const checker = 'def check(args, result, expected):\n    return args[0][result] == max(args[0])';
  assert.ok(passes('def f(a): return 2', [[5, 1, 5]], 0, { compare: 'custom', checker }));
  assert.ok(!passes('def f(a): return 9', [[5, 1, 5]], 0, { compare: 'custom', checker }));
});

test('in-place problems compare the changed list', () => {
  assert.ok(passes('def f(a): a.reverse()', [[1, 2]], [2, 1], { inPlace: 'all' }));
  assert.ok(passes('def f(a): return 1', [[1, 2]], [1], { inPlace: 'prefix' }));
  assert.match(run('def f(a): pass', [{ args: [[1]], expected: [1] }], { inPlace: 'prefix' }).results[0].error.text, /number of items/);
});

test('every test gets its own copy of the input', () => {
  const { results } = run('def f(a):\n    a.append(1)\n    return a', [{ args: [[]], expected: [1] }, { args: [[]], expected: [1] }]);
  assert.ok(results.every(result => result.passed));
});

test('class problems run their operations in order', () => {
  const source = 'class C:\n    def __init__(self, n): self.n = n\n    def add(self, k):\n        self.n += k\n        return self.n';
  const reply = judge({ source, kind: 'class', functionName: 'C', cases: [{ args: [['C', 'add', 'add'], [[1], [2], [3]]], expected: [null, 3, 6] }, { args: [['C', 'pop'], [[1], []]], expected: [null, 1] }] });
  assert.ok(reply.results[0].passed);
  assert.equal(reply.results[1].error.text, 'Your class needs a method named pop.');
});

test('tracebacks show only the learner’s lines', () => {
  const { results } = run('def g(x):\n    return 1 / x\n\ndef f(a):\n    return g(a)', [{ args: [0], expected: 1 }]);
  assert.deepEqual(results[0].error, { text: 'Line 5, in f\n    return g(a)\nLine 2, in g\n    return 1 / x\nZeroDivisionError: division by zero', line: 2 });
  assert.equal(run('def f(a)\n    pass', []).error.line, 1);
  assert.match(run('def f(a): return f(a)', [{ args: [1], expected: 1 }]).results[0].error.text, /more calls[\s\S]*RecursionError/);
  assert.equal(run('x = 1', []).error.text, 'Your code needs a function named f.');
  assert.match(run('def f(a): return input()', [{ args: [1], expected: 1 }]).results[0].error.text, /EOFError/);
  assert.match(run('def f(a): exit()', [{ args: [1], expected: 1 }]).results[0].error.text, /SystemExit|NameError/);
});

test('prints are kept apart from the answer and cut when they grow too long', () => {
  const [result] = run('def f(a):\n    print("hi", a)\n    return a', [{ args: [1], expected: 1 }]).results;
  assert.deepEqual([result.stdout, result.passed], ['hi 1\n', true]);
  assert.ok(run('def f(a):\n    for i in range(99999): print(i)', [{ args: [1], expected: 1 }]).results[0].stdout.length < 10_100);
});

test('submitting stops at the first failure and edited inputs use the reference', () => {
  const cases = [{ args: [1], expected: 1 }, { args: [2], expected: 0 }, { args: [3], expected: 3 }];
  assert.equal(run('def f(a): return a', cases, { stopOnFail: true }).results.length, 2);
  const reference = 'def f(a): return a * 2';
  const { results } = run('def f(a): return a + a', [{ args: [4] }, { args: [null] }], { reference });
  assert.deepEqual([results[0].expected, results[0].passed], ['8', true]);
  assert.match(results[1].error.text, /does not fit/);
});
