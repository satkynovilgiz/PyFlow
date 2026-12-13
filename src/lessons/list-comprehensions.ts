import type { Box, Expression, Lesson, Row, Step } from './types';

const code = `nums = [3, 8, 1, 6, 4]

out = []
for x in nums:
    if x % 2 == 0:
        out.append(x * x)

out = [x * x for x in nums if x % 2 == 0]
print(out)`;

const nums = [3, 8, 1, 6, 4];
const isEven = (n: number) => n % 2 === 0;
const asList = (values: number[]) => `[${values.join(', ')}]`;
const squares = (values: number[]) => values.filter(isEven).map((n) => n * n);
const result = asList(squares(nums));

/** The nums row: one box is active and the ones already visited are dim. */
const numsRow = (active: number): Row => ({
  name: 'nums',
  boxes: nums.map((n, i): Box => ({
    id: `nums-${i}`,
    value: String(n),
    state: i === active ? 'active' : i < active ? 'dim' : 'default',
  })),
});

/** The squares kept from the first `count` numbers. */
const resultRow = (name: string, count: number): Row => ({
  name,
  boxes: squares(nums.slice(0, count)).map((value): Box => ({
    id: `${name}-${value}`,
    value: String(value),
    state: 'kept',
  })),
});

const waiting: Expression[] = [
  { text: 'if x % 2 == 0', state: 'dim' },
  { text: 'x * x', state: 'dim' },
];

const tested = (n: number): Expression[] => [
  { text: `if ${n} % 2 == 0`, state: isEven(n) ? 'kept' : 'dim' },
  { text: 'x * x', state: 'dim' },
];

const squared = (n: number): Expression[] => [
  { text: `if ${n} % 2 == 0`, state: 'kept' },
  { text: `${n} * ${n}`, state: 'kept' },
];

const loopSteps = nums.flatMap((n, i): Step[] => {
  const before = asList(squares(nums.slice(0, i)));
  const after = asList(squares(nums.slice(0, i + 1)));
  const x = { name: 'x', value: String(n) };
  const steps: Step[] = [
    {
      line: 4,
      rows: [numsRow(i), resultRow('out', i)],
      expressions: waiting,
      vars: [{ ...x, highlight: true }, { name: 'out', value: before }],
      caption: `x takes the ${i === 0 ? 'first' : i === nums.length - 1 ? 'last' : 'next'} value: ${n}`,
    },
    {
      line: 5,
      rows: [numsRow(i), resultRow('out', i)],
      expressions: tested(n),
      vars: [x, { name: 'out', value: before }],
      caption: isEven(n) ? `${n} % 2 is 0, so the test is True` : `${n} is odd: skip it`,
    },
  ];
  if (isEven(n)) {
    steps.push({
      line: 6,
      rows: [numsRow(i), resultRow('out', i + 1)],
      expressions: squared(n),
      vars: [x, { name: 'out', value: after, highlight: true }],
      caption: `${n} is even: keep ${n} * ${n} = ${n * n}`,
    });
  }
  return steps;
});

// While the comprehension runs, out still holds the loop's list. It is replaced at the end.
const comprehensionSteps = nums.map((n, i): Step => ({
  line: 8,
  rows: [numsRow(i), resultRow('new list', i + 1)],
  expressions: isEven(n) ? squared(n) : tested(n),
  vars: [{ name: 'x', value: String(n) }, { name: 'out', value: result }],
  caption: isEven(n) ? `${n} is even: keep ${n} * ${n} = ${n * n}` : `${n} is odd: skip it`,
}));

const lastX = { name: 'x', value: String(nums.at(-1)) };

const steps: Step[] = [
  {
    line: 1,
    rows: [numsRow(-1)],
    caption: 'nums is a list of five numbers',
  },
  {
    line: 3,
    rows: [numsRow(-1), resultRow('out', 0)],
    vars: [{ name: 'out', value: '[]', highlight: true }],
    caption: 'out starts as an empty list',
  },
  ...loopSteps,
  {
    line: 8,
    rows: [numsRow(-1), resultRow('new list', 0)],
    expressions: waiting,
    vars: [lastX, { name: 'out', value: result }],
    caption: 'Now the same loop in one line. It builds a new list.',
  },
  ...comprehensionSteps,
  {
    line: 8,
    rows: [numsRow(-1), resultRow('out', nums.length)],
    expressions: waiting,
    vars: [lastX, { name: 'out', value: result, highlight: true }],
    caption: 'The finished list is stored in out: same result, one line',
  },
  {
    line: 9,
    rows: [numsRow(-1), resultRow('out', nums.length)],
    expressions: waiting,
    vars: [lastX, { name: 'out', value: result }],
    printed: [result],
    caption: 'print shows the list',
  },
];

export const listComprehensions: Lesson = {
  id: 'list-comprehensions',
  number: 1,
  title: 'List Comprehensions',
  summary: 'Filter and transform a list, first with a loop and then in one line.',
  file: 'comprehension.py',
  concept: 'list comprehension',
  code,
  steps,
  explanation:
    'A list comprehension packs a loop, a test and an append into one line. Read it as: [what to keep, for each item, if it passes the test]. The part before "for" is the value that goes into the new list, and the "if" at the end is optional.',
  exercises: [
    {
      id: 'squares',
      title: 'Square every number',
      prompt: 'Write squares(nums) so it returns a new list with each number multiplied by itself.',
      starter: 'def squares(nums):\n    # return a new list\n    pass\n',
      tests: [
        { call: 'squares([1, 2, 3])', expected: '[1, 4, 9]' },
        { call: 'squares([-2, 0, 5])', expected: '[4, 0, 25]' },
        { call: 'squares([])', expected: '[]' },
      ],
      hint: 'You need no "if" here. Put n * n before the "for".',
      solution: 'def squares(nums):\n    return [n * n for n in nums]\n',
    },
    {
      id: 'long-words',
      title: 'Keep the long words',
      prompt: 'Write long_words(words, size) so it returns only the words with more than size letters, in the same order.',
      starter: 'def long_words(words, size):\n    # keep words longer than size\n    pass\n',
      tests: [
        { call: 'long_words(["hi", "python", "code"], 3)', expected: '["python", "code"]' },
        { call: 'long_words(["one", "two"], 3)', expected: '[]' },
        { call: 'long_words(["a", "bb", "ccc"], 0)', expected: '["a", "bb", "ccc"]' },
      ],
      hint: 'len(word) gives the number of letters. The test goes after the "for".',
      solution: 'def long_words(words, size):\n    return [word for word in words if len(word) > size]\n',
    },
    {
      id: 'vowels',
      title: 'Find the vowels',
      prompt: 'Write vowels(text) so it returns a list of the vowels in text, in order and in upper case. Count a, e, i, o and u, whether or not they are capitals.',
      starter: 'def vowels(text):\n    # "Python code" -> ["O", "O", "E"]\n    pass\n',
      tests: [
        { call: 'vowels("Python code")', expected: '["O", "O", "E"]' },
        { call: 'vowels("Apple")', expected: '["A", "E"]' },
        { call: 'vowels("rhythm")', expected: '[]' },
      ],
      hint: 'You can loop over a string one letter at a time. Try letter.upper() in "AEIOU".',
      solution: 'def vowels(text):\n    return [letter.upper() for letter in text if letter.upper() in "AEIOU"]\n',
    },
  ],
};
