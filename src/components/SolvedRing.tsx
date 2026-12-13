'use client';

import { difficulties } from '../problems/types';
import { solvedProblems } from '../lib/progress';
import { useProgress } from '../lib/store';
import { difficultyColor, useProblems } from './Problems';

export function SolvedRing() {
  const problems = useProblems();
  const solved = solvedProblems(useProgress(), problems);
  const size = 132;
  const radius = 58;
  const length = 2 * Math.PI * radius;
  const gap = 5;
  const groups = difficulties.map(difficulty => ({ difficulty, total: problems.filter(item => item.difficulty === difficulty).length, done: solved.filter(item => item.difficulty === difficulty).length })).filter(group => group.total);
  // Each difficulty owns a part of the circle as long as its share of the problems, and fills it as you solve.
  let offset = 0;
  const arcs = groups.map(group => {
    const arc = { ...group, start: offset, span: group.total / problems.length * length - gap };
    offset += arc.span + gap;
    return arc;
  });
  return <div className="flex flex-wrap items-center gap-6">
    <div className="relative mx-auto shrink-0 sm:mx-0" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">{arcs.map(({ difficulty, total, done, start, span }) => <g key={difficulty} fill="none" strokeWidth="7" strokeLinecap="round" stroke={difficultyColor[difficulty]}>
        <circle cx={size / 2} cy={size / 2} r={radius} opacity=".2" strokeDasharray={`${span} ${length}`} strokeDashoffset={-start} />
        {done > 0 && <circle cx={size / 2} cy={size / 2} r={radius} strokeDasharray={`${span * done / total} ${length}`} strokeDashoffset={-start} className="transition-[stroke-dasharray] duration-500" />}
      </g>)}</svg>
      <div className="absolute inset-0 grid place-content-center text-center"><span className="text-[28px] font-bold leading-none">{solved.length}</span><span className="mt-1 text-xs text-soft">of {problems.length} solved</span></div>
    </div>
    <ul className="grid min-w-[150px] flex-1 gap-2">{groups.map(({ difficulty, done, total }) => <li key={difficulty} className="flex items-center gap-2 rounded-ctl bg-raised px-3 py-1.5">
      <span className="size-2 rounded-full" style={{ background: difficultyColor[difficulty] }} /><span className="flex-1 font-medium">{difficulty}</span><span className="tabular-nums"><b className="font-semibold">{done}</b><span className="text-soft">/{total}</span></span></li>)}</ul>
  </div>;
}
