import assert from 'node:assert/strict';
import test from 'node:test';
import { compareOutput, visibleOutput } from '../src/learn/output-comparison.ts';

test('finds meaningful spaces, tabs, and breaks', () => {
  assert.deepEqual(compareOutput('Hi there', 'Hi  there\n'), { line: 1, column: 4, predicted: 't', printed: '␠' });
  assert.deepEqual(compareOutput('12\n20\n25', '12\n20 25\n'), { line: 2, column: 3, predicted: '↵', printed: '␠' });
  assert.deepEqual(compareOutput('x\t', 'x\n'), { line: 1, column: 2, predicted: '⇥', printed: '∅' });
  assert.equal(visibleOutput('a \n\t'), 'a␠↵\n⇥');
});

test('accepts one terminal newline or empty output and handles Unicode characters', () => {
  assert.equal(compareOutput('Привет', 'Привет\n'), null);
  assert.equal(compareOutput('', ''), null);
  assert.equal(compareOutput('x', 'x\n\n').printed, '↵');
  assert.equal(compareOutput('🐍a', '🐍b').column, 2);
});
