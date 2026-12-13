'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowDown, ArrowUp, Search, Shuffle, X } from 'lucide-react';
import { DifficultyPill, StatusIcon, TopicTag, useProblems } from '../components/Problems';
import { statusOf } from '../lib/progress';
import { useProgress } from '../lib/store';
import { difficulties, topics } from '../problems/types';

type Sort = { by: 'number' | 'difficulty'; up: boolean };

export function ProblemList() {
  const problems = useProblems();
  const progress = useProgress();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [topic, setTopic] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState<Sort>({ by: 'number', up: true });
  const shown = problems.filter(item => {
    const state = statusOf(progress, item.slug);
    return `${item.id} ${item.title}`.toLowerCase().includes(query.trim().toLowerCase()) && (!difficulty || item.difficulty === difficulty)
      && (!topic || item.topics.some(value => value === topic)) && (!status || (status === 'unsolved' ? state !== 'solved' : state === status));
  }).sort((a, b) => (sort.by === 'difficulty' && difficulties.indexOf(a.difficulty) - difficulties.indexOf(b.difficulty) || a.id - b.id) * (sort.up ? 1 : -1));
  const filtered = Boolean(query || difficulty || topic || status);
  const used = topics.filter(value => problems.some(item => item.topics.includes(value)));
  const toggle = (by: Sort['by']) => setSort(current => ({ by, up: current.by === by ? !current.up : true }));
  const arrow = (by: Sort['by']) => sort.by === by && (sort.up ? <ArrowUp size={13} aria-hidden="true" /> : <ArrowDown size={13} aria-hidden="true" />);
  const ariaSort = (by: Sort['by']) => sort.by === by ? (sort.up ? 'ascending' : 'descending') : 'none';
  const attempts = (slug: string) => progress.problems[slug]?.tries ?? 0;

  return <main className="mx-auto max-w-[1120px] px-4 py-6 lg:px-6 lg:py-8">
    <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="page-title">Problems</h1>
      <button type="button" className="btn" disabled={!shown.length} onClick={() => router.push('/problems/' + shown[Math.floor(Math.random() * shown.length)].slug)}><Shuffle size={16} aria-hidden="true" />Pick random</button></div>
    <div className="mt-5 grid grid-cols-2 gap-2 md:flex">
      <label className="relative col-span-2 md:flex-1"><span className="sr-only">Search by title</span><Search size={16} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-soft" />
        <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search by title or number" className="field w-full pl-9" /></label>
      <select aria-label="Difficulty" value={difficulty} onChange={event => setDifficulty(event.target.value)} className="field"><option value="">All difficulties</option>{difficulties.map(value => <option key={value}>{value}</option>)}</select>
      <select aria-label="Topic" value={topic} onChange={event => setTopic(event.target.value)} className="field"><option value="">All topics</option>{used.map(value => <option key={value}>{value}</option>)}</select>
      <select aria-label="Status" value={status} onChange={event => setStatus(event.target.value)} className="field"><option value="">Any status</option><option value="solved">Solved</option><option value="attempted">Attempted</option><option value="unsolved">Unsolved</option></select>
      <button type="button" className="btn md:hidden" onClick={() => toggle('difficulty')}>Sort by difficulty {arrow('difficulty')}</button>
    </div>
    <div className="mb-2 mt-4 flex min-h-7 items-center gap-3 text-soft" role="status">{shown.length} {shown.length === 1 ? 'problem' : 'problems'}
      {filtered && <button type="button" className="flex items-center gap-1 font-medium text-accent-ink hover:underline" onClick={() => { setQuery(''); setDifficulty(''); setTopic(''); setStatus(''); }}><X size={14} aria-hidden="true" />Clear filters</button>}</div>

    {shown.length > 0 && <div className="card hidden overflow-hidden md:block"><table className="w-full text-left">
      <thead className="border-b border-line text-xs text-soft"><tr className="[&>th]:px-4 [&>th]:py-2.5 [&>th]:font-medium">
        <th scope="col" className="w-14"><span className="sr-only">Status</span></th>
        <th scope="col" className="w-16" aria-sort={ariaSort('number')}><button type="button" className="flex items-center gap-1 hover:text-ink" onClick={() => toggle('number')}># {arrow('number')}</button></th>
        <th scope="col">Title</th><th scope="col" className="w-28" aria-sort={ariaSort('difficulty')}><button type="button" className="flex items-center gap-1 hover:text-ink" onClick={() => toggle('difficulty')}>Difficulty {arrow('difficulty')}</button></th>
        <th scope="col">Topics</th><th scope="col" className="w-32 text-right">Your attempts</th></tr></thead>
      <tbody>{shown.map(item => <tr key={item.slug} className="relative border-b border-line transition-colors duration-150 last:border-0 hover:bg-raised [&>td]:px-4 [&>td]:py-2.5">
        <td><StatusIcon status={statusOf(progress, item.slug)} /></td><td className="tabular-nums text-soft">{item.id}</td>
        <td><Link href={'/problems/' + item.slug} className="font-medium after:absolute after:inset-0">{item.title}</Link></td><td><DifficultyPill difficulty={item.difficulty} /></td>
        <td><span className="flex flex-wrap gap-1.5">{item.topics.map(value => <TopicTag key={value} topic={value} />)}</span></td><td className="text-right tabular-nums text-soft">{attempts(item.slug) || '–'}</td></tr>)}</tbody>
    </table></div>}
    <ul className="grid gap-2 md:hidden">{shown.map(item => <li key={item.slug}><Link href={'/problems/' + item.slug} className="card flex items-start gap-3 p-3.5 active:bg-raised">
      <span className="mt-0.5"><StatusIcon status={statusOf(progress, item.slug)} /></span><span className="min-w-0 flex-1"><span className="block font-medium">{item.id}. {item.title}</span>
        <span className="mt-1 block text-xs text-soft">{item.topics.join(' · ')}{attempts(item.slug) > 0 && ` · ${attempts(item.slug)} ${attempts(item.slug) === 1 ? 'attempt' : 'attempts'}`}</span></span><DifficultyPill difficulty={item.difficulty} /></Link></li>)}</ul>
    {!shown.length && <p className="card p-8 text-center text-soft">No problems match these filters.</p>}
  </main>;
}
