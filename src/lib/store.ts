'use client';

import { useSyncExternalStore } from 'react';
import type { ProblemMeta } from '../problems/types';
import { recordSubmission, type Reward } from './badges';
import { emptyProgress, progressKey, readProgress, type Progress, type ProblemRecord, type Submission } from './progress';

let current: Progress | null = null;
const listeners = new Set<() => void>();
let rewardListener: ((reward: Reward) => void) | null = null;
let storageFailed = false;

function load(): Progress {
  try { return readProgress(JSON.parse(localStorage.getItem(progressKey) ?? 'null')) ?? emptyProgress; }
  catch { return emptyProgress; }
}
const snapshot = () => current ??= load();

function subscribe(listener: () => void) {
  listeners.add(listener);
  const fromOtherTab = (event: StorageEvent) => {
    if (event.key === progressKey) { current = load(); listeners.forEach(notify => notify()); }
  };
  addEventListener('storage', fromOtherTab);
  return () => { listeners.delete(listener); removeEventListener('storage', fromOtherTab); };
}

export function saveProgress(next: Progress) {
  current = next;
  try { localStorage.setItem(progressKey, JSON.stringify(next)); storageFailed = false; }
  catch { storageFailed = true; }
  listeners.forEach(notify => notify());
}
export const storageWorks = () => !storageFailed;

export const useProgress = () => useSyncExternalStore(subscribe, snapshot, () => emptyProgress);
// False while React matches the server HTML, true afterwards. Anything that depends on the date or on storage waits for it.
const never = () => () => {};
export const useReady = () => useSyncExternalStore(never, () => true, () => false);

export function updateProgress(patch: Partial<Progress>) { saveProgress({ ...snapshot(), ...patch }); }
export function updateProblem(slug: string, patch: Partial<ProblemRecord>) {
  const progress = snapshot();
  saveProgress({ ...progress, problems: { ...progress.problems, [slug]: { ...(progress.problems[slug] ?? { tries: 0, submissions: [] }), ...patch } } });
}
export function submitAttempt(slug: string, submission: Submission, problems: ProblemMeta[]): Reward {
  const { progress, reward } = recordSubmission(snapshot(), slug, submission, problems);
  saveProgress(progress);
  if (reward.xp || reward.badges.length) rewardListener?.(reward);
  return reward;
}
export function onReward(listener: ((reward: Reward) => void) | null) { rewardListener = listener; }
export function finishLesson(id: string) {
  const { lessons } = snapshot();
  if (!lessons.includes(id)) updateProgress({ lessons: [...lessons, id] });
}
