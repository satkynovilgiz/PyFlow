import { printed, type CellState, type Frame, type SceneItem, type Walkthrough } from './types.ts';

const code = `words = ["pear", "fig", "banana"]

print(sorted(words))

by_len = sorted(words, key=lambda w: len(w))
print(by_len)

longest = sorted(words, key=len, reverse=True)
print(longest[0])`;

const words = ['pear', 'fig', 'banana'];
const lines = ["['banana', 'fig', 'pear']", "['fig', 'pear', 'banana']", 'banana'];

const cells = (order: string[], keys = 0, active?: string, state: CellState = 'idle'): SceneItem => ({
  kind: 'row', label: 'words',
  cells: order.map(word => ({
    id: 'word-' + word, value: word, state: word === active ? 'active' : state,
    bottom: words.indexOf(word) < keys ? `key ${word.length}` : ' ',
  })),
});
const measure = (i: number): Frame => ({
  line: 5, ms: 1300, scene: [cells(words, i + 1, words[i]), { kind: 'box', code: `len("${words[i]}") → ${words[i].length}`, tone: 'neutral' }, printed(lines.slice(0, 1), false)],
  caption: { en: `the lambda turns "${words[i]}" into the key ${words[i].length}`, ru: `лямбда превращает "${words[i]}" в ключ ${words[i].length}` },
});

export const sorting: Walkthrough = {
  id: 'sorting', lesson: 'functions', file: 'sorting.py',
  title: { en: 'sorted with a key', ru: 'sorted с ключом' },
  topic: { en: 'sorted(items, key=lambda)', ru: 'sorted(items, key=lambda)' },
  summary: { en: 'Choose what Python compares when it sorts a list.', ru: 'Выбираем, по чему Python сравнивает элементы при сортировке.' },
  code, output: lines.join('\n'),
  frames: [
    { line: 1, scene: [cells(words)], caption: { en: 'three words in their original order', ru: 'три слова в исходном порядке' } },
    { line: 3, scene: [cells(['banana', 'fig', 'pear'], 0, undefined, 'keep'), { kind: 'box', code: '"banana" < "fig" < "pear"', tone: 'neutral' }, printed(lines.slice(0, 1))],
      caption: { en: 'without a key, strings sort alphabetically', ru: 'без ключа строки сортируются по алфавиту' } },
    measure(0), measure(1), measure(2),
    { line: 5, scene: [cells(['fig', 'pear', 'banana'], 3, undefined, 'keep'), { kind: 'box', code: '3 < 4 < 6', tone: 'pass' }, printed(lines.slice(0, 1), false)],
      caption: { en: 'Python compares the keys and returns the words', ru: 'Python сравнивает ключи, а возвращает слова' } },
    { line: 6, scene: [cells(['fig', 'pear', 'banana'], 3), { kind: 'box', code: '3 < 4 < 6', tone: 'neutral' }, printed(lines.slice(0, 2))],
      caption: { en: 'words itself keeps its order', ru: 'порядок в самом words не меняется' } },
    { line: 8, scene: [cells(['banana', 'pear', 'fig'], 3, undefined, 'keep'), { kind: 'box', code: '6 > 4 > 3', tone: 'pass' }, printed(lines.slice(0, 2), false)],
      caption: { en: 'key=len works too; reverse=True puts the largest key first', ru: 'подойдёт и key=len; reverse=True ставит больший ключ первым' } },
    { line: 9, ms: 2400, scene: [cells(['banana', 'pear', 'fig'], 3, 'banana'), { kind: 'box', code: 'longest[0]', tone: 'pass' }, printed(lines)],
      caption: { en: 'index 0 is now the longest word', ru: 'теперь под индексом 0 самое длинное слово' } },
  ],
};
