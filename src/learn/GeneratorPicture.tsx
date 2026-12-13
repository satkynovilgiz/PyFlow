import { useState } from 'react';
import { logLines, nextLogMatch } from '../../content/lessons';
import type { Language } from '../../content/i18n';

const initial = { start: 0, end: 0, value: undefined as string | undefined, requests: 0 };

export function GeneratorPicture({ language }: { language: Language }) {
  const ru = language === 'ru';
  const [state, setState] = useState(initial);
  function advance() {
    setState(previous => ({
      start: previous.end,
      ...nextLogMatch(logLines, previous.end),
      requests: previous.requests + 1,
    }));
  }
  const first = nextLogMatch(logLines, 0);
  const second = nextLogMatch(logLines, first.end);

  return <figure className="learning-picture">
    <figcaption><strong>{ru ? 'Журнал по строкам' : 'Read the log one match at a time'}</strong>
      <span>{ru ? 'Потребитель (consumer) запрашивает следующее совпадение. После yield генератор останавливается на этой строке.' : 'The consumer asks for the next match. After yield, the generator pauses on that line.'}</span>
    </figcaption>
    <ol className="log-trace">{logLines.map((line, index) => {
      const recent = index >= state.start && index < state.end;
      const status = index < state.start ? (ru ? 'прочитана раньше' : 'read earlier')
        : recent ? (index === state.end - 1 && state.value ? 'yield' : (ru ? 'прочитана сейчас' : 'read this step'))
        : (ru ? 'не прочитана' : 'unread');
      return <li key={line} data-recent={recent}><code>{line}</code><span>{status}</span></li>;
    })}</ol>
    <p aria-live="polite">{ru ? 'Полученное значение' : 'Yielded value'} <code>{state.value ?? '—'}</code> · {ru ? 'Осталось строк' : 'Unread lines'} {logLines.length - state.end}</p>
    <div className="picture-controls">
      <button type="button" className="button solid" disabled={state.requests >= 2} onClick={advance}>{ru ? 'Запросить следующее совпадение' : 'Request the next match'}</button>
      <button type="button" className="button secondary" onClick={() => setState(initial)}>{ru ? 'Сначала' : 'Start over'}</button>
    </div>
    <details className="reveal">
      <summary>{ru ? 'Посмотреть шаги без запуска' : 'Read the steps without running them'}</summary>
      <ol>
        <li>{ru ? 'Строки 1–3 дают' : 'Lines 1–3 yield'} <code>{first.value}</code>.</li>
        <li>{ru ? 'Строки 4–5 дают' : 'Lines 4–5 yield'} <code>{second.value}</code>.</li>
        <li>{ru ? 'Строка 6 остаётся непрочитанной. После пяти строк потребитель получил оба совпадения.' : 'Line 6 stays unread. The consumer has both matches after five lines.'}</li>
      </ol>
    </details>
  </figure>;
}
