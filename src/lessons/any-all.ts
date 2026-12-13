import { row, visiting } from './helpers';
import type { BoxState, Lesson, Row, Step } from './types';

const code = `nums = [4, 7, 10]
print(any(n > 5 for n in nums))
print(all(n > 5 for n in nums))
print(all(n > 3 for n in nums))`;

const nums = [4, 7, 10];

const answers = (id: string, values: boolean[]): Row => ({
  name: 'checks',
  boxes: values.map((value, i) => ({ id: `${id}-${i}`, value: value ? 'True' : 'False', state: value ? 'kept' : 'dim' })),
});

type Check = { id: 'any' | 'all'; line: number; limit: number; before: string[]; intro: string; captions: string[]; done: string };

const checkSteps = ({ id, line, limit, before, intro, captions, done }: Check): Step[] => {
  const stopAt = nums.findIndex((n) => (id === 'any' ? n > limit : !(n > limit)));
  const visited = stopAt === -1 ? nums.length : stopAt + 1;
  const result = id === 'any' ? stopAt !== -1 : stopAt === -1;
  const results = nums.slice(0, visited).map((n) => n > limit);
  const heading = [{ text: id, color: '#6cb6ff' }, { text: `(n > ${limit} ...)` }];
  const final = (i: number): BoxState => (i < visited ? 'dim' : 'default');
  return [
    { line, heading, rows: [row('nums', 'nums', nums), answers(`${line}`, [])], printed: before, caption: intro },
    ...results.map((ok, i): Step => ({
      line,
      heading,
      rows: [row('nums', 'nums', nums, visiting(i)), answers(`${line}`, results.slice(0, i + 1))],
      expressions: [{ text: `${nums[i]} > ${limit}`, state: ok ? 'kept' : 'dim' }],
      printed: before,
      caption: captions[i] ?? '',
    })),
    { line, heading, rows: [row('nums', 'nums', nums, final), answers(`${line}`, results)], printed: [...before, result ? 'True' : 'False'], caption: done },
  ];
};

const steps: Step[] = [
  { line: 1, rows: [row('nums', 'nums', nums)], caption: 'nums is a list of three numbers' },
  ...checkSteps({
    id: 'any', line: 2, limit: 5, before: [],
    intro: 'any asks: is at least one of them True?',
    captions: ['4 > 5 is False: keep looking', '7 > 5 is True: that settles it'],
    done: 'any is True. It stopped early and never looked at 10.',
  }),
  ...checkSteps({
    id: 'all', line: 3, limit: 5, before: ['True'],
    intro: 'all asks: is every one of them True?',
    captions: ['4 > 5 is False: one failure is enough'],
    done: 'all is False. It stopped at the first number.',
  }),
  ...checkSteps({
    id: 'all', line: 4, limit: 3, before: ['True', 'False'],
    intro: 'The same question with a lower limit',
    captions: ['4 > 3 is True: keep going', '7 > 3 is True: keep going', '10 > 3 is True, and it was the last one'],
    done: 'Nothing failed, so all is True',
  }),
];

export const anyAll: Lesson = {
  id: 'any-and-all',
  number: 8,
  title: 'any() and all()',
  summary: 'Ask one yes or no question about a whole list.',
  file: 'any_all.py',
  concept: 'any() / all()',
  code,
  steps,
  explanation:
    'any is True as soon as one item passes. all is False as soon as one item fails. Both stop at that point instead of checking the rest. For an empty list, any gives False and all gives True, because nothing passed and nothing failed.',
  exercises: [
    {
      id: 'has-negative',
      title: 'Any below zero?',
      prompt: 'Write has_negative(nums) so it returns True if at least one number is below zero.',
      starter: 'def has_negative(nums):\n    pass\n',
      tests: [
        { call: 'has_negative([3, -1, 4])', expected: 'True' },
        { call: 'has_negative([0, 2])', expected: 'False' },
        { call: 'has_negative([])', expected: 'False' },
      ],
      hint: 'any(... for n in nums)',
      solution: 'def has_negative(nums):\n    return any(n < 0 for n in nums)\n',
    },
    {
      id: 'good-password',
      title: 'Check a password',
      prompt: 'Write is_good(password) so it returns True when the password has at least 8 characters and at least one digit.',
      starter: 'def is_good(password):\n    pass\n',
      tests: [
        { call: 'is_good("python314")', expected: 'True' },
        { call: 'is_good("pythonista")', expected: 'False' },
        { call: 'is_good("py3")', expected: 'False' },
        { call: 'is_good("abcdefg1")', expected: 'True' },
      ],
      hint: 'letter.isdigit() is True for a digit. Join the two checks with and.',
      solution: 'def is_good(password):\n    return len(password) >= 8 and any(letter.isdigit() for letter in password)\n',
    },
    {
      id: 'is-sorted',
      title: 'Already in order?',
      prompt: 'Write in_order(nums) so it returns True when no number is smaller than the one before it.',
      starter: 'def in_order(nums):\n    pass\n',
      tests: [
        { call: 'in_order([1, 2, 2, 5])', expected: 'True' },
        { call: 'in_order([1, 3, 2])', expected: 'False' },
        { call: 'in_order([])', expected: 'True' },
      ],
      hint: 'zip(nums, nums[1:]) gives each number together with the next one.',
      solution: 'def in_order(nums):\n    return all(a <= b for a, b in zip(nums, nums[1:]))\n',
    },
  ],
};
