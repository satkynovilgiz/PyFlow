import { printed, type Cell, type SceneItem, type Walkthrough } from './types.ts';

const code = `a = 1
b = 2
a, b = b, a

first, *rest = [10, 20, 30, 40]

print(a, b)
print(first, rest)`;

const box = (label: string, value: string, state: Cell['state'] = 'idle'): SceneItem => ({
  kind: 'row', label, cells: value ? [{ id: 'value-' + value, value, state }] : [{ value: '' }],
});
const numbers = [10, 20, 30, 40];
const source = (): SceneItem => ({ kind: 'row', label: 'list', cells: numbers.map(n => ({ id: 'n-' + n, value: String(n) })) });

export const unpacking: Walkthrough = {
  id: 'unpacking', lesson: 'collections', file: 'unpacking.py',
  title: { en: 'Unpacking and swapping', ru: 'Распаковка и обмен значений' },
  topic: { en: 'a, b = b, a', ru: 'a, b = b, a' },
  summary: { en: 'Swap two names in one line and split a list into parts.', ru: 'Меняем местами два значения и делим список на части.' },
  code, output: '2 1\n10 [20, 30, 40]',
  frames: [
    { line: 1, scene: [box('a', '1'), box('b', '')], caption: { en: 'a refers to 1', ru: 'a указывает на 1' } },
    { line: 2, scene: [box('a', '1'), box('b', '2')], caption: { en: 'b refers to 2', ru: 'b указывает на 2' } },
    { line: 3, scene: [box('a', '1', 'active'), box('b', '2', 'active'), { kind: 'box', code: 'b, a → (2, 1)', tone: 'neutral' }],
      caption: { en: 'the right side is read first: (2, 1)', ru: 'сначала читается правая часть: (2, 1)' } },
    { line: 3, scene: [box('a', '2', 'keep'), box('b', '1', 'keep'), { kind: 'box', code: 'a, b = (2, 1)', tone: 'pass' }],
      caption: { en: 'then both names change at once, with no extra variable', ru: 'затем меняются оба имени сразу, без лишней переменной' } },
    { line: 5, scene: [{ kind: 'title', code: 'first, *rest' }, source()],
      caption: { en: 'four items, two names', ru: 'четыре элемента и два имени' } },
    { line: 5, scene: [{ kind: 'title', code: 'first, *rest' },
      { kind: 'row', label: 'first', cells: [{ id: 'n-10', value: '10', state: 'active' }] },
      { kind: 'row', label: 'rest', cells: numbers.slice(1).map(n => ({ id: 'n-' + n, value: String(n), state: 'keep' })) }],
      caption: { en: 'first takes one item, *rest collects the others', ru: 'first берёт один элемент, *rest собирает остальные' } },
    { line: [7, 8], ms: 2400, scene: [{ kind: 'assign', name: 'a', value: '2' }, { kind: 'assign', name: 'b', value: '1' }, { kind: 'assign', name: 'first', value: '10' },
      { kind: 'assign', name: 'rest', value: '[20, 30, 40]' }, printed(['2 1', '10 [20, 30, 40]'])],
      caption: { en: 'rest is always a list', ru: 'rest всегда становится списком' } },
  ],
};
