import { comprehension } from './walkthroughs/comprehension.ts';
import { slicing } from './walkthroughs/slicing.ts';
import { pairs } from './walkthroughs/pairs.ts';
import { fstrings } from './walkthroughs/fstrings.ts';
import { dicts } from './walkthroughs/dicts.ts';
import { unpacking } from './walkthroughs/unpacking.ts';
import { sorting } from './walkthroughs/sorting.ts';
import { anyAll } from './walkthroughs/any-all.ts';
import { whileLoop } from './walkthroughs/while-loop.ts';
import { returning } from './walkthroughs/returning.ts';
import { defaults } from './walkthroughs/defaults.ts';
import type { Walkthrough } from './walkthroughs/types.ts';

export type { Cell, CellState, Frame, Marker, SceneItem, Text, Walkthrough } from './walkthroughs/types.ts';

export const walkthroughs: Walkthrough[] = [comprehension, slicing, pairs, dicts, unpacking, fstrings, sorting, anyAll, whileLoop, returning, defaults];

export const walkthroughsFor = (lesson: string) => walkthroughs.filter(item => item.lesson === lesson);
