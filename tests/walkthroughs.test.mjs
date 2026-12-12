import assert from 'node:assert/strict';
import test from 'node:test';
import { first } from '../content/course.ts';
import { rest } from '../content/lessons.ts';
import { walkthroughs } from '../content/walkthroughs.ts';
import { runPython } from './python.mjs';

const lessonIds = new Set([first, ...rest].map(lesson => lesson.id));
const bilingual = (text, where) => {
  assert(text.en.trim(), where + ' needs English text');
  assert(text.ru.trim(), where + ' needs Russian text');
};

test('walkthrough ids are unique', () => {
  assert.equal(new Set(walkthroughs.map(item => item.id)).size, walkthroughs.length);
});

for (const item of walkthroughs) {
  test(`${item.file} points at real lines and has captions in both languages`, () => {
    assert(lessonIds.has(item.lesson), 'unknown lesson ' + item.lesson);
    for (const key of ['title', 'topic', 'summary']) bilingual(item[key], key);
    assert.match(item.summary.ru, /[а-яё]/i);
    const count = item.code.split('\n').length;
    item.frames.forEach((frame, index) => {
      bilingual(frame.caption, 'frame ' + (index + 1));
      assert.match(frame.caption.ru, /[а-яё]/i, `frame ${index + 1} caption is not Russian`);
      for (const line of [frame.line].flat()) assert(line >= 1 && line <= count, `frame ${index + 1} points at line ${line}`);
      const ids = frame.scene.flatMap(part => part.kind === 'row' ? part.cells.flatMap(cell => cell.id ?? []) : []);
      assert.equal(new Set(ids).size, ids.length, `frame ${index + 1} repeats a cell id`);
      const keys = frame.scene.filter(part => part.kind === 'assign').map(part => part.name);
      assert.equal(new Set(keys).size, keys.length, `frame ${index + 1} repeats a name`);
    });
  });

  test(`${item.file} prints its output and ends with the real values`, () => {
    const run = runPython(item.code);
    assert.equal(run.status, 0, run.stderr);
    assert.equal(run.stdout.trimEnd(), item.output);
    const last = item.frames.at(-1).scene;
    const lines = last.find(part => part.kind === 'print');
    if (lines) assert.equal(lines.items.map(line => line.text).join('\n'), item.output);
    const values = last.filter(part => part.kind === 'assign');
    assert(lines || values.length, 'the last frame should show a result');
    const checks = values.map(part => `assert ${part.name} == ${part.value}, ${JSON.stringify(part.name)} + " is " + repr(${part.name})`);
    const real = runPython([item.code, ...checks].join('\n'));
    assert.equal(real.status, 0, real.stderr);
  });
}
