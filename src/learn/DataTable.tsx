import type { Language } from '../../content/i18n';

const labels: Record<string, string> = {
  meeting_id: 'ID встречи', date: 'Дата', event_type: 'Тип встречи', invited: 'Приглашено',
  actual: 'Факт', baseline: 'Базовый прогноз', prediction: 'Прогноз модели',
  baseline_error: 'Ошибка базового', model_error: 'Ошибка модели',
  attendance: 'Пришло', meetings: 'Встречи', average: 'Среднее, чел.',
};

export function DataTable({ title, language, columns, rows }: {
  title: string; language: Language; columns: readonly string[]; rows: readonly (readonly (string | number | null)[])[];
}) {
  return <div className="data-table-scroll" role="region" aria-label={title} tabIndex={0}><table className="study-table">
    <caption>{title}</caption>
    <thead><tr>{columns.map(name => <th scope="col" key={name}>{language === 'ru' ? labels[name] ?? name : name}</th>)}</tr></thead>
    <tbody>{rows.map((row, index) => <tr key={index}>{row.map((value, column) => <td key={column}>{
      value === null ? (language === 'ru' ? 'нет данных' : 'missing') : typeof value === 'number' && !Number.isInteger(value) ? value.toFixed(2) : value
    }</td>)}</tr>)}</tbody>
  </table></div>;
}
