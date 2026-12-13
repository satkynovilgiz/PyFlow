import { colors } from './helpers';
import type { HeadingPart, Lesson, Marker, Row, Step, Variable } from './types';

const code = `nums = [10, 20, 30, 40, 50, 60]

a = nums[1:4]
b = nums[-2:]
c = nums[::-1]
print(a, b, c)`;

const nums = [10, 20, 30, 40, 50, 60];
const asList = (values: number[]) => `[${values.join(', ')}]`;

const numsRow = (picked: number[] = [], chosen?: number[]): Row => ({
  name: 'nums',
  boxes: nums.map((n, i) => ({
    id: `nums-${i}`,
    value: String(n),
    label: String(i),
    sublabel: String(i - nums.length),
    state: picked.includes(i) ? 'kept' : chosen && !chosen.includes(i) ? 'dim' : 'default',
  })),
});

const resultRow = (name: string, picked: number[]): Row => ({
  name,
  boxes: picked.map((i) => ({ id: `${name}-${i}`, value: String(nums[i]), state: 'kept', from: `nums-${i}` })),
});

const heading = (start: string, stop: string, step?: string): HeadingPart[] => [
  { text: 'nums[' },
  { text: start, color: colors.start },
  { text: ':' },
  { text: stop, color: colors.stop },
  ...(step ? [{ text: ':' }, { text: step, color: colors.step }] : []),
  { text: ']' },
];

const start = (index: number): Marker => ({ index, label: 'start', color: colors.start });
const end = (index: number): Marker => ({ index, label: 'end', color: colors.stop });

type Slice = { name: string; line: number; indexes: number[]; heading: HeadingPart[]; markers?: Marker[]; before: Variable[]; pick: (n: number) => string; done: string };

/** Picks the boxes one at a time, then stores the finished list. */
const pickSteps = (slice: Slice): Step[] => [
  ...slice.indexes.map((index, k): Step => {
    const picked = slice.indexes.slice(0, k + 1);
    return {
      line: slice.line,
      heading: slice.heading,
      rows: [numsRow(picked, slice.indexes), resultRow(slice.name, picked)],
      markers: slice.markers,
      vars: slice.before,
      caption: slice.pick(index),
    };
  }),
  {
    line: slice.line,
    heading: slice.heading,
    rows: [numsRow(slice.indexes, slice.indexes), resultRow(slice.name, slice.indexes)],
    markers: slice.markers,
    vars: [...slice.before, { name: slice.name, value: asList(slice.indexes.map((i) => nums[i] ?? 0)), highlight: true }],
    caption: slice.done,
  },
];

const a = { name: 'a', value: '[20, 30, 40]' };
const b = { name: 'b', value: '[50, 60]' };
const c = { name: 'c', value: '[60, 50, 40, 30, 20, 10]' };
const [headA, headB, headC] = [heading('1', '4'), heading('-2', ''), heading('', '', '-1')];

const steps: Step[] = [
  { line: 1, rows: [numsRow()], caption: 'Each item has an index from the front (above) and from the end (below)' },
  { line: 3, heading: headA, rows: [numsRow()], markers: [start(1)], caption: 'start is 1: begin in front of index 1' },
  { line: 3, heading: headA, rows: [numsRow()], markers: [start(1), end(4)], caption: 'stop is 4: end in front of index 4, so 50 is left out' },
  ...pickSteps({
    name: 'a', line: 3, indexes: [1, 2, 3], heading: headA, markers: [start(1), end(4)], before: [],
    pick: (i) => `index ${i} is between start and stop: take ${nums[i]}`,
    done: 'a has stop - start = 3 items',
  }),
  { line: 4, heading: headB, rows: [numsRow()], markers: [start(4)], vars: [a], caption: 'negative counts from the end: -2 is the second to last item' },
  { line: 4, heading: headB, rows: [numsRow()], markers: [start(4), end(6)], vars: [a], caption: 'no stop: go all the way to the end' },
  ...pickSteps({
    name: 'b', line: 4, indexes: [4, 5], heading: headB, markers: [start(4), end(6)], before: [a],
    pick: (i) => `take ${nums[i]}`,
    done: 'b holds the last two items',
  }),
  { line: 5, heading: headC, rows: [numsRow()], vars: [a, b], caption: 'a step of -1 walks backwards through the whole list' },
  ...pickSteps({
    name: 'c', line: 5, indexes: [5, 4, 3, 2, 1, 0], heading: headC, before: [a, b],
    pick: (i) => `take ${nums[i]}${i > 0 ? ', then move one step left' : ', the first item'}`,
    done: 'c is a reversed copy. nums itself has not changed.',
  }),
  { line: 6, rows: [numsRow()], vars: [a, b, c], printed: [`${a.value} ${b.value} ${c.value}`], caption: 'print shows all three new lists' },
];

export const slicing: Lesson = {
  id: 'slicing',
  number: 2,
  title: 'Slicing',
  summary: 'Take part of a list with start, stop and step, including from the end.',
  file: 'slicing.py',
  concept: 'nums[start:stop:step]',
  code,
  steps,
  explanation:
    'A slice copies part of a list. start is included and stop is not, so nums[1:4] gives the items at 1, 2 and 3. Leave out start to begin at the front and leave out stop to go to the end. Strings can be sliced in the same way.',
  exercises: [
    {
      id: 'both-ends',
      title: 'Both ends',
      prompt: 'Write ends(items) so it returns a list with the first two items followed by the last two. The list always has at least four items.',
      starter: 'def ends(items):\n    # ends([1, 2, 3, 4, 5]) -> [1, 2, 4, 5]\n    pass\n',
      tests: [
        { call: 'ends([1, 2, 3, 4, 5])', expected: '[1, 2, 4, 5]' },
        { call: 'ends(["a", "b", "c", "d"])', expected: '["a", "b", "c", "d"]' },
        { call: 'ends(list(range(10)))', expected: '[0, 1, 8, 9]' },
      ],
      hint: 'Make two slices and join them with +.',
      solution: 'def ends(items):\n    return items[:2] + items[-2:]\n',
    },
    {
      id: 'palindrome',
      title: 'Same both ways',
      prompt: 'Write is_palindrome(word) so it returns True when the word reads the same forwards and backwards, and False when it does not.',
      starter: 'def is_palindrome(word):\n    pass\n',
      tests: [
        { call: 'is_palindrome("level")', expected: 'True' },
        { call: 'is_palindrome("python")', expected: 'False' },
        { call: 'is_palindrome("")', expected: 'True' },
      ],
      hint: 'word[::-1] is the word reversed.',
      solution: 'def is_palindrome(word):\n    return word == word[::-1]\n',
    },
    {
      id: 'every-other',
      title: 'Every other item',
      prompt: 'Write every_other(items) so it returns the items at index 0, 2, 4 and so on.',
      starter: 'def every_other(items):\n    pass\n',
      tests: [
        { call: 'every_other([1, 2, 3, 4, 5])', expected: '[1, 3, 5]' },
        { call: 'every_other("abcdef")', expected: '"ace"' },
        { call: 'every_other([])', expected: '[]' },
      ],
      hint: 'You only need the third part of the slice, the step.',
      solution: 'def every_other(items):\n    return items[::2]\n',
    },
  ],
};
