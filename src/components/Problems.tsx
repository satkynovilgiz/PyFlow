'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { CircleCheck, CircleDashed, CircleDotDashed } from 'lucide-react';
import type { Difficulty, ProblemMeta } from '../problems/types';
import type { Status } from '../lib/progress';

const Context = createContext<ProblemMeta[]>([]);
export function ProblemsProvider({ problems, children }: { problems: ProblemMeta[]; children: ReactNode }) {
  return <Context value={problems}>{children}</Context>;
}
export const useProblems = () => useContext(Context);

export const difficultyColor: Record<Difficulty, string> = { Easy: 'var(--ok)', Medium: 'var(--warn)', Hard: 'var(--bad)', Expert: 'var(--expert)' };
export function DifficultyPill({ difficulty }: { difficulty: Difficulty }) {
  const color = difficultyColor[difficulty];
  return <span className="pill" style={{ color, background: `color-mix(in srgb, ${color} 14%, transparent)` }}>{difficulty}</span>;
}
export const TopicTag = ({ topic }: { topic: string }) => <span className="pill border border-line text-soft">{topic}</span>;

export function StatusIcon({ status }: { status: Status }) {
  if (status === 'solved') return <CircleCheck size={18} className="text-ok" aria-label="Solved" />;
  if (status === 'attempted') return <CircleDotDashed size={18} className="text-warn" aria-label="Attempted" />;
  return <CircleDashed size={18} className="text-mute" aria-label="Not started" />;
}
