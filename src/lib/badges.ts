import type { ProblemMeta } from '../problems/types.ts';
import { dayKey, keptSubmissions, levelOf, longestStreak, solvedProblems, xpOf, type Progress, type Submission } from './progress.ts';

export type Badge = { id: string; title: string; description: string; icon: string; earned: (progress: Progress, problems: ProblemMeta[]) => boolean };
export type Reward = { xp: number; levelUp: number | null; badges: Badge[] };

const solved = (count: number, difficulty?: string) => (progress: Progress, problems: ProblemMeta[]) =>
  solvedProblems(progress, problems).filter(item => !difficulty || item.difficulty === difficulty).length >= count;

export const badges: Badge[] = [
  { id: 'first-solve', title: 'First Solve', description: 'Solve your first problem', icon: '🎯', earned: solved(1) },
  { id: 'ten-easy', title: '10 Easy', description: 'Solve 10 Easy problems', icon: '🌱', earned: solved(10, 'Easy') },
  { id: 'first-medium', title: 'First Medium', description: 'Solve a Medium problem', icon: '🧗', earned: solved(1, 'Medium') },
  { id: 'ten-medium', title: '10 Medium', description: 'Solve 10 Medium problems', icon: '⚡', earned: solved(10, 'Medium') },
  { id: 'first-hard', title: 'First Hard', description: 'Solve a Hard problem', icon: '🔥', earned: solved(1, 'Hard') },
  { id: 'first-expert', title: 'First Expert', description: 'Solve an Expert problem', icon: '👑', earned: solved(1, 'Expert') },
  { id: 'streak-3', title: '3-Day Streak', description: 'Solve something 3 days in a row', icon: '📅', earned: progress => longestStreak(progress.activity) >= 3 },
  { id: 'streak-7', title: '7-Day Streak', description: 'Solve something 7 days in a row', icon: '🚀', earned: progress => longestStreak(progress.activity) >= 7 },
  { id: 'halfway', title: 'Halfway', description: 'Solve half of all problems', icon: '⛰️', earned: (progress, problems) => solvedProblems(progress, problems).length * 2 >= problems.length },
  { id: 'complete', title: 'Completionist', description: 'Solve every problem', icon: '🏆', earned: (progress, problems) => solvedProblems(progress, problems).length === problems.length },
];

// Every submission goes through here, so attempts, streaks, XP and badges always agree.
export function recordSubmission(progress: Progress, slug: string, submission: Submission, problems: ProblemMeta[]): { progress: Progress; reward: Reward } {
  const record = progress.problems[slug] ?? { tries: 0, submissions: [] };
  const accepted = submission.verdict === 'accepted';
  const today = dayKey(new Date(submission.at));
  const next: Progress = {
    ...progress,
    problems: { ...progress.problems, [slug]: {
      ...record, tries: record.tries + 1, submissions: [submission, ...record.submissions].slice(0, keptSubmissions),
      ...(accepted && { solvedAt: record.solvedAt ?? submission.at }),
    } },
    activity: accepted ? { ...progress.activity, [today]: (progress.activity[today] ?? 0) + 1 } : progress.activity,
  };
  const earned = badges.filter(badge => !next.badges[badge.id] && badge.earned(next, problems));
  next.badges = { ...next.badges, ...Object.fromEntries(earned.map(badge => [badge.id, submission.at])) };
  const before = xpOf(progress, problems);
  const after = xpOf(next, problems);
  const level = levelOf(after).level;
  return { progress: next, reward: { xp: after - before, levelUp: level > levelOf(before).level ? level : null, badges: earned } };
}
