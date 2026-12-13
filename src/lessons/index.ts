import { anyAll } from './any-all';
import { defaultArguments } from './default-arguments';
import { dictionaries } from './dictionaries';
import { exceptions } from './exceptions';
import { fStrings } from './f-strings';
import { listComprehensions } from './list-comprehensions';
import { pairs } from './pairs';
import { sets } from './sets';
import { slicing } from './slicing';
import { sorting } from './sorting';
import type { Lesson } from './types';
import { unpacking } from './unpacking';
import { whileLoops } from './while-loops';

export const lessons: Lesson[] = [
  listComprehensions, slicing, pairs, dictionaries, unpacking,
  fStrings, sorting, anyAll, whileLoops, defaultArguments, sets, exceptions,
];

export const findLesson = (id: string | undefined) => lessons.find((lesson) => lesson.id === id);

/** Exercise ids are unique across all lessons. */
export const findExercise = (id: string | undefined) => {
  const lesson = lessons.find((item) => item.exercises.some((exercise) => exercise.id === id));
  const exercise = lesson?.exercises.find((item) => item.id === id);
  return lesson && exercise && { lesson, exercise };
};
