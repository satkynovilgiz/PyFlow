'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Play, Square } from 'lucide-react';
import type { NoteCard } from '../content/note-cards';
import { translate, type Language } from '../content/i18n';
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

export function NotebookPage({ number, title, goal, cards, language, onTry, children }: {
  number: number; title: string; goal: string; cards: NoteCard[]; language: Language; onTry: (code: string) => void; children: ReactNode;
}) {
  const ru = language === 'ru';
  return <div className="notebook-page">
    <p className="notebook-header"><span>{ru ? 'Конспект по Python' : 'Python Handwritten Notes'}</span><span>PyFlow</span></p>
    <h1><span>{number}. {title}</span></h1>
    <p className="notebook-goal">{goal}</p>
    {cards.map((card, index) => <Card key={card.title.en} card={card} number={index + 1} language={language} onTry={onTry} />)}
    <div className="notebook-rest">{children}</div>
  </div>;
}
