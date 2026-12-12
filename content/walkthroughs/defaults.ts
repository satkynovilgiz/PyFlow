import { printed, type SceneItem, type Walkthrough } from './types.ts';

const code = `def brew(drink, cups=1, sugar=False):
    text = f"{cups} x {drink}"
    if sugar:
        text += " + sugar"
    return text

print(brew("tea"))
print(brew("tea", 2))
print(brew("mate", sugar=True))`;

const lines = ['1 x tea', '2 x tea', '1 x mate + sugar'];

// Values passed by the caller are yellow. Defaults stay grey.
const inputs = (drink?: string, cups?: string, sugar?: string): SceneItem => ({
  kind: 'row', label: 'in',
  cells: [
    { top: 'drink', value: drink ?? '', state: 'active' },
    { top: 'cups', value: cups ?? '1', state: cups ? 'active' : 'dim' },
    { top: 'sugar', value: sugar ?? 'False', state: sugar ? 'active' : 'dim' },
  ],
});

export const defaults: Walkthrough = {
  id: 'defaults', lesson: 'functions', file: 'defaults.py',
  title: { en: 'Default arguments', ru: 'Аргументы по умолчанию' },
  topic: { en: 'def f(x, y=1)', ru: 'def f(x, y=1)' },
  summary: { en: 'Let callers leave out the values that rarely change.', ru: 'Разрешаем не указывать значения, которые редко меняются.' },
  code, output: lines.join('\n'),
  frames: [
    { line: 1, scene: [inputs(), { kind: 'box', code: 'brew(drink, cups=1, sugar=False)', tone: 'neutral' }],
      caption: { en: 'cups and sugar have defaults; drink does not', ru: 'у cups и sugar есть значения по умолчанию, у drink нет' } },
    { line: 7, scene: [inputs('"tea"'), { kind: 'box', code: 'brew("tea")', tone: 'neutral' }],
      caption: { en: 'only drink is passed, the grey values are defaults', ru: 'передан только drink, серые значения взяты по умолчанию' } },
    { line: 5, scene: [inputs('"tea"'), { kind: 'box', code: 'return "1 x tea"', tone: 'pass' }, printed(lines.slice(0, 1))],
      caption: { en: 'cups is 1 and sugar is False', ru: 'cups равно 1, sugar равно False' } },
    { line: 8, scene: [inputs('"tea"', '2'), { kind: 'box', code: 'brew("tea", 2)', tone: 'neutral' }, printed(lines.slice(0, 1), false)],
      caption: { en: 'the second position replaces the default for cups', ru: 'второй аргумент заменяет значение cups по умолчанию' } },
    { line: 5, scene: [inputs('"tea"', '2'), { kind: 'box', code: 'return "2 x tea"', tone: 'pass' }, printed(lines.slice(0, 2))],
      caption: { en: 'this call returns its own text', ru: 'этот вызов возвращает свой текст' } },
    { line: 9, scene: [inputs('"mate"', undefined, 'True'), { kind: 'box', code: 'brew("mate", sugar=True)', tone: 'neutral' }, printed(lines.slice(0, 2), false)],
      caption: { en: 'a keyword reaches sugar and skips cups', ru: 'по имени можно передать sugar, пропустив cups' } },
    { line: [3, 4], scene: [inputs('"mate"', undefined, 'True'), { kind: 'box', code: 'if sugar', tone: 'pass' }, printed(lines.slice(0, 2), false)],
      caption: { en: 'sugar is True this time: add the ending', ru: 'теперь sugar равно True: добавляем окончание' } },
    { line: 9, ms: 2400, scene: [inputs('"mate"', undefined, 'True'), { kind: 'box', code: 'return "1 x mate + sugar"', tone: 'pass' }, printed(lines)],
      caption: { en: 'the next call starts from the defaults again', ru: 'следующий вызов снова начнёт со значений по умолчанию' } },
  ],
};
