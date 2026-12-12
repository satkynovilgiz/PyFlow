import { patterns } from './notes/patterns.ts';
import { variables, conditions, loops } from './notes/basics.ts';
import { strings, stringMethods, formatting, join } from './notes/strings.ts';
import { collections, comprehensions, listMethods, lists } from './notes/collections.ts';
import { classes, functions, iterators, validation } from './notes/programs.ts';
import type { NoteCard, Text } from './notes/types.ts';

export type { NoteCard } from './notes/types.ts';

// Pages that stand on their own. Every other key below is a lesson ID and extends that lesson’s note.
export const extraNotes: { id: string; title: Text; goal: Text; aliases: string }[] = [
  { id: 'patterns', title: { en: 'Star patterns', ru: 'Узоры из звёздочек' },
    goal: { en: 'Print shapes with nested loops and repeated strings.', ru: 'Печатаем фигуры вложенными циклами и повторением строк.' },
    aliases: 'star patterns pyramid diamond triangle asterisk nested loops узоры звёздочки пирамида ромб треугольник' },
  { id: 'string-methods', title: { en: 'String methods', ru: 'Методы строк' },
    goal: { en: 'Clean, search, split and join text.', ru: 'Очищаем, ищем, делим и соединяем текст.' },
    aliases: 'string methods strip split join replace find upper lower методы строк обрезать заменить разделить' },
  { id: 'list-methods', title: { en: 'List methods', ru: 'Методы списков' },
    goal: { en: 'Add, remove, sort and find items.', ru: 'Добавляем, удаляем, сортируем и ищем элементы.' },
    aliases: 'list methods append extend insert pop remove sort index count методы списков добавить удалить сортировать' },
];

export const noteCards: Record<string, NoteCard[]> = {
  patterns,
  variables, conditions, loops,
  strings, 'string-methods': stringMethods, formatting, join,
  lists, 'list-methods': listMethods, collections, comprehensions,
  functions, validation, classes, iterators,
};
