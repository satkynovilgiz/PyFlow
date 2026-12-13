import { useState } from 'react';
import { clubCsv, pandasSteps } from '../../content/club-events';
import type { Language } from '../../content/i18n';
import { DataTable } from './DataTable';

export function PandasLab({ language }: { language: Language }) {
  const [index, setIndex] = useState(0);
  const ru = language === 'ru';
  const step = pandasSteps[index];
  const previous = pandasSteps[step.before ?? index - 1];
  return <figure className="learning-picture">
    <figcaption><strong>{ru ? 'Синтетические данные клуба' : 'Synthetic club data'}</strong><span>{ru ? 'Сравните реальные строки примера до и после выбранной операции.' : 'Compare the actual sample rows before and after each operation.'}</span></figcaption>
    <p><a download href="/data/club-events.csv">club-events.csv</a></p>
    <details className="reveal"><summary>{ru ? 'Словарь данных' : 'Data dictionary'}</summary>
      <dl>
        <dt><code>meeting_id</code></dt><dd>{ru ? 'Уникальный идентификатор встречи.' : 'Unique ID of a meeting.'}</dd>
        <dt><code>date</code></dt><dd>{ru ? 'Дата встречи в формате ГГГГ-ММ-ДД.' : 'Meeting date in YYYY-MM-DD format.'}</dd>
        <dt><code>event_type</code></dt><dd>{ru ? 'Мастер-класс, обсуждение или встреча для общения.' : 'Workshop, discussion, or social event.'}</dd>
        <dt><code>invited</code></dt><dd>{ru ? 'Число приглашённых до встречи.' : 'Number invited before the meeting.'}</dd>
        <dt><code>attendance</code></dt><dd>{ru ? 'Число пришедших. Пустое поле означает пропуск.' : 'Number who attended. A blank means unrecorded.'}</dd>
      </dl>
    </details>
    <label className="input-label lab-select">{ru ? 'Операция' : 'Operation'}<select value={index} onChange={e => setIndex(Number(e.target.value))}>
      {pandasSteps.map((operation, i) => <option value={i} key={operation.en}>{operation[language]}</option>)}
    </select></label>
    <pre>{step.code}</pre>
    <div className="lab-tables">
      {previous ? <DataTable title={ru ? 'До операции' : 'Before the operation'} language={language} columns={previous.columns} rows={previous.rows} /> : <div>
        <strong>{ru ? 'До загрузки: текст CSV' : 'Before loading: CSV text'}</strong><pre>{clubCsv}</pre>
      </div>}
      <DataTable title={ru ? 'После операции' : 'After the operation'} language={language} columns={step.columns} rows={step.rows} />
    </div>
  </figure>;
}
