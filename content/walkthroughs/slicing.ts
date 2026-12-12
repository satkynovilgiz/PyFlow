import type { Cell, Frame, Marker, SceneItem, Walkthrough } from './types.ts';

const code = `nums = [10, 20, 30, 40, 50, 60]

a = nums[1:4]
b = nums[-2:]
c = nums[::-1]

print(a)
print(b)
print(c)`;

const source = [10, 20, 30, 40, 50, 60];
const order = source.map((_, index) => index);

function nums(kept: number[] = [], active: number | null = null, markers?: Marker[], places = order): SceneItem {
  return {
    kind: 'row', markers,
    cells: places.map((item, index): Cell => ({
      id: 'num-' + source[item], value: String(source[item]), top: String(index), bottom: String(index - source.length),
      state: item === active ? 'active' : kept.includes(item) ? 'keep' : 'idle',
    })),
  };
}

const title = (slice: string): SceneItem => ({ kind: 'title', code: slice, legend: true });
const bounds = (start: number, end: number): Marker[] => [{ before: start, color: 'start' }, { before: end, color: 'end' }];
const list = (values: number[]) => `[${values.join(', ')}]`;
const result = (name: string, values: number[], fresh = false): SceneItem => ({ kind: 'assign', name, value: list(values), fresh });

const a = [20, 30, 40];
const b = [50, 60];
const c = [...source].reverse();

const pick = (line: number, slice: string, name: string, markers: Marker[], first: number, count: number, before: SceneItem[]): Frame => {
  const taken = order.slice(first, first + count);
  const index = first + count - 1;
  return {
    line, ms: 1300,
    scene: [title(slice), nums(taken.slice(0, -1), index, markers), ...before, result(name, taken.map(item => source[item]))],
    caption: { en: `index ${index} is inside the slice: take ${source[index]}`, ru: `индекс ${index} попадает в срез: берём ${source[index]}` },
  };
};

export const slicing: Walkthrough = {
  id: 'slicing', lesson: 'lists', file: 'slicing.py',
  title: { en: 'Slicing', ru: 'Срезы' },
  topic: { en: 'nums[start:stop:step]', ru: 'nums[start:stop:step]' },
  summary: { en: 'Cut pieces out of a list with start, stop and step.', ru: 'Вырезаем части списка по началу, концу и шагу.' },
  code, output: [a, b, c].map(list).join('\n'),
  frames: [
    { line: 1, scene: [title('nums'), nums()], caption: { en: 'count from 0 on the left, or from -1 on the right', ru: 'считаем с 0 слева или с -1 справа' } },
    { line: 3, scene: [title('nums[1:4]'), nums([], null, bounds(1, 4))],
      caption: { en: 'start at index 1 and stop before index 4', ru: 'начинаем с индекса 1 и останавливаемся перед индексом 4' } },
    pick(3, 'nums[1:4]', 'a', bounds(1, 4), 1, 1, []),
    pick(3, 'nums[1:4]', 'a', bounds(1, 4), 1, 2, []),
    pick(3, 'nums[1:4]', 'a', bounds(1, 4), 1, 3, []),
    { line: 3, scene: [title('nums[1:4]'), nums([1, 2, 3], null, bounds(1, 4)), result('a', a, true)],
      caption: { en: 'index 4 itself is not included', ru: 'сам индекс 4 в срез не входит' } },
    { line: 4, scene: [title('nums[-2:]'), nums([], null, bounds(4, 6)), result('a', a)],
      caption: { en: 'negative counts from the end', ru: 'отрицательный индекс считается с конца' } },
    pick(4, 'nums[-2:]', 'b', bounds(4, 6), 4, 1, [result('a', a)]),
    { line: 4, scene: [title('nums[-2:]'), nums([4, 5], null, bounds(4, 6)), result('a', a), result('b', b, true)],
      caption: { en: 'no stop: go through to the end', ru: 'конец не указан: берём всё до конца' } },
    { line: 5, scene: [title('nums[::-1]'), nums(), result('a', a), result('b', b)],
      caption: { en: 'step -1 walks from right to left', ru: 'шаг -1 идёт справа налево' } },
    { line: 5, ms: 2400, scene: [title('nums[::-1]'), nums(order, null, undefined, [...order].reverse()), result('a', a), result('b', b), result('c', c, true)],
      caption: { en: 'a new list in reverse order; nums itself does not change', ru: 'новый список в обратном порядке; сам nums не меняется' } },
    { line: [7, 9], ms: 2400, scene: [title('nums'), nums(), result('a', a), result('b', b), result('c', c)],
      caption: { en: 'print shows three new lists', ru: 'print выводит три новых списка' } },
  ],
};
