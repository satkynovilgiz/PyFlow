import { printed, type SceneItem, type Walkthrough } from './types.ts';

const code = `name = "tea"
price = 4.5
count = 3

print(f"{name}: {price:.2f}")
print(f"total {price * count}")
print(f"{name.upper():>6}|")`;

const lines = ['tea: 4.50', 'total 13.5', '   TEA|'];
const values: SceneItem[] = [
  { kind: 'assign', name: 'name', value: '"tea"' }, { kind: 'assign', name: 'price', value: '4.5' }, { kind: 'assign', name: 'count', value: '3' },
];
const box = (source: string, done = false): SceneItem => ({ kind: 'box', code: source, tone: done ? 'pass' : 'neutral' });

export const fstrings: Walkthrough = {
  id: 'fstrings', lesson: 'formatting', file: 'fstrings.py',
  title: { en: 'f-strings', ru: 'f-строки' },
  topic: { en: 'f"{value:.2f}"', ru: 'f"{value:.2f}"' },
  summary: { en: 'Put values inside text and control how they look.', ru: 'Подставляем значения в текст и управляем их видом.' },
  code, output: lines.join('\n'),
  frames: [
    { line: [1, 3], scene: values, caption: { en: 'three values to put into text', ru: 'три значения, которые подставим в текст' } },
    { line: 5, scene: [...values, box('{name}')], caption: { en: 'braces hold an expression', ru: 'в фигурных скобках стоит выражение' } },
    { line: 5, scene: [...values, box('{name} → tea', true)], caption: { en: 'its value replaces the braces', ru: 'скобки заменяются значением' } },
    { line: 5, scene: [...values, box('{price:.2f}')], caption: { en: 'after the colon: 2 digits after the point', ru: 'после двоеточия: два знака после точки' } },
    { line: 5, scene: [...values, box('{price:.2f} → 4.50', true)], caption: { en: '4.5 is shown as 4.50; price stays 4.5', ru: '4.5 выводится как 4.50, а price остаётся 4.5' } },
    { line: 5, scene: [...values, box('tea: 4.50', true), printed(lines.slice(0, 1))], caption: { en: 'the finished string is printed', ru: 'готовая строка выводится' } },
    { line: 6, scene: [...values, box('{price * count} → 13.5', true), printed(lines.slice(0, 2))],
      caption: { en: 'calculations work inside braces too', ru: 'в скобках можно и вычислять' } },
    { line: 7, scene: [...values, box('{name.upper():>6}'), printed(lines.slice(0, 2), false)],
      caption: { en: '>6 pads on the left to 6 characters', ru: '>6 дополняет строку слева до 6 символов' } },
    { line: 7, ms: 2400, scene: [...values, box('···TEA', true), printed(lines)],
      caption: { en: 'three spaces, then TEA', ru: 'три пробела, затем TEA' } },
  ],
};
