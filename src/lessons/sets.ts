import type { BoxState, HeadingPart, Lesson, Row, Step } from './types';

const code = `a = {1, 2, 3, 3}
b = {3, 4, 5}
print(a)
print(a | b)
print(a & b)
print(a - b)
print(4 in b)`;

const first = [1, 2, 3];
const second = [3, 4, 5];

const setRow = (name: 'a' | 'b', state: (n: number) => BoxState = () => 'default'): Row => ({
  name,
  boxes: (name === 'a' ? first : second).map((n) => ({ id: `${name}-${n}`, value: String(n), state: state(n) })),
});

const asSet = (values: number[]) => `{${values.join(', ')}}`;
const operator = (symbol: string): HeadingPart[] => [{ text: 'a ' }, { text: symbol, color: '#f0a040' }, { text: ' b' }];

type Operation = { id: string; line: number; symbol: string; result: number[]; before: string[]; ask: string; done: string };

const operationSteps = ({ id, line, symbol, result, before, ask, done }: Operation): Step[] => {
  const keep = (n: number): BoxState => (result.includes(n) ? 'kept' : 'dim');
  const inB = (n: number): BoxState => (symbol === '-' ? 'dim' : keep(n));
  const answer: Row = {
    name: 'result',
    boxes: result.map((n) => ({ id: `${id}-${n}`, value: String(n), state: 'kept', from: first.includes(n) ? `a-${n}` : `b-${n}` })),
  };
  return [
    { line, heading: operator(symbol), rows: [setRow('a'), setRow('b'), { name: 'result', boxes: [] }], printed: before, caption: ask },
    { line, heading: operator(symbol), rows: [setRow('a', keep), setRow('b', inB), answer], printed: [...before, asSet(result)], caption: done },
  ];
};

const printed = ['{1, 2, 3}', '{1, 2, 3, 4, 5}', '{3}', '{1, 2}'];
const look = (target: number) => (n: number): BoxState => (n === target ? 'kept' : 'dim');

const steps: Step[] = [
  { line: 1, rows: [{ name: 'values', boxes: [1, 2, 3, 3].map((n, i) => ({ id: `value-${i}`, value: String(n), state: i === 3 ? 'active' : 'default' })) }], caption: 'The braces hold four values, and 3 is there twice' },
  { line: 1, rows: [{ name: 'a', boxes: first.map((n) => ({ id: `a-${n}`, value: String(n), state: 'kept' })) }], caption: 'A set keeps each value once, so the second 3 disappears' },
  { line: 2, rows: [setRow('a'), setRow('b'), { name: 'result', boxes: [] }], caption: 'b is another set. Both contain 3.' },
  { line: 3, rows: [setRow('a'), setRow('b'), { name: 'result', boxes: [] }], printed: printed.slice(0, 1), caption: 'print shows the three values of a' },
  ...operationSteps({ id: 'union', line: 4, symbol: '|', result: [1, 2, 3, 4, 5], before: printed.slice(0, 1), ask: '| asks: what is in a, in b, or in both?', done: 'The union has everything, and 3 still appears once' }),
  ...operationSteps({ id: 'shared', line: 5, symbol: '&', result: [3], before: printed.slice(0, 2), ask: '& asks: what is in both sets?', done: 'Only 3 is in both' }),
  ...operationSteps({ id: 'difference', line: 6, symbol: '-', result: [1, 2], before: printed.slice(0, 3), ask: '- asks: what is in a but not in b?', done: '3 is also in b, so 1 and 2 are left' }),
  { line: 7, heading: [{ text: '4 ' }, { text: 'in', color: '#ff8c6b' }, { text: ' b' }], rows: [setRow('a', () => 'dim'), setRow('b', look(4)), { name: 'result', boxes: [] }], printed: [...printed, 'True'], caption: '4 is in b. This check stays fast even for a huge set.' },
];

export const sets: Lesson = {
  id: 'sets',
  number: 11,
  title: 'Sets',
  summary: 'Remove repeats and compare two groups of values.',
  file: 'sets.py',
  concept: 'a | b, a & b, a - b',
  code,
  steps,
  explanation:
    'A set holds each value once and has no positions, so a[0] does not work. Use it to drop repeats, to check quickly whether a value is there, or to compare groups. Do not rely on the order when you print a set; use sorted if the order matters. An empty set is set(), because {} is an empty dictionary.',
  exercises: [
    {
      id: 'count-unique',
      title: 'How many different?',
      prompt: 'Write unique_count(items) so it returns how many different values the list has.',
      starter: 'def unique_count(items):\n    pass\n',
      tests: [
        { call: 'unique_count([1, 1, 2, 3, 3])', expected: '3' },
        { call: 'unique_count("banana")', expected: '3' },
        { call: 'unique_count([])', expected: '0' },
      ],
      hint: 'set(items) drops the repeats.',
      solution: 'def unique_count(items):\n    return len(set(items))\n',
    },
    {
      id: 'shared-friends',
      title: 'Friends in common',
      prompt: 'Write shared(a, b) so it returns a sorted list of the names that are in both lists.',
      starter: 'def shared(a, b):\n    pass\n',
      tests: [
        { call: 'shared(["cy", "ana", "ben"], ["ben", "cy", "dee"])', expected: '["ben", "cy"]' },
        { call: 'shared(["ana"], ["ben"])', expected: '[]' },
        { call: 'shared(["ana", "ana"], ["ana"])', expected: '["ana"]' },
      ],
      hint: 'Turn both lists into sets, use &, then sort.',
      solution: 'def shared(a, b):\n    return sorted(set(a) & set(b))\n',
    },
    {
      id: 'missing-numbers',
      title: 'What is missing?',
      prompt: 'Write missing(nums, n) so it returns a sorted list of the numbers from 1 to n that are not in nums.',
      starter: 'def missing(nums, n):\n    pass\n',
      tests: [
        { call: 'missing([1, 2, 4], 5)', expected: '[3, 5]' },
        { call: 'missing([], 3)', expected: '[1, 2, 3]' },
        { call: 'missing([2, 1], 2)', expected: '[]' },
      ],
      hint: 'set(range(1, n + 1)) has every number that should be there.',
      solution: 'def missing(nums, n):\n    return sorted(set(range(1, n + 1)) - set(nums))\n',
    },
  ],
};
