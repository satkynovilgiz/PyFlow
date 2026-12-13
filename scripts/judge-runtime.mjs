import { readFileSync } from 'node:fs';
import { loadPyodide } from 'pyodide';

// The same judge.py as the browser, on the same Pyodide version.
export async function loadJudge() {
  const runtime = await loadPyodide();
  runtime.runPython(readFileSync(new URL('../public/python/judge.py', import.meta.url), 'utf8'));
  const judge = runtime.globals.get('judge');
  return request => JSON.parse(judge(JSON.stringify({ kind: 'function', compare: 'exact', ...request })));
}

export const requestFor = (problem, source = problem.solution.code) => ({
  source, kind: problem.kind, functionName: problem.functionName, compare: problem.compare, checker: problem.checker, inPlace: problem.inPlace,
  cases: problem.tests.map(({ args, expected }) => ({ args, expected })),
});
