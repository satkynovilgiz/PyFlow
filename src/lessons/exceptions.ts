import { visiting } from './helpers';
import type { Expression, Lesson, Row, Step } from './types';

const code = `def to_int(text):
    try:
        return int(text)
    except ValueError:
        return None

for t in ["42", "cat", "7"]:
    print(to_int(t))`;

const inputs = [
  { text: '"42"', result: '42' },
  { text: '"cat"', result: null },
  { text: '"7"', result: '7' },
];

const list = (active: number): Row => ({
  name: 'list',
  boxes: inputs.map(({ text }, i) => ({ id: `input-${i}`, value: text, state: visiting(active)(i) })),
});

const returned = (i: number, value?: string): Row => ({
  name: 'returns',
  boxes: value === undefined ? [] : [{ id: `returned-${i}`, value, state: 'kept' }],
});

const shown = inputs.map(({ result }) => result ?? 'None');

const callSteps = inputs.flatMap(({ text, result }, i): Step[] => {
  const before = shown.slice(0, i);
  const attempt = (state: Expression['state']): Expression[] => [{ text: `int(${text})`, state }];
  const steps: Step[] = [
    { line: 7, rows: [list(i), returned(i)], printed: before, caption: `t = ${text}` },
    { line: 3, rows: [list(i), returned(i)], expressions: attempt('active'), printed: before, caption: `try: can ${text} become a whole number?` },
  ];
  if (result === null) {
    steps.push(
      { line: 4, rows: [list(i), returned(i)], expressions: [...attempt('dim'), { text: 'ValueError', state: 'active' }], printed: before, caption: 'int raises a ValueError. Python leaves try and looks for a matching except.' },
      { line: 5, rows: [list(i), returned(i, 'None')], expressions: [...attempt('dim'), { text: 'return None', state: 'kept' }], printed: before, caption: 'except ValueError matches, so the function returns None' },
    );
  } else {
    steps.push({ line: 3, rows: [list(i), returned(i, result)], expressions: attempt('kept'), printed: before, caption: `It works, so the function returns ${result} and skips except` });
  }
  steps.push({
    line: 8, rows: [list(i), returned(i, shown[i])], printed: shown.slice(0, i + 1),
    caption: result === null ? 'The program did not crash, and the loop goes on' : `print shows ${result}`,
  });
  return steps;
});

const steps: Step[] = [
  { line: 1, rows: [{ name: 'list', boxes: [] }, { name: 'returns', boxes: [] }], caption: 'to_int tries to turn text into a whole number' },
  ...callSteps,
];

export const exceptions: Lesson = {
  id: 'try-and-except',
  number: 12,
  title: 'try and except',
  summary: 'Handle an error and keep the program running.',
  file: 'exceptions.py',
  concept: 'try / except',
  code,
  steps,
  explanation:
    'Put the line that might fail inside try and say what to do in except. Name the error you expect, such as ValueError or KeyError. A bare except also hides spelling mistakes and other real bugs, which makes them hard to find.',
  exercises: [
    {
      id: 'safe-divide',
      title: 'Divide safely',
      prompt: 'Write divide(a, b) so it returns a / b, or None when b is zero. Use try and except.',
      starter: 'def divide(a, b):\n    return a / b\n',
      tests: [
        { call: 'divide(6, 3)', expected: '2.0' },
        { call: 'divide(1, 0)', expected: 'None' },
        { call: 'divide(0, 5)', expected: '0.0' },
      ],
      hint: 'Dividing by zero raises a ZeroDivisionError.',
      solution: 'def divide(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError:\n        return None\n',
    },
    {
      id: 'sum-valid',
      title: 'Add what you can',
      prompt: 'Write add_valid(texts) so it adds up every text that is a whole number and ignores the rest.',
      starter: 'def add_valid(texts):\n    total = 0\n    for text in texts:\n        total += int(text)\n    return total\n',
      tests: [
        { call: 'add_valid(["1", "x", "5"])', expected: '6' },
        { call: 'add_valid(["-3", "", "3"])', expected: '0' },
        { call: 'add_valid([])', expected: '0' },
      ],
      hint: 'Put try inside the loop, so one bad text does not end it. pass does nothing.',
      solution: 'def add_valid(texts):\n    total = 0\n    for text in texts:\n        try:\n            total += int(text)\n        except ValueError:\n            pass\n    return total\n',
    },
    {
      id: 'deep-lookup',
      title: 'Find the city',
      prompt: 'Write city(user) so it returns user["address"]["city"], or "unknown" if either key is missing.',
      starter: 'def city(user):\n    return user["address"]["city"]\n',
      tests: [
        { call: 'city({"address": {"city": "Osh"}})', expected: '"Osh"' },
        { call: 'city({"address": {}})', expected: '"unknown"' },
        { call: 'city({})', expected: '"unknown"' },
      ],
      hint: 'One except KeyError covers both lookups.',
      solution: 'def city(user):\n    try:\n        return user["address"]["city"]\n    except KeyError:\n        return "unknown"\n',
    },
  ],
};
