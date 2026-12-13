import type { Box, Lesson, Row, Step } from './types';

const code = `a, b = 1, 2
a, b = b, a
print(a, b)

first, *rest = [10, 20, 30, 40]
print(first, rest)`;

const values = (id: string, items: number[], from?: string[]): Box[] =>
  items.map((n, i) => ({ id: `${id}-${i}`, value: String(n), from: from?.[i] }));

const namedRow = (boxes: Box[], labels: string[]): Row => ({
  name: 'names',
  boxes: boxes.map((box, i) => ({ ...box, label: labels[i], state: 'kept' })),
});

const right = (boxes: Box[], state: Box['state'] = 'active'): Row => ({ name: 'right side', boxes: boxes.map((box) => ({ ...box, state })) });

const pair = values('pair', [1, 2]);
const names = (boxes: Box[]) => namedRow(boxes, ['a', 'b']);
const before = names(values('old', [1, 2], ['pair-0', 'pair-1']));
// The new pair is read from the old names: b first, then a.
const swapped = values('swapped', [2, 1], ['old-1', 'old-0']);
const after = names(values('new', [2, 1], ['swapped-0', 'swapped-1']));

const list = values('list', [10, 20, 30, 40]);
const split = (count: number) =>
  namedRow(values('split', [10, 20, 30, 40], list.map((box) => box.id)).slice(0, count), ['first', 'rest', 'rest', 'rest']);

const steps: Step[] = [
  { line: 1, rows: [right(pair)], caption: 'Python reads the right side first: the values 1 and 2' },
  { line: 1, rows: [right(pair, 'dim'), before], vars: [{ name: 'a', value: '1', highlight: true }, { name: 'b', value: '2', highlight: true }], caption: 'Then each name takes the value in the same position' },
  { line: 2, rows: [right(swapped), before], vars: [{ name: 'a', value: '1' }, { name: 'b', value: '2' }], caption: 'Right side first again: b is 2 and a is 1, so the pair is 2, 1' },
  { line: 2, rows: [right(swapped, 'dim'), after], vars: [{ name: 'a', value: '2', highlight: true }, { name: 'b', value: '1', highlight: true }], caption: 'a takes 2 and b takes 1. They swapped with no extra variable.' },
  { line: 3, rows: [right(swapped, 'dim'), after], vars: [{ name: 'a', value: '2' }, { name: 'b', value: '1' }], printed: ['2 1'], caption: 'print shows the swapped values' },
  { line: 5, rows: [right(list)], vars: [{ name: 'a', value: '2' }, { name: 'b', value: '1' }], printed: ['2 1'], caption: 'Now there are four values but only two names' },
  { line: 5, rows: [{ name: 'right side', boxes: list.map((box, i): Box => ({ ...box, state: i === 0 ? 'active' : 'default' })) }, split(1)], vars: [{ name: 'first', value: '10', highlight: true }], printed: ['2 1'], caption: 'first takes one value' },
  { line: 5, rows: [right(list, 'dim'), split(4)], vars: [{ name: 'first', value: '10' }, { name: 'rest', value: '[20, 30, 40]', highlight: true }], printed: ['2 1'], caption: '*rest collects everything left over into a list' },
  { line: 6, rows: [right(list, 'dim'), split(4)], vars: [{ name: 'first', value: '10' }, { name: 'rest', value: '[20, 30, 40]' }], printed: ['2 1', '10 [20, 30, 40]'], caption: 'first is a number and rest is a list' },
];

export const unpacking: Lesson = {
  id: 'unpacking',
  number: 5,
  title: 'Unpacking and Swapping',
  summary: 'Give several names their values at once, and swap two variables in one line.',
  file: 'unpacking.py',
  concept: 'a, b = b, a',
  code,
  steps,
  explanation:
    'Python works out the whole right side before it changes any name on the left. That is why a, b = b, a swaps without losing a value. The number of names must match the number of values, unless one name has a star. The starred name always gets a list, which may be empty.',
  exercises: [
    {
      id: 'swap-ends',
      title: 'Swap the ends',
      prompt: 'Write swap_ends(items) so it returns a new list with the first and last items swapped. The list has at least two items. Leave the original list as it was.',
      starter: 'def swap_ends(items):\n    result = items[:]  # a copy\n    # swap the first and last items of result\n    return result\n',
      tests: [
        { call: 'swap_ends([1, 2, 3, 4])', expected: '[4, 2, 3, 1]' },
        { call: 'swap_ends(["a", "b"])', expected: '["b", "a"]' },
        { call: '(lambda items: (swap_ends(items), items)[1])([1, 2, 3])', expected: '[1, 2, 3]' },
      ],
      hint: 'result[0] and result[-1] can go on both sides of one = sign.',
      solution: 'def swap_ends(items):\n    result = items[:]\n    result[0], result[-1] = result[-1], result[0]\n    return result\n',
    },
    {
      id: 'drop-ends',
      title: 'Only the middle',
      prompt: 'Write middle(scores) so it returns a list without the first and last scores. Use a starred name. There are always at least two scores.',
      starter: 'def middle(scores):\n    pass\n',
      tests: [
        { call: 'middle([1, 2, 3, 4])', expected: '[2, 3]' },
        { call: 'middle((9, 8, 7))', expected: '[8]' },
        { call: 'middle([5, 6])', expected: '[]' },
      ],
      hint: 'The star can go on the name in the middle: first, *inside, last = scores',
      solution: 'def middle(scores):\n    first, *inside, last = scores\n    return inside\n',
    },
    {
      id: 'split-name',
      title: 'Last name first',
      prompt: 'Write formal(name) so "Ada Lovelace" becomes "Lovelace, Ada". Middle names stay after the first name, so "Mary Ann Evans" becomes "Evans, Mary Ann".',
      starter: 'def formal(name):\n    pass\n',
      tests: [
        { call: 'formal("Ada Lovelace")', expected: '"Lovelace, Ada"' },
        { call: 'formal("Mary Ann Evans")', expected: '"Evans, Mary Ann"' },
        { call: 'formal("A B C D")', expected: '"D, A B C"' },
      ],
      hint: 'Split the name, then put the star on the first part: *given, last = name.split()',
      solution: 'def formal(name):\n    *given, last = name.split()\n    return f"{last}, {\' \'.join(given)}"\n',
    },
  ],
};
