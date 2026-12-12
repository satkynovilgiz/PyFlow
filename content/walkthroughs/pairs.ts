import { printed, type Frame, type SceneItem, type Walkthrough } from './types.ts';

const code = `names = ["ana", "ben", "cy"]
ages = [31, 25, 42]

for i, n in enumerate(names):
    print(i, n)

for n, a in zip(names, ages):
    print(n, a)`;

const names = ['ana', 'ben', 'cy'];
const ages = [31, 25, 42];
const counted = names.map((name, i) => `${i} ${name}`);
const zipped = names.map((name, i) => `${name} ${ages[i]}`);

const enumerated = (active: number | null): SceneItem => ({
  kind: 'pairs', active, done: active ?? 0, rows: [{ label: 'i', small: true, values: ['0', '1', '2'] }, { label: 'n', values: names }],
});
const columns = (active: number | null): SceneItem => ({
  kind: 'pairs', active, done: active ?? 0, rows: [{ label: 'names', values: names }, { label: 'ages', values: ages.map(String) }],
});

export const pairs: Walkthrough = {
  id: 'pairs', lesson: 'loops', file: 'pairs.py',
  title: { en: 'enumerate and zip', ru: 'enumerate и zip' },
  topic: { en: 'enumerate and zip', ru: 'enumerate и zip' },
  summary: { en: 'Loop over items with their index, or over two lists at once.', ru: 'Перебираем элементы вместе с индексом или сразу два списка.' },
  code, output: [...counted, ...zipped].join('\n'),
  frames: [
    { line: [1, 2], scene: [{ kind: 'title', code: 'names, ages' }, columns(null)], caption: { en: 'two lists of the same length', ru: 'два списка одинаковой длины' } },
    { line: 4, scene: [{ kind: 'title', code: 'enumerate(names)' }, enumerated(null)],
      caption: { en: 'enumerate gives every name its index', ru: 'enumerate даёт каждому имени индекс' } },
    ...names.map((name, i): Frame => ({
      line: 5, scene: [{ kind: 'title', code: 'enumerate(names)' }, enumerated(i), printed(counted.slice(0, i + 1))],
      caption: { en: `i = ${i}, n = "${name}"`, ru: `на этом шаге i = ${i}, n = "${name}"` },
    })),
    { line: 7, scene: [{ kind: 'title', code: 'zip(names, ages)' }, columns(null), printed(counted, false)],
      caption: { en: 'zip pairs up items that share a position', ru: 'zip соединяет элементы с одинаковой позицией' } },
    ...names.map((name, i): Frame => ({
      line: 8, scene: [{ kind: 'title', code: 'zip(names, ages)' }, columns(i), printed([...counted, ...zipped.slice(0, i + 1)])],
      caption: { en: `n = "${name}", a = ${ages[i]}`, ru: `на этом шаге n = "${name}", a = ${ages[i]}` },
    })),
  ],
};
