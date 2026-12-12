import { printed, row, type Frame, type Walkthrough } from './types.ts';

const code = `n = 0
while True:
    n += 1
    if n == 2:
        continue
    if n == 5:
        break
    print(n)

print("stopped at", n)`;

const numbers = [1, 2, 3, 4, 5];
const name = (n: number, fresh = false) => ({ kind: 'assign' as const, name: 'n', value: String(n), fresh });

const pass = (n: number, lines: string[]): Frame => ({
  line: 8,
  scene: [row('n', numbers, n - 1, n - 1), name(n), { kind: 'box', code: `${n} == 2`, tone: 'fail' }, { kind: 'box', code: `${n} == 5`, tone: 'fail' }, printed(lines)],
  caption: { en: `neither test is true: print ${n}`, ru: `оба условия ложны: выводим ${n}` },
});

export const whileLoop: Walkthrough = {
  id: 'while-loop', lesson: 'loops', file: 'while_loop.py',
  title: { en: 'while, break and continue', ru: 'while, break и continue' },
  topic: { en: 'while, break, continue', ru: 'while, break, continue' },
  summary: { en: 'Repeat until you decide to stop, and skip a turn on the way.', ru: 'Повторяем, пока не решим остановиться, и пропускаем один шаг.' },
  code, output: '1\n3\n4\nstopped at 5',
  frames: [
    { line: 1, scene: [row('n', numbers), name(0)], caption: { en: 'n starts at 0', ru: 'n начинается с 0' } },
    { line: 2, scene: [row('n', numbers), name(0), { kind: 'box', code: 'while True', tone: 'pass' }],
      caption: { en: 'True never becomes false, so only break can end this loop', ru: 'True не станет ложью, поэтому цикл завершит только break' } },
    pass(1, ['1']),
    { line: [4, 5], scene: [row('n', numbers, 1, 1), name(2), { kind: 'box', code: '2 == 2', tone: 'pass' }, { kind: 'box', code: 'continue', tone: 'neutral' }, printed(['1'], false)],
      caption: { en: 'continue jumps back to while and skips print', ru: 'continue возвращает к while, print пропускается' } },
    pass(3, ['1', '3']),
    pass(4, ['1', '3', '4']),
    { line: [6, 7], scene: [row('n', numbers, 4, 4), name(5), { kind: 'box', code: '5 == 2', tone: 'fail' }, { kind: 'box', code: '5 == 5 → break', tone: 'pass' }, printed(['1', '3', '4'], false)],
      caption: { en: 'break leaves the loop at once', ru: 'break сразу завершает цикл' } },
    { line: 10, ms: 2400, scene: [row('n', numbers, null, 5), name(5, true), printed(['1', '3', '4', 'stopped at 5'])],
      caption: { en: 'n keeps its last value after the loop', ru: 'после цикла n хранит последнее значение' } },
  ],
};
