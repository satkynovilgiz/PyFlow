import type { Expression, Lesson, Row, Step } from './types';

const code = `words = ["pear", "fig", "banana", "kiwi"]
print(sorted(words))
print(sorted(words, key=len))

by_second = sorted(words, key=lambda w: w[1])
print(by_second)`;

const words = ['pear', 'fig', 'banana', 'kiwi'];
const asList = (order: number[]) => `[${order.map((i) => `'${words[i]}'`).join(', ')}]`;

type Sort = { id: string; line: number; keys: string[]; order: number[]; before: string[] };

const alphabet: Sort = { id: 'az', line: 2, keys: words, order: [2, 1, 3, 0], before: [] };
const length: Sort = { id: 'len', line: 3, keys: ['4', '3', '6', '4'], order: [1, 0, 3, 2], before: [asList(alphabet.order)] };
const second: Sort = { id: 'second', line: 5, keys: ["'e'", "'i'", "'a'", "'i'"], order: [2, 0, 1, 3], before: [asList(alphabet.order), asList(length.order)] };

const wordsRow = (sort: Sort | null, taken: number[] = [], active: number | null = null, keys = words.length): Row => ({
  name: 'words',
  boxes: words.map((word, i) => ({
    id: `word-${i}`,
    value: word,
    sublabel: sort && sort.keys !== words ? (i < keys ? sort.keys[i] : ' ') : undefined,
    state: i === active ? 'active' : taken.includes(i) ? 'dim' : 'default',
  })),
});

const sortedRow = (sort: Sort, count: number): Row => ({
  name: 'sorted',
  boxes: sort.order.slice(0, count).map((i) => ({ id: `${sort.id}-${i}`, value: words[i] ?? '', state: 'kept', from: `word-${i}` })),
});

const keySteps = (sort: Sort, expression: (word: string, key: string) => string): Step[] =>
  words.map((word, i) => ({
    line: sort.line,
    rows: [wordsRow(sort, [], i, i + 1), sortedRow(sort, 0)],
    expressions: [{ text: expression(word, sort.keys[i] ?? ''), state: 'kept' }],
    printed: sort.before,
    caption: i === 0 ? 'First, Python works out a key for every word' : `The key for ${word} is ${sort.keys[i]}`,
  }));

const takeSteps = (sort: Sort, captions: string[], expressions?: Expression[]): Step[] =>
  sort.order.map((_, k) => ({
    line: sort.line,
    rows: [wordsRow(sort, sort.order.slice(0, k + 1)), sortedRow(sort, k + 1)],
    expressions,
    printed: k === sort.order.length - 1 && sort !== second ? [...sort.before, asList(sort.order)] : sort.before,
    caption: captions[k] ?? '',
  }));

const result = { name: 'by_second', value: asList(second.order) };

const steps: Step[] = [
  { line: 1, rows: [wordsRow(null)], caption: 'words is a list in no special order' },
  ...takeSteps(alphabet, ['With no key, strings sort from A to Z: banana is first', 'then fig', 'then kiwi', 'pear is last. sorted returns a new list.']),
  ...keySteps(length, (word, key) => `len("${word}") = ${key}`),
  ...takeSteps(length, ['Now sort by the keys. 3 is the smallest: fig', 'pear and kiwi both have 4. pear came first in words, so it stays first.', 'then kiwi', 'banana has the largest key, 6']),
  { line: 5, rows: [wordsRow(second, [], null, 0), sortedRow(second, 0)], expressions: [{ text: 'lambda w: w[1]', state: 'active' }], printed: second.before, caption: 'lambda is a small function with no name: it takes w and gives back w[1]' },
  ...keySteps(second, (word, key) => `"${word}"[1] = ${key}`).map((step, i) => (i === 0 ? { ...step, caption: "The second letter of pear is 'e'" } : step)),
  ...takeSteps(second, ["'a' comes first: banana", "then 'e': pear", "fig and kiwi share 'i', so they keep their order", 'then kiwi']),
  { line: 6, rows: [wordsRow(second, second.order), sortedRow(second, 4)], vars: [{ ...result, highlight: true }], printed: [...second.before, result.value], caption: 'words itself has not changed' },
];

export const sorting: Lesson = {
  id: 'sorted-with-key',
  number: 7,
  title: 'sorted() with key and lambda',
  summary: 'Sort by length, by a letter or by any rule you can write.',
  file: 'sorting.py',
  concept: 'sorted(items, key=...)',
  code,
  steps,
  explanation:
    'sorted calls the key function once for each item and compares the results instead of the items. Items with equal keys stay in their original order. Add reverse=True to sort from largest to smallest.',
  exercises: [
    {
      id: 'sort-by-age',
      title: 'Youngest first',
      prompt: 'people is a list of (name, age) pairs. Write by_age(people) so it returns the pairs sorted from youngest to oldest.',
      starter: 'def by_age(people):\n    pass\n',
      tests: [
        { call: 'by_age([("ana", 31), ("ben", 25), ("cy", 42)])', expected: '[("ben", 25), ("ana", 31), ("cy", 42)]' },
        { call: 'by_age([("zed", 20), ("amy", 20)])', expected: '[("zed", 20), ("amy", 20)]' },
        { call: 'by_age([])', expected: '[]' },
      ],
      hint: 'In a pair p, the age is p[1].',
      solution: 'def by_age(people):\n    return sorted(people, key=lambda p: p[1])\n',
    },
    {
      id: 'top-three',
      title: 'Top three',
      prompt: 'Write top_three(scores) so it returns the three highest scores, highest first. If there are fewer than three, return them all.',
      starter: 'def top_three(scores):\n    pass\n',
      tests: [
        { call: 'top_three([50, 90, 70, 80])', expected: '[90, 80, 70]' },
        { call: 'top_three([1, 2])', expected: '[2, 1]' },
        { call: 'top_three([5, 5, 5, 1])', expected: '[5, 5, 5]' },
      ],
      hint: 'Sort with reverse=True, then slice.',
      solution: 'def top_three(scores):\n    return sorted(scores, reverse=True)[:3]\n',
    },
    {
      id: 'ignore-case',
      title: 'Ignore capitals',
      prompt: 'Python puts every capital letter before the small ones. Write sort_names(names) so it sorts from A to Z without caring about capitals.',
      starter: 'def sort_names(names):\n    pass\n',
      tests: [
        { call: 'sort_names(["bob", "Cara", "al"])', expected: '["al", "bob", "Cara"]' },
        { call: 'sort_names(["b", "A"])', expected: '["A", "b"]' },
        { call: 'sort_names([])', expected: '[]' },
      ],
      hint: 'The key can be a method: str.lower, or lambda name: name.lower().',
      solution: 'def sort_names(names):\n    return sorted(names, key=str.lower)\n',
    },
  ],
};
