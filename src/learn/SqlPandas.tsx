import { attendanceQuery, pandasQuery, rankedEventTypes } from '../../content/sql-pandas';
import type { Language } from '../../content/i18n';
import { DataTable } from './DataTable';

export function SqlPandas({ language }: { language: Language }) {
  const ru = language === 'ru';
  return <figure className="learning-picture">
    <figcaption><strong>{ru ? 'Один вопрос, два инструмента' : 'One question, two tools'}</strong>
      <span>{ru ? 'Оба результата исключают пропуски и используют одинаковый порядок сортировки.' : 'Both results exclude missing counts and use the same sorting order.'}</span>
    </figcaption>
    <div className="lab-tables">{[['SQLite', attendanceQuery], ['pandas', pandasQuery]].map(([name, code]) =>
      <div key={name}><pre>{code}</pre><DataTable title={name + (ru ? ' · результат' : ' result')} language={language}
        columns={['event_type', 'meetings', 'average']} rows={rankedEventTypes} /></div>)}</div>
  </figure>;
}
