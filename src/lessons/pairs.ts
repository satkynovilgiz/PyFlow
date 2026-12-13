import { only, row } from './helpers';
import type { Lesson, Step } from './types';

const code = `names = ["ana", "ben", "cy"]
ages = [31, 25, 42]

for i, n in enumerate(names):
    print(i, n)

for n, a in zip(names, ages):
    print(n, a)`;

const names = ['ana', 'ben', 'cy'];
const ages = [31, 25, 42];
const quoted = names.map((n) => `"${n}"`);

const numbered = names.map((n, i) => `${i} ${n}`);
const matched = names.map((n, i) => `${n} ${ages[i]}`);

const enumerateView = (active: number | null): Pick<Step, 'heading' | 'rows' | 'columns'> => ({
  heading: [{ text: 'enumerate', color: '#6cb6ff' }, { text: '(names)' }],
  rows: [row('index', 'index', [0, 1, 2], only(active)), row('names', 'names', quoted, only(active))],
  columns: { rows: 2, active },
});

const zipView = (active: number | null): Pick<Step, 'heading' | 'rows' | 'columns'> => ({
  heading: [{ text: 'zip', color: '#6cb6ff' }, { text: '(names, ages)' }],
  rows: [row('names', 'zip-names', quoted, only(active)), row('ages', 'ages', ages, only(active))],
  columns: { rows: 2, active },
});

const steps: Step[] = [
  { line: 1, rows: [row('names', 'names', quoted)], columns: { rows: 1, active: null }, caption: 'names is a list of three strings' },
  { line: 2, rows: [row('names', 'names', quoted), row('ages', 'ages', ages)], columns: { rows: 2, active: null }, caption: 'ages has one number for each name' },
  { line: 4, ...enumerateView(null), caption: 'enumerate pairs each name with its index, starting at 0' },
  ...names.flatMap((n, i): Step[] => [
    { line: 4, ...enumerateView(i), printed: numbered.slice(0, i), caption: `i = ${i}, n = "${n}"` },
    { line: 5, ...enumerateView(i), printed: numbered.slice(0, i + 1), caption: `print shows ${i} and ${n}` },
  ]),
  { line: 7, ...zipView(null), printed: numbered, caption: 'zip puts two lists side by side' },
  ...names.flatMap((n, i): Step[] => [
    { line: 7, ...zipView(i), printed: [...numbered, ...matched.slice(0, i)], caption: `n = "${n}", a = ${ages[i]}` },
    { line: 8, ...zipView(i), printed: [...numbered, ...matched.slice(0, i + 1)], caption: `print shows ${n} and ${ages[i]}` },
  ]),
];

export const pairs: Lesson = {
  id: 'enumerate-and-zip',
  number: 3,
  title: 'enumerate and zip',
  summary: 'Loop with a counter, or walk through two lists together.',
  file: 'pairs.py',
  concept: 'enumerate and zip',
  code,
  steps,
  explanation:
    'Use enumerate when you need the position of each item, and zip when you need items from two lists at once. Both hand you a pair on every turn, which the loop unpacks into two names. zip stops at the end of the shorter list, and enumerate(names, start=1) counts from 1.',
  exercises: [
    {
      id: 'numbered-lines',
      title: 'Number the lines',
      prompt: 'Write numbered(lines) so it returns a list of strings such as "1. milk". Start counting at 1.',
      starter: 'def numbered(lines):\n    # ["milk", "eggs"] -> ["1. milk", "2. eggs"]\n    pass\n',
      tests: [
        { call: 'numbered(["milk", "eggs"])', expected: '["1. milk", "2. eggs"]' },
        { call: 'numbered(["one"])', expected: '["1. one"]' },
        { call: 'numbered([])', expected: '[]' },
      ],
      hint: 'enumerate(lines, start=1) gives you the number and the line.',
      solution: 'def numbered(lines):\n    return [f"{i}. {line}" for i, line in enumerate(lines, start=1)]\n',
    },
    {
      id: 'total-price',
      title: 'Add up the basket',
      prompt: 'Write total(prices, counts) so it multiplies each price by its count and returns the sum.',
      starter: 'def total(prices, counts):\n    # total([2, 5], [3, 1]) -> 11\n    pass\n',
      tests: [
        { call: 'total([2, 5], [3, 1])', expected: '11' },
        { call: 'total([10], [0])', expected: '0' },
        { call: 'total([], [])', expected: '0' },
      ],
      hint: 'Loop over zip(prices, counts) and add price * count each time.',
      solution: 'def total(prices, counts):\n    return sum(price * count for price, count in zip(prices, counts))\n',
    },
    {
      id: 'find-positions',
      title: 'Find every position',
      prompt: 'Write positions(items, target) so it returns a list of every index where target appears.',
      starter: 'def positions(items, target):\n    pass\n',
      tests: [
        { call: 'positions([5, 3, 5, 5], 5)', expected: '[0, 2, 3]' },
        { call: 'positions("banana", "a")', expected: '[1, 3, 5]' },
        { call: 'positions([1, 2], 9)', expected: '[]' },
      ],
      hint: 'Go through enumerate(items) and keep i when the item equals target.',
      solution: 'def positions(items, target):\n    return [i for i, item in enumerate(items) if item == target]\n',
    },
  ],
};
