import assert from 'node:assert/strict';
import test from 'node:test';
import { parsePython, toPython } from '../src/lib/python-value.ts';
import { parameterNames } from '../src/problems/define.ts';

test('typed test inputs may use Python or JSON spelling', () => {
  assert.deepEqual(parsePython(" [1, -2.5, 'it\\'s', \"a\\\"b\", (True, None), []] "), [1, -2.5, "it's", 'a"b', [true, null], []]);
  assert.equal(parsePython('\'say "hi"\''), 'say "hi"');
  assert.equal(parsePython('"C:\\\\x"'), 'C:\\x');
  assert.deepEqual(parsePython('[1, 2,]'), [1, 2]);
  for (const wrong of ['', '[1 2]', '[1', '1 2', 'abc', '__import__("os")', '12abc', '[,]']) assert.equal(parsePython(wrong), undefined, wrong);
});

test('values survive a round trip', () => {
  for (const value of [null, true, 0, 'a\n"b"', [[1, 'x'], []]]) assert.deepEqual(parsePython(toPython(value)), value);
});

test('parameter names ignore type annotations', () => {
  assert.deepEqual(parameterNames('f(a: dict[str, int], b: list[tuple[int, int]] = [], c) -> int'), ['a', 'b', 'c']);
  assert.deepEqual(parameterNames('f() -> int'), []);
});
