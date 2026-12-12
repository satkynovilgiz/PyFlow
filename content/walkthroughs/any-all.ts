import { printed, row, type Frame, type Walkthrough } from './types.ts';

const code = `scores = [72, 45, 90]

print(any(s >= 90 for s in scores))
print(all(s >= 60 for s in scores))

print(any([]), all([]))`;

const scores = [72, 45, 90];
const lines = ['True', 'False', 'False True'];

const check = (line: number, call: string, limit: number, i: number, before: string[], en: string, ru: string): Frame => ({
  line,
  scene: [{ kind: 'title', code: call }, row('scores', scores, i, i),
    { kind: 'box', code: `${scores[i]} >= ${limit} → ${scores[i] >= limit ? 'True' : 'False'}`, tone: scores[i] >= limit ? 'pass' : 'fail' }, printed(before)],
  caption: { en, ru },
});

export const anyAll: Walkthrough = {
  id: 'any-all', lesson: 'comprehensions', file: 'any_all.py',
  title: { en: 'any and all', ru: 'any и all' },
  topic: { en: 'any() and all()', ru: 'any() и all()' },
  summary: { en: 'Ask one yes-or-no question about a whole list.', ru: 'Задаём один вопрос «да или нет» сразу всему списку.' },
  code, output: lines.join('\n'),
  frames: [
    { line: 1, scene: [{ kind: 'title', code: 'scores' }, row('scores', scores)], caption: { en: 'three scores to check', ru: 'проверим три оценки' } },
    check(3, 'any(s >= 90)', 90, 0, [], '72 does not match: keep looking', '72 не подходит: ищем дальше'),
    check(3, 'any(s >= 90)', 90, 1, [], '45 does not match: keep looking', '45 не подходит: ищем дальше'),
    check(3, 'any(s >= 90)', 90, 2, lines.slice(0, 1), '90 matches: one is enough, so any returns True', '90 подходит: одного достаточно, any возвращает True'),
    check(4, 'all(s >= 60)', 60, 0, lines.slice(0, 1), '72 matches: check the next one', '72 подходит: проверяем следующую'),
    check(4, 'all(s >= 60)', 60, 1, lines.slice(0, 2), '45 fails: all returns False and never looks at 90', '45 не подходит: all возвращает False и не смотрит на 90'),
    { line: 6, ms: 2600, scene: [{ kind: 'title', code: 'any([]), all([])' }, row('[]', []), printed(lines)],
      caption: { en: 'an empty list has no match for any and no failure for all', ru: 'в пустом списке any ничего не находит, а all не встречает нарушений' } },
  ],
};
