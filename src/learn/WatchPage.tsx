'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { walkthroughs, type Walkthrough } from '../../content/walkthroughs';
import { translate } from '../../content/i18n';
import { DifficultyPill, StatusIcon, useProblems } from '../components/Problems';
import { statusOf } from '../lib/progress';
import { finishLesson, useProgress } from '../lib/store';
import { CodeWalkthrough } from './CodeWalkthrough';
import { LanguageSwitch } from './LanguageSwitch';
import { Playground } from './Playground';
import { practiceLinks } from './practice-links';
import { useLanguage } from './use-language';

export function WatchPage({ walkthrough }: { walkthrough: Walkthrough }) {
  const language = useLanguage();
  const ru = language === 'ru';
  const progress = useProgress();
  const problems = useProblems();
  const [code, setCode] = useState(walkthrough.code);
  const index = walkthroughs.indexOf(walkthroughs.find(item => item.id === walkthrough.id) ?? walkthroughs[0]);
  const next = walkthroughs[index + 1];
  const done = progress.lessons.includes(walkthrough.id);
  const related = practiceLinks[walkthrough.id].flatMap(slug => problems.filter(item => item.slug === slug));
  useEffect(() => {
    document.documentElement.lang = language;
    return () => { document.documentElement.lang = 'en'; };
  }, [language]);

  return <main className="mx-auto max-w-[860px] px-4 py-6 lg:py-8">
    <div className="mb-5 flex items-center justify-between"><Link href="/learn" className="flex items-center gap-1.5 text-soft hover:text-ink"><ArrowLeft size={16} aria-hidden="true" />{ru ? 'Все уроки' : 'All lessons'}</Link><LanguageSwitch /></div>
    <h1 className="page-title">{index + 1}. {walkthrough.title[language]}</h1>
    <p className="mb-5 mt-2 text-soft">{walkthrough.summary[language]}</p>
    <div className="library">
      <CodeWalkthrough walkthrough={walkthrough} language={language} />
      <h2 className="mt-8">{ru ? 'Попробуйте сами' : 'Try it yourself'}</h2>
      <Playground language={language} initial={walkthrough.code} code={code} update={setCode} />
    </div>
    <section className="mt-8" aria-labelledby="practice-title">
      <h2 id="practice-title" className="section-title mb-3">{ru ? 'Закрепите на практике' : 'Practice this'}</h2>
      <ul className="card divide-y divide-line overflow-hidden">{related.map(item => <li key={item.slug}>
        <Link href={'/problems/' + item.slug} onClick={() => finishLesson(walkthrough.id)} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-raised">
          <StatusIcon status={statusOf(progress, item.slug)} /><span className="flex-1 font-medium">{item.title}</span><DifficultyPill difficulty={item.difficulty} /></Link></li>)}</ul>
    </section>
    <div className="mt-6 flex flex-wrap gap-2">
      <button type="button" className={done ? 'btn' : 'btn btn-primary'} disabled={done} onClick={() => finishLesson(walkthrough.id)}><Check size={16} aria-hidden="true" />{done ? (ru ? 'Пройдено' : 'Completed') : (ru ? 'Отметить пройденным' : 'Mark as completed')}</button>
      <Link className="btn" href={'/learn/library#practice/' + walkthrough.id}>{ru ? 'Короткие задания' : 'Short exercises'}</Link>
      <Link className="btn" href={'/learn/library#lesson/' + walkthrough.lesson}>{translate(language, 'Read the lesson')}</Link>
      {next && <Link className="btn sm:ml-auto" href={'/learn/' + next.id}>{next.title[language]}<ArrowRight size={16} aria-hidden="true" /></Link>}
    </div>
  </main>;
}
