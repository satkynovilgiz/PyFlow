import { attendanceWeek, weekExample } from '../../content/numpy-week';
import type { Language } from '../../content/i18n';

export function NumPyWeek({ language }: { language: Language }) {
  const ru = language === 'ru';
  const total = attendanceWeek.reduce((sum, count) => sum + count, 0);
  return <figure className="learning-picture">
    <figcaption><strong>{ru ? 'Сколько человек пришло за неделю?' : 'How many people attended this week?'}</strong></figcaption>
    <pre>{weekExample}</pre>
    <dl className="data-facts">
      <div><dt>{ru ? 'Значения' : 'Values'}</dt><dd><code>{JSON.stringify(attendanceWeek)}</code></dd></div>
      <div><dt>{ru ? 'Форма' : 'Shape'}</dt><dd><code>({attendanceWeek.length},)</code></dd></div>
      <div><dt>{ru ? 'Тип данных' : 'Data type'}</dt><dd><code>int64</code></dd></div>
      <div><dt>{ru ? 'Цикл и массив' : 'Loop and array'}</dt><dd>{total} / {total}</dd></div>
    </dl>
  </figure>;
}
