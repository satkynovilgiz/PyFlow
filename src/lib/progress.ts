import { useSyncExternalStore } from 'react';

export type Progress = { lessons: string[]; exercises: string[] };

const key = 'pyflow-progress';
const empty: Progress = { lessons: [], exercises: [] };
const listeners = new Set<() => void>();

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];

function load(): Progress {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (typeof saved !== 'object' || saved === null) return empty;
    return {
      lessons: strings('lessons' in saved ? saved.lessons : null),
      exercises: strings('exercises' in saved ? saved.exercises : null),
    };
  } catch {
    // Storage is blocked or the saved text is damaged.
    return empty;
  }
}

let current = load();

function mark(kind: keyof Progress, id: string) {
  if (current[kind].includes(id)) return;
  current = { ...current, [kind]: [...current[kind], id] };
  try {
    localStorage.setItem(key, JSON.stringify(current));
  } catch {
    // Progress still counts until the tab is closed.
  }
  listeners.forEach((listener) => listener());
}

export const markLessonDone = (id: string) => mark('lessons', id);
export const markExerciseDone = (id: string) => mark('exercises', id);

function subscribe(listener: () => void) {
  // Another tab saved something.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== key && event.key !== null) return;
    current = load();
    listener();
  };
  listeners.add(listener);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

/** Forget finished lessons, solved exercises and saved code. */
export function resetProgress() {
  current = empty;
  try {
    Object.keys(localStorage)
      .filter((name) => name === key || name.startsWith('pyflow-draft:'))
      .forEach((name) => localStorage.removeItem(name));
  } catch {
    // Nothing was saved.
  }
  listeners.forEach((listener) => listener());
}

export const useProgress = () => useSyncExternalStore(subscribe, () => current);
