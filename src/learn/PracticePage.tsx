'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Check, Square } from 'lucide-react';
import type { Exercise } from '../../content/exercises';
import type { Walkthrough } from '../../content/walkthroughs';
import { translate, type Language } from '../../content/i18n';
import { Playground } from './Playground';
import { askPython, stopPython, type PythonReply } from './python-runner';

function Results({ reply, exercise, language }: { reply: PythonReply; exercise: Exercise; language: Language }) {
  const ru = language === 'ru';
  if (reply.status !== 'graded') return <p className="grade-error">{translate(language, reply.text)}</p>;
  const where = (line?: number | null) => line ? (ru ? ` (строка ${line})` : ` (line ${line})`) : '';
  if (reply.failure) return <p className="grade-error"><code>{reply.failure.error}</code>{where(reply.failure.line)}</p>;
  const passed = reply.results.filter(result => result.passed).length;
  return <>
    <p><strong>{passed === reply.results.length ? (ru ? 'Все тесты пройдены. Задание решено!' : 'All tests passed. Exercise solved!')
      : (ru ? `Пройдено тестов: ${passed} из ${reply.results.length}` : `${passed} of ${reply.results.length} tests passed`)}</strong></p>
    <ul>{reply.results.map((result, index) => <li key={index}>
      <span role="img" aria-label={result.passed ? (ru ? 'Пройден' : 'Passed') : (ru ? 'Не пройден' : 'Failed')}>{result.passed ? '✅' : '❌'}</span> {ru ? 'Тест' : 'Test'} {index + 1}
      {!result.passed && <p><code>{exercise.tests[index].call}</code><br />{ru ? 'ожидалось' : 'expected'} <code>{exercise.tests[index].expected}</code>, {result.error
        ? <>{ru ? 'ошибка' : 'error'} <code>{result.error}</code>{where(result.line)}</> : <>{ru ? 'получено' : 'got'} <code>{result.actual}</code></>}</p>}
    </li>)}</ul>
  </>;
}

export function PracticePage({ walkthrough, exercises, exercise, language, code, solved, update, onSolved }: {
  walkthrough: Walkthrough; exercises: Exercise[]; exercise: Exercise; language: Language; code: string; solved: string[];
  update: (code: string) => void; onSolved: () => void;
}) {
  const ru = language === 'ru';
  const t = (text: string) => translate(language, text);
  const [reply, setReply] = useState<PythonReply | null>(null);
  const [checking, setChecking] = useState(false);
  const following = exercises[exercises.indexOf(exercise) + 1];
  const done = solved.includes(walkthrough.id + '/' + exercise.id);

  async function submit() {
    setChecking(true);
    setReply(null);
    const answer = await askPython({ source: code, tests: exercise.tests });
    setReply(answer);
    setChecking(false);
    if (answer.status === 'graded' && !answer.failure && answer.results.every(result => result.passed)) onSolved();
  }
  return <>
    <Link href={'/learn/' + walkthrough.id}>{walkthrough.title[language]}</Link>
    <h1>{exercise.title[language]}</h1>
    <nav className="exercise-tabs" aria-label={ru ? 'Задания' : 'Exercises'}>{exercises.map((item, index) =>
      <a key={item.id} href={`#practice/${walkthrough.id}/${item.id}`} aria-current={item === exercise ? 'page' : undefined}>
        {solved.includes(walkthrough.id + '/' + item.id) && <Check size={14} aria-label={ru ? 'Решено' : 'Solved'} />}{index + 1}. {item.title[language]}</a>)}</nav>
    <p className="lede">{exercise.prompt[language]}</p>
    <Playground initial={exercise.starter} code={code} language={language} update={next => { setReply(null); update(next); }} />
    <div className="exercise-actions">
      {checking ? <button type="button" className="button secondary" onClick={stopPython}><Square size={14} aria-hidden="true" /> {t('Stop')}</button>
        : <button type="button" className="button solid" onClick={submit}>{ru ? 'Проверить' : 'Submit'}</button>}
      {done && following && <a className="button secondary" href={`#practice/${walkthrough.id}/${following.id}`}>{ru ? 'Следующее задание' : 'Next exercise'}</a>}
      {done && <span className="stage-done">{ru ? 'Решено' : 'Solved'}</span>}
    </div>
    <div className="grade" role="status">{checking ? <p>{t('Running Python…')}</p> : reply && <Results reply={reply} exercise={exercise} language={language} />}</div>
    <details className="reveal"><summary>{t('Show hint')}</summary><p>{exercise.hint[language]}</p></details>
    <details className="reveal"><summary>{ru ? 'Показать решение' : 'Show solution'}</summary><pre>{exercise.solution}</pre></details>
  </>;
}
