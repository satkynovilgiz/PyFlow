import type { Difficulty, ProblemMeta } from '../problems/types.ts';

export const progressKey = 'pyflow-progress-v1';
export const progressVersion = 1;

export type Verdict = 'accepted' | 'wrong' | 'error' | 'timeout';
export type Submission = { at: number; verdict: Verdict; passed: number; total: number; ms: number; code: string };
export type ProblemRecord = { tries: number; submissions: Submission[]; code?: string; solvedAt?: number; gaveUp?: boolean };
export type Progress = {
  version: number;
  name: string;
  problems: Record<string, ProblemRecord>;
  activity: Record<string, number>;   // accepted submissions per local day, as YYYY-MM-DD
  badges: Record<string, number>;     // badge id to the time it was earned
  lessons: string[];                  // animated lessons watched to the end
  last?: string;
  fontSize?: number;
};

export const emptyProgress: Progress = { version: progressVersion, name: '', problems: {}, activity: {}, badges: {}, lessons: [] };
export const keptSubmissions = 20;

const isObject = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const numbers = (value: unknown): value is Record<string, number> => isObject(value) && Object.values(value).every(isNumber);
const verdicts: string[] = ['accepted', 'wrong', 'error', 'timeout'] satisfies Verdict[];

function isSubmission(value: unknown): value is Submission {
  return isObject(value) && verdicts.includes(String(value.verdict)) && typeof value.code === 'string'
    && [value.at, value.passed, value.total, value.ms].every(isNumber);
}
function isRecord(value: unknown): value is ProblemRecord {
  return isObject(value) && isNumber(value.tries) && Array.isArray(value.submissions) && value.submissions.every(isSubmission)
    && (value.code === undefined || typeof value.code === 'string') && (value.solvedAt === undefined || isNumber(value.solvedAt))
    && (value.gaveUp === undefined || typeof value.gaveUp === 'boolean');
}

// Returns undefined for anything that is not a progress file. Future versions migrate here before the checks.
export function readProgress(value: unknown): Progress | undefined {
  if (!isObject(value) || value.version !== progressVersion) return;
  const { name, problems, activity, badges, lessons, last, fontSize } = value;
  if (typeof name !== 'string' || !numbers(activity) || !numbers(badges)) return;
  if (!isObject(problems) || !Object.values(problems).every(isRecord)) return;
  if (!Array.isArray(lessons) || !lessons.every(item => typeof item === 'string')) return;
  if (last !== undefined && typeof last !== 'string') return;
  if (fontSize !== undefined && !isNumber(fontSize)) return;
  return { version: progressVersion, name, problems: problems as Record<string, ProblemRecord>, activity, badges, lessons, last, fontSize };
}

export function dayKey(date: Date): string {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}
export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12);
}

export type Status = 'solved' | 'attempted' | 'new';
export function statusOf(progress: Progress, slug: string): Status {
  const record = progress.problems[slug];
  return record?.solvedAt ? 'solved' : record?.tries ? 'attempted' : 'new';
}

export const xpFor: Record<Difficulty, number> = { Easy: 10, Medium: 25, Hard: 50, Expert: 100 };
export const solvedProblems = (progress: Progress, problems: ProblemMeta[]) => problems.filter(item => progress.problems[item.slug]?.solvedAt);
// XP comes from the list of solved problems, so solving one twice can never count twice.
export const xpOf = (progress: Progress, problems: ProblemMeta[]) => solvedProblems(progress, problems).reduce((sum, item) => sum + xpFor[item.difficulty], 0);

// Level 2 starts at 50 XP, level 3 at 150, level 4 at 300. Each level needs 50 XP more than the one before.
const levelStart = (level: number) => 25 * level * (level - 1);
export function levelOf(xp: number) {
  let level = 1;
  while (levelStart(level + 1) <= xp) level++;
  const start = levelStart(level);
  const needed = levelStart(level + 1) - start;
  return { level, into: xp - start, needed, share: (xp - start) / needed };
}

// Today keeps the streak alive, and an unfinished today does not break it yet.
export function streakOf(activity: Record<string, number>, today: Date): number {
  let day = activity[dayKey(today)] ? today : addDays(today, -1);
  let streak = 0;
  while (activity[dayKey(day)]) { streak++; day = addDays(day, -1); }
  return streak;
}
export function longestStreak(activity: Record<string, number>): number {
  let best = 0;
  for (const key of Object.keys(activity)) {
    if (!activity[key]) continue;
    const [year, month, day] = key.split('-').map(Number);
    best = Math.max(best, streakOf(activity, new Date(year, month - 1, day, 12)));
  }
  return best;
}
