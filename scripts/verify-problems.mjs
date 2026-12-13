import { loadJudge, requestFor } from './judge-runtime.mjs';
import { problems } from '../src/problems/index.ts';

const failures = [];
const fail = (problem, text) => failures.push(`${problem.id}. ${problem.slug}: ${text}`);
const slugs = new Set(problems.map(problem => problem.slug));
const judge = await loadJudge();
let tests = 0;

if (slugs.size !== problems.length) failures.push('Two problems share a slug.');
problems.forEach((problem, index) => {
  if (problem.id !== index + 1) fail(problem, `expected id ${index + 1}`);
  if (problem.tests.length < 8) fail(problem, `has ${problem.tests.length} tests, needs at least 8`);
  if (problem.examples.length < 2 || problem.examples.length > 3) fail(problem, 'needs 2 or 3 examples');
  if (problem.hints.length < 2 || problem.hints.length > 3) fail(problem, 'needs 2 or 3 hints');
  if (!problem.constraints.length) fail(problem, 'has no constraints');
  if (new Set(problem.tests.map(test => JSON.stringify(test.args))).size !== problem.tests.length) fail(problem, 'has the same test twice');
  for (const slug of problem.related) if (!slugs.has(slug) || slug === problem.slug) fail(problem, `related problem "${slug}" does not exist`);
  for (const test of problem.tests) if (test.args.length !== problem.params.length) fail(problem, `a test has ${test.args.length} arguments for ${problem.params.length} parameters`);

  tests += problem.tests.length;
  const reply = judge(requestFor(problem));
  if (reply.error) fail(problem, reply.error.text);
  reply.results.forEach((result, test) => {
    if (!result.passed) fail(problem, `test ${test + 1} expected ${result.expected}, got ${result.actual ?? result.error.text}`);
  });
  const slow = reply.results.reduce((sum, result) => sum + result.ms, 0);
  if (slow > 1000) fail(problem, `the solution takes ${Math.round(slow)} ms, too close to the 3 second limit`);
  // The starter code has to load, and must not pass by accident.
  const starter = judge(requestFor(problem, problem.starterCode));
  if (starter.error) fail(problem, `starter code: ${starter.error.text}`);
  else if (starter.results.every(result => result.passed)) fail(problem, 'the starter code passes every test');
});

if (failures.length) {
  console.error(failures.join('\n') + `\n\n${failures.length} problems found.`);
  process.exit(1);
}
console.log(`All ${problems.length} official solutions pass their ${tests} tests.`);
process.exit(0);
