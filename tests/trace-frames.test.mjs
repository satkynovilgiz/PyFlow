import assert from 'node:assert/strict';
import test from 'node:test';
import { canTrace, traceWalkthrough } from '../src/learn/trace-frames.ts';

const number = repr => ({ type: 'int', repr });
const step = (line, vars, stdout = '', extra = {}) => ({ line, func: '<module>', vars, stdout, ...extra });

test('only values that changed since the previous step are highlighted', () => {
  const list = items => ({ type: 'list', items });
  const { frames } = traceWalkthrough('a = 1\nb = [1]\nb.append(2)\n\n', { error: null, limit: null, steps: [
    step(1, {}), step(2, { a: number('1') }), step(3, { a: number('1'), b: list(['1']) }),
    step(null, { a: number('1'), b: list(['1', '2']) }, 'hi\n', { end: true }),
  ] });
  assert.equal(frames[1].scene[0].fresh, true);
  assert.equal(frames[2].scene[0].fresh, false);
  assert.deepEqual(frames[3].scene[1].cells.map(cell => cell.state), ['idle', 'active']);
  assert.deepEqual(frames[3].scene[2].items, [{ text: 'hi', active: true }]);
  assert.equal(frames[1].caption.ru, 'сейчас выполнится строка 2');
  assert.equal(frames[3].caption.en, 'finished');
});

test('an error stays on the failing line and the limit is explained', () => {
  const steps = [step(1, {}), step(2, {}), step(null, {}, '', { end: true })];
  const failed = traceWalkthrough('x = 1\ny', { steps, error: 'NameError: y', limit: null }).frames.at(-1);
  assert.deepEqual([failed.line, failed.error, failed.caption.en], [2, true, 'NameError: y']);
  assert.match(traceWalkthrough('', { steps, error: null, limit: 800 }).frames.at(-1).caption.ru, /800 шагов/);
});

test('programs that import data libraries are not traced', () => {
  for (const source of ['import numpy as np', 'x = 1\nfrom pandas import DataFrame', '    import json, sqlite3']) assert(!canTrace(source), source);
  assert(canTrace('import json\nprint("import numpy")'));
});
