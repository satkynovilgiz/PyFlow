'use client';

import { useState } from 'react';
import type { Language } from '../../content/i18n';

export function LoopPicture({ language, code }: { language: Language; code: string }) {
  const ru = language === 'ru';
  const [step, setStep] = useState(0);
  const [prediction, setPrediction] = useState('');
  const expenses = [12, 8, 5];
  const total = expenses.slice(0, step).reduce((sum, cost) => sum + cost, 0);
  const current = expenses[step - 1];

  return <figure className="learning-picture">
    <figcaption><strong>{ru ? 'Сумма по шагам' : 'Trace the running total'}</strong>
      <span>{ru ? 'После каждого прохода новое значение total используется в следующем сложении.' : 'Notice how each new total becomes the starting value for the next addition.'}</span>
    </figcaption>
    <pre className="trace-lines" aria-label={ru ? 'Строки кода, выделена строка текущего шага' : 'Code trace with the current line highlighted'}><code>{code.split('\n').map((line, i) =>
      <span key={i} data-active={i === (step ? 3 : 1)}>{line}</span>)}</code></pre>
    <div className="loop-state">
      <div className="diagram-values" role="group" aria-label={ru ? 'Расходы, выделен текущий' : 'Expenses with the current value highlighted'}>{expenses.map((cost, i) => <code key={cost} className={step === i + 1 ? 'active-chip' : 'value-chip'}>{cost}</code>)}</div>
      <p aria-live="polite"><code>expense = {current ?? '—'}</code><code className="active-chip">total = {total}</code></p>
    </div>
    {step < expenses.length && <label className="input-label">{ru ? 'Каким будет итог?' : 'Predict the final total'}
      <input inputMode="numeric" value={prediction} onChange={event => setPrediction(event.target.value)} />
    </label>}
    {step === expenses.length && <p aria-live="polite">{ru ? 'Итог: 12 + 8 + 5 = 25.' : 'Final total: 12 + 8 + 5 = 25.'}{prediction && <> {ru ? 'Ваш прогноз' : 'Your prediction'}: {prediction}.</>}</p>}
    <div className="picture-controls">
      <button type="button" className="button solid" disabled={step === expenses.length} onClick={() => setStep(step + 1)}>{ru ? 'Следующий шаг' : 'Next step'}</button>
      <button type="button" className="button secondary" onClick={() => { setStep(0); setPrediction(''); }}>{ru ? 'Сначала' : 'Start over'}</button>
    </div>
  </figure>;
}

export function CopyPicture({ language }: { language: Language }) {
  const ru = language === 'ru';
  const [copy, setCopy] = useState(false);
  const [appended, setAppended] = useState(false);
  const original = '["notebook", "pen"]';
  const longer = '["notebook", "pen", "folder"]';
  const values = [{ names: copy ? ['a'] : ['a', 'b'], value: appended && !copy ? longer : original }];
  if (copy) values.push({ names: ['b'], value: appended ? longer : original });

  function setMode(nextCopy: boolean) {
    setCopy(nextCopy);
    setAppended(false);
  }
  return <figure className="learning-picture">
    <figcaption><strong>{ru ? 'Имена и списки' : 'Names and list objects'}</strong>
      <span>{ru ? 'Запись b = a даёт одному списку два имени. После a.copy() у каждого имени свой список.' : 'Notice that b = a gives one list two names. After a.copy(), each name has its own list.'}</span>
    </figcaption>
    <div className="picture-controls" role="group" aria-label={ru ? 'Способ присваивания' : 'Assignment method'}>
      <button type="button" className="button secondary mono" aria-pressed={!copy} onClick={() => setMode(false)}>b = a</button>
      <button type="button" className="button secondary mono" aria-pressed={copy} onClick={() => setMode(true)}>b = a.copy()</button>
    </div>
    <div className="copy-rows" aria-live="polite">
      {values.map(({ names, value }) => <div className="copy-row" key={names.join(',')}>
        <span className="diagram-values">{names.map(name => <code key={name} className="value-chip">{name}</code>)}</span>
        <span aria-hidden="true">→</span><span className="a11y-only">{ru ? 'ссылается на' : 'refers to'}</span>
        <code className={appended && names.includes('b') ? 'active-chip' : 'value-chip'}>{value}</code>
      </div>)}
      <p>{copy ? (ru ? 'Два объекта списка.' : 'Two list objects.') : (ru ? 'Один общий объект списка.' : 'One shared list object.')}</p>
    </div>
    <button type="button" className="button secondary mono" onClick={() => setAppended(!appended)}>{appended ? (ru ? 'Отменить добавление' : 'Undo append') : 'b.append("folder")'}</button>
  </figure>;
}

const rawRow = [' Lee, Dana ', ' DANA@example.com ', '2026-11-20'];
const cleanRow = [rawRow[0].trim(), rawRow[1].trim().toLowerCase(), rawRow[2]];
const rawCSV = '" Lee, Dana ", DANA@example.com ,2026-11-20';
const savedCSV = '"Lee, Dana",dana@example.com,2026-11-20';

export function CsvPicture({ language }: { language: Language }) {
  const ru = language === 'ru';
  const [showSpaces, setShowSpaces] = useState(false);
  const fields = ['name', 'email', 'meeting'];
  const captions = ru
    ? ['Исходная запись', 'Преобразование', 'После записи в cleaned.csv']
    : ['Raw record', 'Transformation', 'Saved in cleaned.csv'];

  function rowTable(title: string, values: string[]) {
    return <table className="csv-table"><caption>{title}</caption>
      <thead><tr>{fields.map(field => <th key={field} scope="col"><code>{field}</code></th>)}</tr></thead>
      <tbody><tr>{values.map((value, index) => <td key={fields[index]} data-changed={rawRow[index] !== cleanRow[index]}>
        <code>{showSpaces ? value.replace(/^ | $/g, '␣') : value}</code>
      </td>)}</tr></tbody>
    </table>;
  }
  return <figure className="learning-picture csv-picture">
    <figcaption><strong>{ru ? 'Что меняет очистка CSV' : 'What CSV cleaning changes'}</strong>
      <span>{ru ? 'Имя теряет пробелы по краям, адрес становится строчным, дата остаётся прежней.' : 'Notice the trimmed name and lowercased email. The meeting date stays the same.'}</span>
    </figcaption>
    {rowTable(captions[0], rawRow)}
    <pre><code>{rawCSV}</code></pre>
    <p><strong>{captions[1]}</strong></p>
    <pre><code>{'name, email, meeting = [(row.get(key) or "").strip() for key in FIELDS]\nemail = email.lower()'}</code></pre>
    {rowTable(captions[2], cleanRow)}
    <pre><code>{savedCSV}</code></pre>
    <label className="check-control"><input type="checkbox" checked={showSpaces} onChange={event => setShowSpaces(event.target.checked)} />
      {ru ? 'Показать пробелы по краям знаком ␣' : 'Mark leading and trailing spaces with ␣'}
    </label>
  </figure>;
}
