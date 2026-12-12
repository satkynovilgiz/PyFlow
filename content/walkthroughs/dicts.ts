import { printed, row, type Frame, type SceneItem, type Walkthrough } from './types.ts';

const code = `votes = ["tea", "mate", "tea"]

count = {}
for v in votes:
    count[v] = count.get(v, 0) + 1

for name, n in count.items():
    print(name, n)

big = {k: n for k, n in count.items()
       if n > 1}
print(big)`;

const votes = ['tea', 'mate', 'tea'];
const lines = ['tea 2', 'mate 1', "{'tea': 2}"];

const entries = (pairs: [string, number][], active?: string): SceneItem => ({
  kind: 'row', label: 'count',
  cells: pairs.map(([key, n]) => ({ id: 'count-' + key, value: String(n), top: `"${key}"`, state: key === active ? 'active' : 'keep' })),
});

const tally = (i: number, before: number, pairs: [string, number][]): Frame[] => {
  const key = votes[i];
  const earlier = pairs.filter(([name]) => name !== key || before > 0).map(([name, n]): [string, number] => [name, name === key ? before : n]);
  return [
    { line: 5, scene: [row('votes', votes, i, i), entries(earlier), { kind: 'box', code: `count.get("${key}", 0)`, tone: 'neutral' }],
      caption: before
        ? { en: `"${key}" is already there: get returns ${before}`, ru: `ключ "${key}" уже есть: get возвращает ${before}` }
        : { en: `"${key}" is not a key yet: get returns 0`, ru: `ключа "${key}" ещё нет: get возвращает 0` } },
    { line: 5, scene: [row('votes', votes, i, i), entries(pairs, key), { kind: 'box', code: `${before} + 1`, tone: 'pass', result: 'count-' + key }],
      caption: { en: `store ${before + 1} under "${key}"`, ru: `записываем ${before + 1} по ключу "${key}"` } },
  ];
};

const final: [string, number][] = [['tea', 2], ['mate', 1]];

export const dicts: Walkthrough = {
  id: 'dicts', lesson: 'collections', file: 'dicts.py',
  title: { en: 'Dictionary basics', ru: 'Основы словарей' },
  topic: { en: 'get, items, comprehension', ru: 'get, items и генератор словаря' },
  summary: { en: 'Count votes with get, loop over items and filter a dictionary.', ru: 'Считаем голоса через get, перебираем items и фильтруем словарь.' },
  code, output: lines.join('\n'),
  frames: [
    { line: 1, scene: [row('votes', votes)], caption: { en: 'three votes to count', ru: 'нужно посчитать три голоса' } },
    { line: 3, scene: [row('votes', votes), entries([])], caption: { en: 'start with an empty dictionary', ru: 'начинаем с пустого словаря' } },
    ...tally(0, 0, [['tea', 1]]),
    ...tally(1, 0, [['tea', 1], ['mate', 1]]),
    ...tally(2, 1, final),
    { line: 8, scene: [row('votes', votes, null, 3), entries(final, 'tea'), printed(lines.slice(0, 1))],
      caption: { en: 'items gives a key and its value together', ru: 'items даёт ключ вместе со значением' } },
    { line: 8, scene: [row('votes', votes, null, 3), entries(final, 'mate'), printed(lines.slice(0, 2))],
      caption: { en: 'keys keep the order they were added', ru: 'ключи идут в порядке добавления' } },
    { line: [10, 11], scene: [row('votes', votes, null, 3), entries(final, 'tea'), { kind: 'box', code: 'if 2 > 1', tone: 'pass' }, printed(lines.slice(0, 2), false)],
      caption: { en: 'a dictionary comprehension keeps only counts above 1', ru: 'генератор словаря оставляет только значения больше 1' } },
    { line: 12, ms: 2400, scene: [entries(final), { kind: 'assign', name: 'big', value: "{'tea': 2}", fresh: true }, printed(lines)],
      caption: { en: 'big is a new dictionary', ru: 'big — это новый словарь' } },
  ],
};
