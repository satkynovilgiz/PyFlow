import { useState } from 'react';
import { attendanceSummary, hasAttendance, clubEvents, largeMeeting } from '../../content/club-events';
import type { Language } from '../../content/i18n';
import { DataTable } from './DataTable';

const positions = clubEvents.filter(hasAttendance);
const scaleMax = Math.ceil(Math.max(...positions.map(row => row.attendance)) / 20) * 20;
const left = 68;
const top = 15;
const baseline = 207;
const step = 35;
const width = left + step * positions.length + 15;
const y = (value: number) => baseline - (baseline - top) * value / scaleMax;

export function AttendanceChart({ language }: { language: Language }) {
  const ru = language === 'ru';
  const [includeLarge, setIncludeLarge] = useState(true);
  const stats = attendanceSummary(includeLarge);
  const format = new Intl.NumberFormat(language, { maximumFractionDigits: 2 });
  const people = ru ? 'чел.' : 'people';
  return <figure className="learning-picture attendance-chart">
    <figcaption><strong>{ru ? 'Посещаемость по встречам' : 'Attendance by meeting'}</strong><span>{ru ? 'Шкала остаётся той же, когда большую встречу скрывают. Для m07 нет записи.' : 'The scale stays fixed when the large meeting is hidden. m07 has no recorded count.'}</span></figcaption>
    <label className="check-control"><input type="checkbox" checked={includeLarge} onChange={event => setIncludeLarge(event.target.checked)} />
      {ru ? 'Включить большую встречу m10' : 'Include the large meeting m10'}
    </label>
    <dl className="data-facts" aria-live="polite">
      {[[ru ? 'Среднее' : 'Mean', stats.mean], [ru ? 'Медиана' : 'Median', stats.median], [ru ? 'Размах' : 'Range', stats.range]].map(([label, value]) =>
        <div key={label}><dt>{label}</dt><dd>{format.format(Number(value))} {people}</dd></div>)}
    </dl>
    <div className="data-table-scroll"><svg viewBox={'0 0 ' + width + ' 254'} role="img" aria-label={ru ? 'Столбчатый график посещаемости, от нуля до 80 человек. Данные приведены в таблице ниже.' : 'Bar chart of attendance from zero to 80 people. The table below contains the same data.'}>
      <text transform="translate(14 112) rotate(-90)" textAnchor="middle">{ru ? 'Посещаемость, чел.' : 'Attendance, people'}</text>
      {Array.from({ length: scaleMax / 20 + 1 }, (_, i) => i * 20).map(value => <g key={value}>
        <line x1={left} x2={width - 15} y1={y(value)} y2={y(value)} />
        <text x={left - 8} y={y(value) + 4} textAnchor="end">{value}</text>
      </g>)}
      {positions.map((row, index) => <g key={row.meeting_id}>
        {stats.rows.includes(row) && <rect x={left + step * index + 6} y={y(row.attendance)} width={23} height={baseline - y(row.attendance)} data-highlight={row.meeting_id === largeMeeting}><title>{row.meeting_id}: {row.attendance} {people}</title></rect>}
        <text x={left + step * index + step / 2} y={224} textAnchor="middle">{row.meeting_id}</text>
      </g>)}
      <text x={width / 2} y={247} textAnchor="middle">{ru ? 'Встречи по датам' : 'Meetings in chronological order'}</text>
    </svg></div>
    <details className="reveal"><summary>{ru ? 'Посмотреть таблицу' : 'View the table'}</summary>
      <DataTable columns={['meeting_id', 'date', 'attendance']} rows={stats.rows.map(row => [row.meeting_id, row.date, row.attendance])} language={language} title={ru ? 'Посещаемость, чел.' : 'Attendance, people'} />
    </details>
  </figure>;
}
