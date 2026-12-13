import { dictionaryMethods } from './dictionary-methods';
import { listMethods } from './list-methods';
import { loops } from './loops';
import { starPatterns } from './star-patterns';
import { stringMethods } from './string-methods';
import type { NoteTopic } from './types';

export const notes: NoteTopic[] = [starPatterns, stringMethods, loops, listMethods, dictionaryMethods];

export const findTopic = (id: string | undefined) => notes.find((topic) => topic.id === id);
