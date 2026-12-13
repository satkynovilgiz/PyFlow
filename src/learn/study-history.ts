import type { sections } from '../../content/course';

export type Section = keyof typeof sections;
export type Position = { id: string; section: Section; offset: number };
export type Study = {
  bookmarks: string[];
  done: string[];
  notes: Record<string, string>;
  drafts: Record<string, string>;
  practiceAgain: string[];
  last?: Position;
  project?: string;
  // Solved exercises as walkthrough/exercise. Older exports do not have this field.
  solved?: string[];
};

export const empty: Study = { bookmarks: [], done: [], notes: {}, drafts: {}, practiceAgain: [] };

function strings(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(item => typeof item === 'string');
}

function stringMap(value: unknown): value is Record<string, string> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value) && Object.values(value).every(item => typeof item === 'string'));
}

export function readStudy(value: unknown, lessonIds: string[], sections: Record<Section, string>): Study | undefined {
  if (!value || typeof value !== 'object') return;
  const state = value as Study;
  const last = state.last;
  if (!strings(state.bookmarks) || !strings(state.done) || !stringMap(state.notes) || !stringMap(state.drafts)) return;
  if (state.project !== undefined && typeof state.project !== 'string') return;
  if (last !== undefined && (!last || !lessonIds.includes(last.id) || !Object.hasOwn(sections, last.section) || !Number.isFinite(last.offset))) return;
  if (state.practiceAgain !== undefined && !strings(state.practiceAgain)) return;
  if (state.solved !== undefined && !strings(state.solved)) return;
  return { ...state, practiceAgain: [...new Set(state.practiceAgain ?? [])] };
}
