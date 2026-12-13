'use client';

import Link from 'next/link';
import { ArrowRight, CircleCheck, Play } from 'lucide-react';
import { walkthroughs } from '../../content/walkthroughs';
import { LanguageSwitch } from '../learn/LanguageSwitch';
import { useLanguage } from '../learn/use-language';
import { useProgress } from '../lib/store';

export function LearnPage() {
  const language = useLanguage();
  const ru = language === 'ru';
  const { lessons } = useProgress();
  return <main className="mx-auto max-w-[1120px] px-4 py-6 lg:px-6 lg:py-8">
    <div className="flex items-start justify-between gap-4"><div><h1 className="page-title">{ru ? 'Обучение' : 'Learn'}</h1>
      <p className="mt-2 max-w-[60ch] text-soft">{ru ? 'Короткие анимации, которые показывают работу Python шаг за шагом. После каждой решите похожую задачу.' : 'Short animations that show Python working line by line. After each one, solve a problem that uses the same idea.'}</p></div><LanguageSwitch /></div>
    <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{walkthroughs.map((item, index) => <li key={item.id}>
      <Link href={'/learn/' + item.id} className="card group flex h-full flex-col p-4 transition-colors duration-150 hover:border-accent">
        <span className="mb-3 flex items-center justify-between"><span className="font-mono text-xs text-soft">{String(index + 1).padStart(2, '0')}</span>
          {lessons.includes(item.id) ? <CircleCheck size={18} className="text-ok" aria-label={ru ? 'Пройдено' : 'Completed'} /> : <Play size={16} className="text-mute transition-colors group-hover:text-accent-ink" aria-hidden="true" />}</span>
        <h2 className="text-base font-semibold">{item.title[language]}</h2><p className="mt-1 text-soft">{item.summary[language]}</p></Link></li>)}</ol>
    <Link href="/learn/library" className="card mt-6 flex items-center gap-4 p-4 transition-colors duration-150 hover:border-accent">
      <span className="flex-1"><span className="block text-base font-semibold">{ru ? 'Полный курс' : 'The full course'}</span><span className="text-soft">{ru ? '41 урок, карточки-заметки, видео и проекты.' : '41 written lessons, note cards, videos and projects.'}</span></span><ArrowRight size={18} className="text-soft" aria-hidden="true" /></Link>
  </main>;
}
