import assert from 'node:assert/strict';
import { runPython } from './python.mjs';
import test from 'node:test';
import { logLines, nextLogMatch, rest } from '../content/lessons.ts';

test('Python reads exactly the five lines the diagram traces', () => {
  const first = nextLogMatch(logLines, 0);
  const second = nextLogMatch(logLines, first.end);
  assert.deepEqual([first.end, second.end, logLines.length - second.end], [3, 5, 1]);
  const lesson = rest.find(item => item.id === 'iterators');
  const tracked = lesson.example.replace('sample = iter(', 'sample = tracked(');
  const source = `import sys
def tracked(lines):
    for line in lines:
        print(line, file=sys.stderr)
        yield line
` + tracked;
  const run = runPython(source);
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout.trimEnd(), [first.value, second.value].join('\n'));
  assert.equal(run.stdout.trimEnd(), lesson.output);
  assert.deepEqual(run.stderr.trimEnd().split('\n'), logLines.slice(0, second.end));
});
