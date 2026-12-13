'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, CalendarCheck, CircleCheck, Flame } from 'lucide-react';
import { Heatmap } from '../components/Heatmap';
import { DifficultyPill, StatusIcon, TopicTag, useProblems } from '../components/Problems';
import { SolvedRing } from '../components/SolvedRing';
import { problemOfTheDay } from '../lib/daily';
import { dayKey, longestStreak, statusOf, streakOf } from '../lib/progress';
import { useProgress, useReady } from '../lib/store';
import { levels } from '../problems/levels';

const greeting = (hour: number) => hour < 5 ? 'Good night' : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

export function Dashboard() {
  const problems = useProblems();
  const progress = useProgress();
  const ready = useReady();
  const now = new Date();
  const unsolved = problems.filter(item => statusOf(progress, item.slug) !== 'solved');
  const last = problems.find(item => item.slug === progress.last);
  const resume = last && statusOf(progress, last.slug) !== 'solved' ? last : undefined;
  const next = unsolved.filter(item => item !== resume).slice(0, 3);
  const target = resume ?? unsolved[0];
  const daily = ready ? problemOfTheDay(now, problems) : undefined;
  const streak = ready ? streakOf(progress.activity, now) : 0;
  const solvedToday = ready && Boolean(progress.activity[dayKey(now)]);

  // Links into the old single-page site still work: /#lesson/... now lives in the library.
  const [redirecting, setRedirecting] = useState(false);
  useEffect(() => {
    const [page, id] = location.hash.slice(1).split('/');
    if (!['lesson', 'learn', 'notes', 'projects', 'project', 'tutorials', 'practice', 'watch'].includes(page)) return;
    setRedirecting(true);
    location.replace(page === 'watch' && id ? '/learn/' + id : '/learn/library' + location.hash);
  }, []);
  if (redirecting) return null;

  return <main className="relative mx-auto max-w-[1120px] px-4 py-6 lg:px-6 lg:py-8">
    <div aria-hidden="true" className="pointer-events-none absolute -top-10 left-0 h-64 w-full max-w-xl rounded-full bg-accent opacity-[.07] blur-[90px]" />
    <section className="relative flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
      <div><h1 className="page-title">{ready ? greeting(now.getHours()) : 'Welcome'}{progress.name && `, ${progress.name}`}</h1>
        <p className="mt-2 text-soft">{resume ? <>Continue where you left off: <span className="font-medium text-ink">{resume.title}</span></> : target ? <>Your next problem: <span className="font-medium text-ink">{target.title}</span></> : 'You solved every problem. Try one again from memory.'}</p></div>
      <Link href={target ? '/problems/' + target.slug : '/problems'} className="btn btn-primary min-h-11 px-5">{resume ? 'Continue' : target ? 'Start solving' : 'See all problems'}<ArrowRight size={16} aria-hidden="true" /></Link>
    </section>

    <div className="relative mt-8 grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <section className="card p-5" aria-labelledby="solved-title"><h2 id="solved-title" className="section-title mb-5">Solved</h2><SolvedRing /></section>
      <section className="card p-5" aria-labelledby="streak-title">
        <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1"><h2 id="streak-title" className="section-title flex items-center gap-2"><Flame size={20} aria-hidden="true" className={streak ? 'fill-warn/30 text-warn' : 'text-mute'} />{streak} day streak</h2>
          <span className="ml-auto text-xs text-soft">Best: {longestStreak(progress.activity)}</span></div>
        <Heatmap />
        <p className="mt-3 flex items-center gap-1.5 text-soft">{solvedToday ? <><CircleCheck size={16} className="text-ok" aria-hidden="true" />You solved a problem today.</> : 'Solve any problem today to keep your streak going.'}</p>
      </section>
    </div>

    <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <section className="card flex flex-col p-5" aria-labelledby="daily-title">
        <h2 id="daily-title" className="section-title flex items-center gap-2"><CalendarCheck size={19} className="text-accent-ink" aria-hidden="true" />Problem of the day</h2>
        {daily && <><p className="mt-4 text-base font-semibold">{daily.id}. {daily.title}</p>
          <div className="mb-5 mt-2 flex flex-wrap gap-1.5"><DifficultyPill difficulty={daily.difficulty} />{daily.topics.map(topic => <TopicTag key={topic} topic={topic} />)}</div>
          <Link href={'/problems/' + daily.slug} className="btn mt-auto self-start">{statusOf(progress, daily.slug) === 'solved' ? <><CircleCheck size={16} className="text-ok" aria-hidden="true" />Solved</> : 'Solve it'}</Link></>}
      </section>
      <section className="card p-5" aria-labelledby="next-title">
        <div className="mb-2 flex items-center justify-between"><h2 id="next-title" className="section-title">Recommended next</h2><Link href="/roadmap" className="font-medium text-accent-ink hover:underline">Roadmap</Link></div>
        {next.length ? <ul className="-mx-2">{next.map(item => <li key={item.slug}><Link href={'/problems/' + item.slug} className="flex items-center gap-3 rounded-ctl px-2 py-2.5 transition-colors duration-150 hover:bg-raised">
          <StatusIcon status={statusOf(progress, item.slug)} /><span className="min-w-0 flex-1"><span className="block truncate font-medium">{item.title}</span><span className="block truncate text-xs text-soft">{levels[item.level - 1].title}</span></span><DifficultyPill difficulty={item.difficulty} /></Link></li>)}</ul>
          : <p className="text-soft">Nothing left to recommend.</p>}
      </section>
    </div>
  </main>;
}
