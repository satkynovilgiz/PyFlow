'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { walkthroughs } from '../../content/walkthroughs';
import { statusOf } from '../lib/progress';
import { useProgress } from '../lib/store';
import { DifficultyPill, StatusIcon, useProblems } from './Problems';

export function CommandPalette({ open, close }: { open: boolean; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const problems = useProblems();
  const progress = useProgress();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const match = (text: string) => words.every(word => text.toLowerCase().includes(word));
  const results = [
    ...problems.filter(item => match([item.id, item.title, item.difficulty, ...item.topics].join(' '))).map(problem => ({ href: '/problems/' + problem.slug, title: `${problem.id}. ${problem.title}`, problem })),
    ...walkthroughs.filter(item => match([item.title.en, item.title.ru, item.summary.en, 'lesson'].join(' '))).map(item => ({ href: '/learn/' + item.id, title: item.title.en, problem: undefined })),
  ].slice(0, 30);

  useEffect(() => {
    if (open) { setQuery(''); setSelected(0); dialog.current?.showModal(); } else dialog.current?.close();
  }, [open]);
  function go(href: string) { close(); router.push(href); }
  function move(to: number) {
    const next = Math.max(0, Math.min(results.length - 1, to));
    setSelected(next);
    document.getElementById('search-result-' + next)?.scrollIntoView({ block: 'nearest' });
  }

  return <dialog ref={dialog} onClose={close} onClick={event => { if (event.target === event.currentTarget) close(); }} aria-label="Search problems and lessons"
    className="mx-auto mt-[12vh] w-[min(560px,calc(100%-32px))] rounded-card border border-line bg-surface p-0 text-ink shadow-card backdrop:bg-black/60">
    <div className="flex items-center gap-3 border-b border-line px-4"><Search size={17} className="text-soft" aria-hidden="true" />
      <input autoFocus value={query} onChange={event => { setQuery(event.target.value); setSelected(0); }} placeholder="Search problems, topics and lessons" aria-label="Search problems and lessons"
        role="combobox" aria-expanded="true" aria-controls="search-results" aria-activedescendant={results.length ? 'search-result-' + selected : undefined}
        className="h-12 flex-1 bg-transparent !outline-none placeholder:text-soft" onKeyDown={event => {
          if (event.key === 'ArrowDown') { event.preventDefault(); move(selected + 1); }
          else if (event.key === 'ArrowUp') { event.preventDefault(); move(selected - 1); }
          else if (event.key === 'Enter' && results[selected]) go(results[selected].href);
        }} /></div>
    <ul id="search-results" role="listbox" aria-label="Results" className="max-h-[50vh] overflow-auto p-2">
      {results.map((item, index) => <li key={item.href} id={'search-result-' + index} role="option" aria-selected={index === selected} onMouseMove={() => setSelected(index)} onClick={() => go(item.href)}
        className="flex cursor-pointer items-center gap-3 rounded-ctl px-3 py-2 aria-selected:bg-raised">
        {item.problem ? <StatusIcon status={statusOf(progress, item.problem.slug)} /> : <BookOpen size={18} className="text-accent-ink" aria-hidden="true" />}
        <span className="min-w-0 flex-1 truncate">{item.title}</span>{item.problem ? <DifficultyPill difficulty={item.problem.difficulty} /> : <span className="text-xs text-soft">Lesson</span>}</li>)}
      {!results.length && <li className="px-3 py-6 text-center text-soft">Nothing matches “{query}”.</li>}
    </ul>
  </dialog>;
}
