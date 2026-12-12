import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { exercises } from '../content/exercises.ts';
import { walkthroughs } from '../content/walkthroughs.ts';
import { runPython } from './python.mjs';

const helper = readFileSync(new URL('../public/python/grade.py', import.meta.url), 'utf8');
function grade(source, tests) {
  const run = runPython(`${helper}\nprint(grade_code(*json.loads(sys.argv[1])))`, [JSON.stringify([source, tests])]);
  assert.equal(run.status, 0, run.stderr);
  return JSON.parse(run.stdout);
}

test('every walkthrough has exercises', () => {
  assert.deepEqual(Object.keys(exercises).sort(), walkthroughs.map(item => item.id).sort());
});

for (const [id, items] of Object.entries(exercises)) {
  test(`${id} exercises accept the solution and reject the starter`, () => {
    assert(walkthroughs.some(item => item.id === id), 'unknown walkthrough ' + id);
    assert(items.length >= 2, 'at least two exercises');
    assert.equal(new Set(items.map(item => item.id)).size, items.length);
    for (const item of items) {
      for (const key of ['title', 'prompt', 'hint']) {
        assert(item[key].en.trim(), key);
        assert.match(item[key].ru, /[а-яё]/i, key);
      }
      assert(item.tests.length >= 3, item.id + ' needs three tests');
      const solved = grade(item.solution, item.tests);
      assert(!solved.failure && solved.results.every(result => result.passed), item.id + ': ' + JSON.stringify(solved));
      const untouched = grade(item.starter, item.tests);
      assert(!untouched.failure && untouched.results.some(result => !result.passed), item.id + ' starter already passes');
    }
  });
}
