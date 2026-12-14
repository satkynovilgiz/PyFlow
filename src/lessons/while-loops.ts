import type { Expression, Lesson, Row, Step } from './types';

const code = `n = 0
while True:
    n += 1
    if n == 2:
        continue
    if n == 5:
        break
    print(n)
print("done")`;

/** Every value n has had: printed ones are green and the skipped one is dim. */
const history = (n: number, settled = false): Row => ({
  name: 'n',
  boxes: Array.from({ length: n }, (_, i) => ({
    id: `n-${i + 1}`,
    value: String(i + 1),
    state: i + 1 === n && !settled ? 'active' : i + 1 === 2 || i + 1 === 5 ? 'dim' : 'kept',
  })),
});

const printedBefore = (n: number) => [1, 3, 4].filter((value) => value < n).map(String);

/** Both tests. `checked` is how many of them have run on this turn. */
const tests = (n: number, checked: 0 | 1 | 2): Expression[] =>
  [2, 5].map((target, i) => ({
    text: `${i < checked ? n : 'n'} == ${target}`,
    state: i < checked && n === target ? 'kept' : 'dim',
  }));

const turn = (n: number): Step[] => {
  const base = { rows: [history(n)], vars: [{ name: 'n', value: String(n) }], printed: printedBefore(n) };
  const steps: Step[] = [
    { ...base, line: 3, expressions: tests(n, 0), vars: [{ name: 'n', value: String(n), highlight: true }], caption: `n goes up to ${n}` },
    { ...base, line: 4, expressions: tests(n, 1), caption: n === 2 ? 'n is 2, so the test is True' : `${n} is not 2: move on` },
  ];
  if (n === 2) {
    steps.push({ ...base, line: 5, rows: [history(n, true)], expressions: tests(n, 1), caption: 'continue skips the rest and goes back to the top of the loop' });
    return steps;
  }
  steps.push({ ...base, line: 6, expressions: tests(n, 2), caption: n === 5 ? 'n is 5, so the test is True' : `${n} is not 5: move on` });
  steps.push(n === 5
    ? { ...base, line: 7, rows: [history(n, true)], expressions: tests(n, 2), caption: 'break leaves the loop at once' }
    : { ...base, line: 8, rows: [history(n, true)], expressions: tests(n, 2), printed: printedBefore(n + 1), caption: `print shows ${n}` });
  return steps;
};

const steps: Step[] = [
  { line: 1, rows: [{ name: 'n', boxes: [] }], vars: [{ name: 'n', value: '0', highlight: true }], caption: 'n starts at 0. while True repeats until something stops it.' },
  ...[1, 2, 3, 4, 5].flatMap(turn),
  { line: 9, rows: [history(5, true)], vars: [{ name: 'n', value: '5' }], printed: ['1', '3', '4', 'done'], caption: 'The program carries on after the loop. 2 and 5 were never printed.' },
];

export const whileLoops: Lesson = {
  id: 'while-loops',
  number: 9,
  title: 'while Loops, break and continue',
  summary: 'Repeat until a condition changes, skip a turn or leave early.',
  file: 'while_loop.py',
  concept: 'break / continue',
  code,
  steps,
  explanation:
    'A while loop repeats as long as its condition is True. continue jumps straight to the next turn, and break ends the loop. With while True, a break that can be reached is the only way out, so check that something changes on every turn.',
  exercises: [
    {
      id: 'count-halving',
      title: 'Cut it in half',
      prompt: 'Write halvings(n) so it returns how many times you can do n = n // 2 before n reaches 1. n is at least 1.',
      starter: 'def halvings(n):\n    count = 0\n    # repeat while n is more than 1\n    return count\n',
      tests: [
        { call: 'halvings(8)', expected: '3' },
        { call: 'halvings(1)', expected: '0' },
        { call: 'halvings(100)', expected: '6' },
      ],
      hint: 'Change two things on every turn: n and count.',
      solution: 'def halvings(n):\n    count = 0\n    while n > 1:\n        n = n // 2\n        count += 1\n    return count\n',
    },
    {
      id: 'sum-until-zero',
      title: 'Add until zero',
      prompt: 'Write add_until_zero(nums) so it adds the numbers from the start of the list and stops at the first 0. Skip negative numbers.',
      starter: 'def add_until_zero(nums):\n    total = 0\n    for n in nums:\n        # stop at 0 and skip negatives\n        total += n\n    return total\n',
      tests: [
        { call: 'add_until_zero([1, 2, 0, 5])', expected: '3' },
        { call: 'add_until_zero([4, -3, 6])', expected: '10' },
        { call: 'add_until_zero([0, 9])', expected: '0' },
      ],
      hint: 'break when n is 0, and continue when n is below 0. Both go before the addition.',
      solution: 'def add_until_zero(nums):\n    total = 0\n    for n in nums:\n        if n == 0:\n            break\n        if n < 0:\n            continue\n        total += n\n    return total\n',
    },
    {
      id: 'collatz',
      title: 'Down to one',
      prompt: 'Start with n. If it is even, halve it. If it is odd, multiply it by 3 and add 1. Write path(n) so it returns a list of every value, from n to 1.',
      starter: 'def path(n):\n    values = [n]\n    # keep going until n is 1\n    return values\n',
      tests: [
        { call: 'path(6)', expected: '[6, 3, 10, 5, 16, 8, 4, 2, 1]' },
        { call: 'path(1)', expected: '[1]' },
        { call: 'path(8)', expected: '[8, 4, 2, 1]' },
      ],
      hint: 'Use // to halve, so the numbers stay whole. Append n at the end of every turn.',
      solution: 'def path(n):\n    values = [n]\n    while n != 1:\n        n = n // 2 if n % 2 == 0 else 3 * n + 1\n        values.append(n)\n    return values\n',
    },
  ],
};
