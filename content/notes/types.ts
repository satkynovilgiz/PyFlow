import type { Text } from '../walkthroughs/types.ts';

export type { Text };
export type NoteCard = { title: Text; note: Text; code: string; output: string };

export const card = (title: [string, string], note: [string, string], code: string, output: string): NoteCard => ({
  title: { en: title[0], ru: title[1] }, note: { en: note[0], ru: note[1] }, code, output,
});
