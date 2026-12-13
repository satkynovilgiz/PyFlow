import type { Lesson, Row, Step } from './types';

const code = `def greet(name, greeting="Hi"):
    return f"{greeting}, {name}!"

print(greet("Ana"))
print(greet("Ben", "Hello"))
print(greet(greeting="Hey", name="Cy"))`;

type Call = { line: number; text: string; name: string; greeting: string; passed: boolean; how: string[] };

const calls: Call[] = [
  { line: 4, text: 'greet("Ana")', name: 'Ana', greeting: 'Hi', passed: false, how: ['The first value goes to the first parameter: name is "Ana"', 'Nothing was passed for greeting, so it uses its default, "Hi"'] },
  { line: 5, text: 'greet("Ben", "Hello")', name: 'Ben', greeting: 'Hello', passed: true, how: ['name is "Ben"', 'A second value was passed, so the default is not used'] },
  { line: 6, text: 'greet(greeting="Hey", name="Cy")', name: 'Cy', greeting: 'Hey', passed: true, how: ['With names, the order does not matter: name is "Cy"', 'greeting is "Hey"'] },
];

const answer = (call: Call) => `${call.greeting}, ${call.name}!`;

const parameters = (call: Call | null, filled: number): Row => ({
  name: 'greet',
  boxes: [
    call && filled > 0
      ? { id: `name-${call.line}`, value: `"${call.name}"`, label: 'name', sublabel: 'passed', state: 'active' }
      : { id: 'name', value: '?', label: 'name', sublabel: 'needed', state: 'dim' },
    call && filled > 1 && call.passed
      ? { id: `greeting-${call.line}`, value: `"${call.greeting}"`, label: 'greeting', sublabel: 'passed', state: 'active' }
      : { id: 'greeting', value: '"Hi"', label: 'greeting', sublabel: 'default', state: call && filled > 1 ? 'active' : 'dim' },
  ],
});

const returned = (call: Call): Row => ({ name: 'returns', boxes: [{ id: `returned-${call.line}`, value: `"${answer(call)}"`, state: 'kept' }] });

const callSteps = calls.flatMap((call, i): Step[] => {
  const before = calls.slice(0, i).map(answer);
  const active = [{ text: call.text, state: 'active' as const }];
  return [
    { line: call.line, rows: [parameters(call, 0)], expressions: active, printed: before, caption: `Call ${call.text}` },
    { line: call.line, rows: [parameters(call, 1)], expressions: active, printed: before, caption: call.how[0] ?? '' },
    { line: call.line, rows: [parameters(call, 2)], expressions: active, printed: before, caption: call.how[1] ?? '' },
    { line: 2, rows: [parameters(call, 2), returned(call)], expressions: [{ text: call.text, state: 'kept' }], printed: before, caption: `The function returns "${answer(call)}"` },
    { line: call.line, rows: [parameters(call, 2), returned(call)], expressions: [{ text: call.text, state: 'kept' }], printed: [...before, answer(call)], caption: 'print shows what came back' },
  ];
});

const steps: Step[] = [
  { line: 1, rows: [parameters(null, 0)], caption: 'def makes a function. name must be given, and greeting has a default.' },
  ...callSteps,
];

export const defaultArguments: Lesson = {
  id: 'default-arguments',
  number: 10,
  title: 'Functions with Default Arguments',
  summary: 'Let callers leave out a value when the usual one will do.',
  file: 'defaults.py',
  concept: 'def f(a, b=default)',
  code,
  steps,
  explanation:
    'A parameter with = value is optional. Parameters without a default must come first. Do not use a list or dictionary as a default: Python creates it once and shares it between calls. Write items=None and make a new list inside the function instead.',
  exercises: [
    {
      id: 'power-default',
      title: 'Square by default',
      prompt: 'Write power(base, exponent) so it returns base to the power of exponent. If no exponent is given, use 2.',
      starter: 'def power(base, exponent):\n    return base ** exponent\n',
      tests: [
        { call: 'power(5)', expected: '25' },
        { call: 'power(2, 3)', expected: '8' },
        { call: 'power(exponent=1, base=7)', expected: '7' },
      ],
      hint: 'Only the first line has to change.',
      solution: 'def power(base, exponent=2):\n    return base ** exponent\n',
    },
    {
      id: 'shared-list',
      title: 'Fix the shared list',
      prompt: 'This function remembers items from earlier calls. Fix it so a call without a basket always starts with an empty one. A basket that is passed in should still be used.',
      starter: 'def add(item, basket=[]):\n    basket.append(item)\n    return basket\n',
      tests: [
        { call: 'add("tea")', expected: '["tea"]' },
        { call: 'add("milk")', expected: '["milk"]' },
        { call: 'add("jam", ["bread"])', expected: '["bread", "jam"]' },
      ],
      hint: 'Use basket=None, then make a new list if basket is None.',
      solution: 'def add(item, basket=None):\n    if basket is None:\n        basket = []\n    basket.append(item)\n    return basket\n',
    },
    {
      id: 'draw-line',
      title: 'Build a line',
      prompt: 'Write line(width, char) so it returns char repeated width times. width is 10 by default and char is "-" by default.',
      starter: 'def line():\n    pass\n',
      tests: [
        { call: 'line()', expected: '"----------"' },
        { call: 'line(3)', expected: '"---"' },
        { call: 'line(char="=", width=4)', expected: '"===="' },
      ],
      hint: 'Both parameters need a default. A string can be multiplied by a number.',
      solution: 'def line(width=10, char="-"):\n    return char * width\n',
    },
  ],
};
