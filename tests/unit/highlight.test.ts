import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tokenize } from '../../src/lib/highlight.ts';

const kinds = (line: string) => tokenize(line).filter((token) => token.text.trim()).map((token) => [token.kind, token.text.trim()]);

test('joins back into the same line', () => {
  for (const line of ['out = [x * x for x in nums if x % 2 == 0]', '    print(f"{a:>6}|{b}")  # done', "s = 'it\\'s'", '']) {
    assert.equal(tokenize(line).map((token) => token.text).join(''), line);
  }
});

test('colors keywords, calls and numbers', () => {
  assert.deepEqual(kinds('for x in range(10):'), [['keyword', 'for'], ['plain', 'x'], ['keyword', 'in'], ['function', 'range'], ['plain', '('], ['number', '10'], ['plain', '):']]);
});

test('does not color words inside strings or comments', () => {
  assert.deepEqual(kinds('print("for 1 in") # if 2'), [['function', 'print'], ['plain', '('], ['string', '"for 1 in"'], ['plain', ')'], ['comment', '# if 2']]);
});

test('does not mistake part of a name for a keyword or number', () => {
  assert.deepEqual(kinds('format2 = island'), [['plain', 'format2'], ['plain', '='], ['plain', 'island']]);
});
