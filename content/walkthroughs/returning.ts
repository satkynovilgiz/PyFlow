import { printed, type Cell, type SceneItem, type Walkthrough } from './types.ts';

const code = `def area(width, height):
    result = width * height
    return result

room = area(4, 3)
print(room)
print(area(2, 5) + 1)`;

const inputs = (width?: number, height?: number): SceneItem => ({
  kind: 'row', label: 'in',
  cells: [['width', width], ['height', height]].map(([label, value]): Cell => ({ top: String(label), value: value === undefined ? '' : String(value), state: 'active' })),
});
const room = (value?: string): SceneItem => ({
  kind: 'row', label: 'room', cells: [value ? { id: 'room', value, state: 'keep' } : { value: '' }],
});

export const returning: Walkthrough = {
  id: 'return', lesson: 'functions', file: 'return.py',
  title: { en: 'Arguments in, a value out', ru: 'Аргументы внутрь, значение наружу' },
  topic: { en: 'def and return', ru: 'def и return' },
  summary: { en: 'Follow two numbers into a function and the answer back out.', ru: 'Следим, как числа попадают в функцию, а ответ выходит наружу.' },
  code, output: '12\n11',
  frames: [
    { line: [1, 3], scene: [inputs(), { kind: 'box', code: 'area(width, height)', tone: 'neutral' }, room()],
      caption: { en: 'def stores the recipe; nothing runs yet', ru: 'def запоминает рецепт, но ещё ничего не выполняет' } },
    { line: 5, scene: [inputs(4, 3), { kind: 'box', code: 'area(4, 3)', tone: 'neutral' }, room()],
      caption: { en: 'the call sends 4 to width and 3 to height', ru: 'вызов передаёт 4 в width и 3 в height' } },
    { line: 2, scene: [inputs(4, 3), { kind: 'box', code: '4 * 3 → 12', tone: 'neutral' }, room()],
      caption: { en: 'result exists only inside the function', ru: 'имя result существует только внутри функции' } },
    { line: 3, scene: [inputs(4, 3), { kind: 'box', code: 'return 12', tone: 'pass' }, room()],
      caption: { en: 'return sends 12 back to the call', ru: 'return отправляет 12 туда, где был вызов' } },
    { line: 5, scene: [inputs(), { kind: 'box', code: 'room = 12', tone: 'pass', result: 'room' }, room('12')],
      caption: { en: 'the call is replaced by 12, and room keeps it', ru: 'на месте вызова теперь 12, и room хранит это число' } },
    { line: 6, scene: [inputs(), { kind: 'box', code: 'print(room)', tone: 'neutral' }, room('12'), printed(['12'])],
      caption: { en: 'printing is a separate step', ru: 'вывод — это отдельное действие' } },
    { line: 7, scene: [inputs(2, 5), { kind: 'box', code: 'area(2, 5) → 10', tone: 'pass' }, room('12'), printed(['12'], false)],
      caption: { en: 'the same recipe with new arguments', ru: 'тот же рецепт с новыми аргументами' } },
    { line: 7, ms: 2400, scene: [inputs(), { kind: 'box', code: '10 + 1 → 11', tone: 'pass' }, room('12'), printed(['12', '11'])],
      caption: { en: 'a returned value can go straight into another expression', ru: 'возвращённое значение можно сразу использовать в выражении' } },
  ],
};
