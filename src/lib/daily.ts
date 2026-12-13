import type { ProblemMeta } from '../problems/types.ts';

const gcd = (a: number, b: number): number => b ? gcd(b, a % b) : a;

// The same calendar date gives everyone the same problem. A step that shares no factor with the
// number of problems visits every problem once before any of them repeats.
export function problemOfTheDay(date: Date, problems: ProblemMeta[]): ProblemMeta {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
  let step = Math.max(1, Math.floor(problems.length * 0.62));
  while (gcd(step, problems.length) !== 1) step++;
  return problems[day * step % problems.length];
}
