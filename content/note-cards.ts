import { patterns } from './notes/patterns.ts';
import { variables, conditions, loops } from './notes/basics.ts';
import type { NoteCard, Text } from './notes/types.ts';

export type { NoteCard } from './notes/types.ts';

// Pages that stand on their own. Every other key below is a lesson ID and extends that lesson’s note.
export const extraNotes: { id: string; title: Text; goal: Text; aliases: string }[] = [
  { id: 'patterns', title: { en: 'Star patterns', ru: 'Узоры из звёздочек' },
    goal: { en: 'Print shapes with nested loops and repeated strings.', ru: 'Печатаем фигуры вложенными циклами и повторением строк.' },
    aliases: 'star patterns pyramid diamond triangle asterisk nested loops узоры звёздочки пирамида ромб треугольник' },
];

export const noteCards: Record<string, NoteCard[]> = {
  patterns,
  variables, conditions, loops,
};
