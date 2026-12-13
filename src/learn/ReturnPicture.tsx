import { useState } from 'react';
import { returnExamples } from '../../content/return-examples';
import type { Language } from '../../content/i18n';

export function ReturnPicture({ language }: { language: Language }) {
  const ru = language === 'ru';
  const [mode, setMode] = useState(0);
  const [step, setStep] = useState(0);
  const example = returnExamples[mode];
  const last = example.extra ? 3 : 2;
  const printed = (example.id === 'print' && step >= 1) || (example.id === 'both' && step === 3);
  const pending = ru ? 'пока нет' : 'not set yet';
  const screen = printed ? '12' : (ru ? 'пусто' : 'empty');
  const event = [
    ru ? 'Начните с вызова compute().' : 'Start with the call to compute().',
    example.id === 'print'
      ? (ru ? 'Функция выполняет print(12).' : 'The function executes print(12).')
      : (ru ? 'Функция передаёт число 12 вызывающему коду.' : 'The function sends 12 back to the caller.'),
    ru ? `Вызывающий код присваивает result значение ${example.value}.` : `The caller assigns ${example.value} to result.`,
    ru ? 'Внешний print(result) выводит число 12.' : 'The outer print(result) displays 12.',
  ][step];

  return <figure className="learning-picture">
    <figcaption><strong>{ru ? 'Куда попадает число 12?' : 'Where does 12 go?'}</strong><span>{ru ? 'Следите отдельно за result и за тем, что появляется на экране.' : 'Watch result and the screen separately as you step through each call.'}</span></figcaption>
    <div className="picture-controls" role="group" aria-label={ru ? 'Вариант функции' : 'Function example'}>
      {returnExamples.map((item, index) => <button key={item.id} type="button" className="button secondary" aria-pressed={mode === index}
        onClick={() => { setMode(index); setStep(0); }}>
        {index < 2 ? item.body : (ru ? 'Вернуть, затем напечатать' : 'Return, then print')}
      </button>)}
    </div>
    <div className="return-panels" aria-live="polite">
      <div data-active={step === 1}><strong>{ru ? 'Функция' : 'Function'}</strong><pre><code>{'def compute():\n    ' + example.body}</code></pre></div>
      <div data-active={step === 2 || step === 3}><strong>{ru ? 'Вызывающий код' : 'Caller'}</strong><pre><code>{'result = compute()' + example.extra}</code></pre><p><code>result</code> = <code>{step >= 2 ? example.value : pending}</code></p></div>
      <div data-active={printed && (step === 1 || step === 3)}><strong>{ru ? 'Экран' : 'Output area'}</strong><pre><code>{screen}</code></pre></div>
    </div>
    <p aria-live="polite">{event}</p>
    {step === last && <p>{example[language]}</p>}
    <div className="picture-controls">
      <button type="button" className="button solid" disabled={step === last} onClick={() => setStep(step + 1)}>{ru ? 'Следующий шаг' : 'Next step'}</button>
      <button type="button" className="button secondary" onClick={() => setStep(0)}>{ru ? 'Сначала' : 'Start over'}</button>
    </div>
  </figure>;
}
