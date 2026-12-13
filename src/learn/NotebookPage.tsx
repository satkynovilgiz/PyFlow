'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Play, Square } from 'lucide-react';
import type { NoteCard } from '../../content/note-cards';
import { translate, type Language } from '../../content/i18n';
import { askPython, stopPython } from './python-runner';

const cardsPerPage = 2;

function Card({ card, number, language, onTry }: { card: NoteCard; number: number; language: Language; onTry: (code: string) => void }) {
  const ru = language === 'ru';
  const t = (text: string) => translate(language, text);
  const [result, setResult] = useState<{ text: string; failed: boolean } | null>(null);
  const [running, setRunning] = useState(false);
  const size = card.code.match(/^n = (\d+)$/m)?.[1];
  async function run() {
    setRunning(true);
    const reply = await askPython({ source: card.code });
    if (reply.status !== 'graded') setResult({ text: reply.status === 'message' ? t(reply.text) : reply.text, failed: reply.status !== 'output' });
    setRunning(false);
  }
  return <article className="note-card">
    <h3>{number}. {card.title[language]}</h3>
    <p className="note-line"><strong>{ru ? 'Заметка:' : 'Note:'}</strong> {card.note[language]}</p>
    <div className="note-boxes">
      <div className="note-code"><h4>{ru ? 'Код Python' : 'Python Code'}</h4><pre>{card.code}</pre></div>
      <div className="note-output"><h4>{t('Output')}{size && ` (n = ${size})`}</h4>
        <pre aria-live="polite" data-failed={result?.failed}>{running ? t('Running Python…') : result?.text ?? card.output}</pre></div>
    </div>
    <p className="note-actions">
      {running ? <button type="button" onClick={stopPython}><Square size={12} aria-hidden="true" /> {t('Stop')}</button>
        : <button type="button" aria-label={`${t('Run')}: ${card.title[language]}`} onClick={run}><Play size={12} aria-hidden="true" /> {t('Run')}</button>}
      <button type="button" className="note-try" aria-label={`${ru ? 'Попробовать' : 'Try it'}: ${card.title[language]}`} onClick={() => onTry(card.code)}>{ru ? 'Попробовать' : 'Try it'}</button>
    </p>
  </article>;
}

function CardPages({ cards, language, onTry }: { cards: NoteCard[]; language: Language; onTry: (code: string) => void }) {
  const ru = language === 'ru';
  const [page, setPage] = useState(0);
  const [height, setHeight] = useState<number>();
  const strip = useRef<HTMLDivElement>(null);
  const count = Math.ceil(cards.length / cardsPerPage);

  // Pages differ in height, so the strip follows the one on screen instead of leaving a gap.
  useEffect(() => {
    const current = strip.current?.children[page];
    if (!(current instanceof HTMLElement)) return;
    const observer = new ResizeObserver(() => setHeight(current.offsetHeight));
    observer.observe(current);
    return () => observer.disconnect();
  }, [page]);
  function turn(next: number) {
    const element = strip.current;
    if (!element) return;
    // The dots sit below the cards, so bring the top of the new page back into view.
    const top = element.getBoundingClientRect().top - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    if (top < 0) window.scrollBy({ top, behavior: 'instant' });
    element.scrollTo({ left: next * element.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  return <section aria-label={ru ? 'Примеры' : 'Examples'}>
    <div className="note-pages" ref={strip} style={{ height }} onScroll={event => setPage(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))}>
      {Array.from({ length: count }, (_, index) => <div className="note-sheet" key={index} role="group" inert={index !== page} aria-label={ru ? `Страница ${index + 1} из ${count}` : `Page ${index + 1} of ${count}`}>
        {cards.slice(index * cardsPerPage, (index + 1) * cardsPerPage).map((card, i) =>
          <Card key={card.title.en} card={card} number={index * cardsPerPage + i + 1} language={language} onTry={onTry} />)}
      </div>)}
    </div>
    {count > 1 && <nav className="note-dots" aria-label={ru ? 'Страницы конспекта' : 'Note pages'}>
      <button type="button" aria-label={ru ? 'Предыдущая страница' : 'Previous page'} disabled={page === 0} onClick={() => turn(page - 1)}><ChevronLeft size={18} aria-hidden="true" /></button>
      {Array.from({ length: count }, (_, index) => <button key={index} type="button" className="note-dot" aria-current={index === page ? 'page' : undefined}
        aria-label={ru ? `Страница ${index + 1}` : `Page ${index + 1}`} onClick={() => turn(index)} />)}
      <button type="button" aria-label={ru ? 'Следующая страница' : 'Next page'} disabled={page === count - 1} onClick={() => turn(page + 1)}><ChevronRight size={18} aria-hidden="true" /></button>
    </nav>}
  </section>;
}

export function NotebookPage({ number, title, goal, cards, language, onTry, children }: {
  number: number; title: string; goal: string; cards: NoteCard[]; language: Language; onTry: (code: string) => void; children: ReactNode;
}) {
  const ru = language === 'ru';
  return <div className="notebook-page">
    <p className="notebook-header"><span>{ru ? 'Конспект по Python' : 'Python Handwritten Notes'}</span><span>PyFlow</span></p>
    <h1><span>{number}. {title}</span></h1>
    <p className="notebook-goal">{goal}</p>
    {cards.length > 0 && <CardPages cards={cards} language={language} onTry={onTry} />}
    <div className="notebook-rest">{children}</div>
  </div>;
}
