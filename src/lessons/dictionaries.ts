import { only, row } from './helpers';
import type { Expression, Lesson, Row, Step } from './types';

const code = `ages = {"ana": 31, "ben": 25}
print(ages["ana"])
print(ages.get("cy", 0))
ages["cy"] = 42

for name, age in ages.items():
    print(name, age)

older = {n: a for n, a in ages.items()
         if a > 30}
print(older)`;

const people: [string, number][] = [['ana', 31], ['ben', 25], ['cy', 42]];

const dict = (count: number, active: number | null = null): Pick<Step, 'rows' | 'columns'> => ({
  rows: [
    row('keys', 'key', people.slice(0, count).map(([name]) => `"${name}"`), only(active)),
    row('values', 'value', people.slice(0, count).map(([, age]) => age), only(active)),
  ],
  columns: { rows: 2, active },
});

const older = (count: number): Row => ({
  name: 'older',
  boxes: people.slice(0, count).filter(([, age]) => age > 30)
    .map(([name, age]) => ({ id: `older-${name}`, value: `"${name}": ${age}`, state: 'kept' })),
});

const withOlder = (active: number | null, count: number): Pick<Step, 'rows' | 'columns'> => {
  const view = dict(3, active);
  return { ...view, rows: [...view.rows, older(count)] };
};

const looked = ['31', '0'];
const listed = people.map(([name, age]) => `${name} ${age}`);
const result = "{'ana': 31, 'cy': 42}";
const test = (age: number): Expression[] => [{ text: `if ${age} > 30`, state: age > 30 ? 'kept' : 'dim' }];

const steps: Step[] = [
  { line: 1, ...dict(2), caption: 'A dictionary stores values under keys: "ana" leads to 31' },
  { line: 2, ...dict(2, 0), expressions: [{ text: 'ages["ana"]', state: 'active' }], caption: 'Look up the key "ana"' },
  { line: 2, ...dict(2, 0), expressions: [{ text: 'ages["ana"] = 31', state: 'kept' }], printed: ['31'], caption: 'Square brackets give the value for that key' },
  { line: 3, ...dict(2), expressions: [{ text: 'ages.get("cy", 0)', state: 'active' }], printed: ['31'], caption: 'There is no key "cy" yet. ages["cy"] would be a KeyError.' },
  { line: 3, ...dict(2), expressions: [{ text: 'ages.get("cy", 0) = 0', state: 'kept' }], printed: looked, caption: 'get returns the fallback, 0, and adds nothing' },
  { line: 4, ...dict(3, 2), printed: looked, caption: 'Assigning to a new key adds it at the end' },
  ...people.flatMap(([name, age], i): Step[] => [
    { line: 6, ...dict(3, i), printed: [...looked, ...listed.slice(0, i)], caption: `items gives a key and its value: name = "${name}", age = ${age}` },
    { line: 7, ...dict(3, i), printed: [...looked, ...listed.slice(0, i + 1)], caption: `print shows ${name} and ${age}` },
  ]),
  { line: 9, ...withOlder(null, 0), expressions: [{ text: 'if a > 30', state: 'dim' }], printed: [...looked, ...listed], caption: 'A dictionary comprehension builds a new dictionary' },
  ...people.map(([name, age], i): Step => ({
    line: 9, ...withOlder(i, i + 1), expressions: test(age), printed: [...looked, ...listed],
    caption: age > 30 ? `${age} is over 30: keep "${name}": ${age}` : `${age} is not over 30: skip "${name}"`,
  })),
  { line: 11, ...withOlder(null, 3), expressions: [{ text: 'if a > 30', state: 'dim' }], printed: [...looked, ...listed, result], caption: 'older has two pairs. ages still has three.' },
];

export const dictionaries: Lesson = {
  id: 'dictionaries',
  number: 4,
  title: 'Dictionary Basics',
  summary: 'Look up, add and loop over values stored under keys.',
  file: 'dictionary.py',
  concept: 'key: value',
  code,
  steps,
  explanation:
    'Use a dictionary when you want to find something by name instead of by position. Square brackets raise a KeyError if the key is missing, while get returns a fallback. items gives you each key together with its value.',
  exercises: [
    {
      id: 'count-letters',
      title: 'Count the letters',
      prompt: 'Write count_letters(word) so it returns a dictionary that says how many times each letter appears.',
      starter: 'def count_letters(word):\n    counts = {}\n    # add one for each letter\n    return counts\n',
      tests: [
        { call: 'count_letters("hello")', expected: '{"h": 1, "e": 1, "l": 2, "o": 1}' },
        { call: 'count_letters("aaa")', expected: '{"a": 3}' },
        { call: 'count_letters("")', expected: '{}' },
      ],
      hint: 'counts.get(letter, 0) is the count so far, even for a new letter.',
      solution: 'def count_letters(word):\n    counts = {}\n    for letter in word:\n        counts[letter] = counts.get(letter, 0) + 1\n    return counts\n',
    },
    {
      id: 'swap-keys',
      title: 'Turn it around',
      prompt: 'Write flip(data) so it returns a new dictionary in which the keys and values have traded places.',
      starter: 'def flip(data):\n    # {"a": 1} -> {1: "a"}\n    pass\n',
      tests: [
        { call: 'flip({"a": 1, "b": 2})', expected: '{1: "a", 2: "b"}' },
        { call: 'flip({"fr": "Paris"})', expected: '{"Paris": "fr"}' },
        { call: 'flip({})', expected: '{}' },
      ],
      hint: 'Use a comprehension over data.items() and write value: key.',
      solution: 'def flip(data):\n    return {value: key for key, value in data.items()}\n',
    },
    {
      id: 'cheapest-item',
      title: 'Find the cheapest',
      prompt: 'prices maps item names to prices. Write cheapest(prices) so it returns the name with the lowest price. There is always at least one item.',
      starter: 'def cheapest(prices):\n    pass\n',
      tests: [
        { call: 'cheapest({"tea": 3, "jam": 2, "pie": 8})', expected: '"jam"' },
        { call: 'cheapest({"gum": 1})', expected: '"gum"' },
        { call: 'cheapest({"a": 5, "b": 4.5})', expected: '"b"' },
      ],
      hint: 'min takes a key, just like sorted. prices.get turns a name into its price.',
      solution: 'def cheapest(prices):\n    return min(prices, key=prices.get)\n',
    },
  ],
};
