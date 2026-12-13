import assert from 'node:assert/strict';
import test from 'node:test';
import { highlight, highlightLines } from '../src/learn/highlight.ts';

const types = code => highlight(code).filter(token => token.type).map(token => [token.text, token.type]);

test('keywords, builtins, numbers, strings and comments get their own types', () => {
  assert.deepEqual(types('for i in range(5): print(f"if {i}")  # for 3'), [
    ['for', 'keyword'], ['in', 'keyword'], ['range', 'builtin'], ['5', 'number'], ['print', 'builtin'],
    ['f"if {i}"', 'string'], ['# for 3', 'comment'],
  ]);
  assert.deepEqual(types('x.set(format1)'), []);
});

test('highlighting never changes the code, even when a string is unfinished', () => {
  for (const code of ['a = """one\ntwo"""\nprint(a)\n', 'print("oops\nx = 1', '', 'имя = 4.50']) {
    assert.equal(highlight(code).map(token => token.text).join(''), code);
    assert.equal(highlightLines(code).map(line => line.map(token => token.text).join('')).join('\n'), code);
  }
});
