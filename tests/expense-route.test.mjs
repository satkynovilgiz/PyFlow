import assert from 'node:assert/strict';
import test from 'node:test';
import { runPython } from './python.mjs';
import { expenseCases, expenseRoute, expenseSolution } from '../content/expense-route.ts';
import { first } from '../content/course.ts';
import { rest } from '../content/lessons.ts';
import { stages } from '../content/stages.ts';

test('foundations route leads from the first script to the blank-editor report', () => {
  assert.deepEqual(stages[0].lessons, expenseRoute.map(step => step.id));
  const ids = new Set([first, ...rest].map(lesson => lesson.id));
  for (const step of expenseRoute) assert(ids.has(step.id));
});

for (const item of expenseCases) test('report handles ' + item.id, () => {
  const result = runPython(item.setup + '\n' + expenseSolution);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trimEnd(), item.output);
});
