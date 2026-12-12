import { comprehension } from './walkthroughs/comprehension.ts';
import type { Walkthrough } from './walkthroughs/types.ts';

export type { Cell, CellState, Frame, Marker, SceneItem, Text, Walkthrough } from './walkthroughs/types.ts';

export const walkthroughs: Walkthrough[] = [comprehension];

export const walkthroughsFor = (lesson: string) => walkthroughs.filter(item => item.lesson === lesson);
