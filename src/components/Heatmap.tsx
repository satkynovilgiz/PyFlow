'use client';

import { useState } from 'react';
import { addDays, dayKey } from '../lib/progress';
import { useProgress, useReady } from '../lib/store';

const weeks = 26;
const shade = (count: number) => count === 0 ? 'var(--raised)' : `color-mix(in srgb, var(--accent) ${count === 1 ? 40 : count < 4 ? 65 : 100}%, var(--surface))`;
const describe = (count: number, date: Date) => `${count === 0 ? 'No problems' : count === 1 ? '1 accepted solution' : count + ' accepted solutions'} on ${date.toLocaleDateString('en', { month: 'short', day: 'numeric' })}`;

export function Heatmap() {
  const { activity } = useProgress();
  const ready = useReady();
  const [shown, setShown] = useState<string | null>(null);
  if (!ready) return <div className="h-[142px]" />;
  const today = new Date();
  const start = addDays(today, -((weeks - 1) * 7 + today.getDay()));
  const days = Array.from({ length: weeks * 7 }, (_, index) => addDays(start, index)).filter(date => dayKey(date) <= dayKey(today));
  const active = days.filter(date => activity[dayKey(date)]).length;
  return <figure>
    <div role="img" aria-label={`Activity in the last 6 months: ${active} active days`} onMouseLeave={() => setShown(null)}>
      <div className="mb-1 grid text-[11px] text-soft" style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}>{Array.from({ length: weeks }, (_, week) => {
        const date = addDays(start, week * 7);
        const label = week < weeks - 1 && (week === 0 ? date.getDate() <= 14 : date.getMonth() !== addDays(date, -7).getMonth());
        return <span key={week} className="h-4 overflow-visible whitespace-nowrap">{label ? date.toLocaleDateString('en', { month: 'short' }) : ''}</span>;
      })}</div>
      <div className="grid grid-flow-col gap-[2px] sm:gap-[3px]" style={{ gridTemplateRows: 'repeat(7, auto)', gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}>{days.map(date => {
        const count = activity[dayKey(date)] ?? 0;
        return <span key={dayKey(date)} className="aspect-square rounded-[3px] hover:outline hover:outline-2 hover:outline-ink" style={{ background: shade(count) }} onMouseEnter={() => setShown(describe(count, date))} />;
      })}</div>
    </div>
    <figcaption className="mt-2 flex min-h-5 items-center justify-between gap-3 text-xs text-soft"><span>{shown ?? `${active} active ${active === 1 ? 'day' : 'days'} in 6 months`}</span>
      <span className="flex items-center gap-1" aria-hidden="true">Less {[0, 1, 2, 4].map(count => <span key={count} className="size-2.5 rounded-[3px]" style={{ background: shade(count) }} />)} More</span></figcaption>
  </figure>;
}
