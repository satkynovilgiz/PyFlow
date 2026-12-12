import type { Cell, Frame, SceneItem, Walkthrough } from './types.ts';

const code = `nums = [3, 8, 1, 6, 4]

out = []
for x in nums:
    if x % 2 == 0:
        out.append(x * x)

out = [x * x for x in nums
       if x % 2 == 0]
print(out)`;

const source = [3, 8, 1, 6, 4];

const nums = (active: number | null, done = 0): SceneItem => ({
  kind: 'row', label: 'nums',
  cells: source.map((n, i) => ({ value: String(n), state: i === active ? 'active' : i < done ? 'dim' : 'idle' })),
});

const out = (values: string[]): SceneItem => ({
  kind: 'row', label: 'out',
  cells: [0, 1, 2].map((i): Cell => values[i] ? { id: 'out-' + values[i], value: values[i], state: 'keep' } : { value: '' }),
});

const list = (values: string[]) => `[${values.join(', ')}]`;

const keep = (i: number, values: string[]): Frame => {
  const n = source[i];
  return {
    line: 6,
    scene: [nums(i, i), { kind: 'box', code: `if ${n} % 2 == 0`, tone: 'pass' },
      { kind: 'box', code: `${n} * ${n}`, tone: 'pass', result: 'out-' + n * n }, out(values),
      { kind: 'assign', name: 'out', value: list(values) }],
    caption: { en: `${n} is even: keep ${n} * ${n} = ${n * n}`, ru: `${n} чётное: оставляем ${n} * ${n} = ${n * n}` },
  };
};

const skip = (i: number, values: string[]): Frame => {
  const n = source[i];
  return {
    line: 5,
    scene: [nums(i, i), { kind: 'box', code: `if ${n} % 2 == 0`, tone: 'fail' },
      { kind: 'box', code: 'x * x', tone: 'fail' }, out(values),
      { kind: 'assign', name: 'out', value: list(values) }],
    caption: { en: `${n} is odd: skip`, ru: `${n} нечётное: пропускаем` },
  };
};

export const comprehension: Walkthrough = {
  id: 'comprehension', lesson: 'comprehensions', file: 'comprehension.py',
  title: { en: 'List comprehensions', ru: 'Генераторы списков' },
  topic: { en: 'list comprehension', ru: 'генератор списка' },
  summary: { en: 'Filter and square a list, first with a loop and then in one line.', ru: 'Отбираем и возводим в квадрат числа: сначала циклом, потом одной строкой.' },
  code, output: '[64, 36, 16]',
  frames: [
    { line: 1, scene: [nums(null)], caption: { en: 'nums holds 5 numbers', ru: 'в nums пять чисел' } },
    { line: 3, scene: [nums(null), { kind: 'box', code: 'if x % 2 == 0', tone: 'neutral' }, { kind: 'box', code: 'x * x', tone: 'neutral' },
      out([]), { kind: 'assign', name: 'out', value: '[]' }], caption: { en: 'start with an empty list', ru: 'начинаем с пустого списка' } },
    skip(0, []),
    keep(1, ['64']),
    skip(2, ['64']),
    keep(3, ['64', '36']),
    keep(4, ['64', '36', '16']),
    {
      line: [8, 9], ms: 2600,
      scene: [nums(null), { kind: 'box', code: 'if x % 2 == 0', tone: 'pass' }, { kind: 'box', code: 'x * x', tone: 'pass' },
        out(['64', '36', '16']), { kind: 'assign', name: 'out', value: '[64, 36, 16]', fresh: true }],
      caption: {
        en: 'same result in one line: [expression for item in list if condition]',
        ru: 'тот же результат одной строкой: [выражение for элемент in список if условие]',
      },
    },
  ],
};
