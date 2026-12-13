import { attendanceExperiment } from '../../content/attendance-model';
import type { Language } from '../../content/i18n';
import { DataTable } from './DataTable';

const experiment = attendanceExperiment();

export function ModelResults({ language }: { language: Language }) {
  const ru = language === 'ru';
  const format = new Intl.NumberFormat(language, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const people = ru ? 'чел.' : 'people';
  return <figure className="learning-picture">
    <figcaption><strong>{ru ? 'Проверка на более поздних встречах' : 'Test on later meetings'}</strong>
      <span>{ru ? 'Прогноз использует только число приглашённых, известное до начала встречи.' : 'The model uses only the number invited, which is known before the meeting.'}</span></figcaption>
    <p><strong>{ru ? 'Обучение' : 'Training'}</strong> {experiment.training.length} · {experiment.training[0].date}–{experiment.training.at(-1)?.date}<br />
      <strong>{ru ? 'Проверка' : 'Test'}</strong> {experiment.later.length} · {experiment.later[0].date}–{experiment.later.at(-1)?.date}</p>
    <DataTable title={ru ? 'Прогнозы и абсолютные ошибки, чел.' : 'Predictions and absolute errors, people'} language={language}
      columns={['meeting_id', 'actual', 'baseline', 'prediction', 'baseline_error', 'model_error']}
      rows={experiment.results.map(row => [row.id, row.actual, format.format(row.baseline), format.format(row.prediction), format.format(row.baselineError), format.format(row.modelError)])} />
    <p className="model-metrics"><strong>{ru ? 'MAE базового прогноза' : 'Baseline MAE'}</strong> {format.format(experiment.baselineMae)} {people}<br />
      <strong>{ru ? 'MAE модели' : 'Model MAE'}</strong> {format.format(experiment.modelMae)} {people}</p>
    <p>{ru ? 'На этих четырёх встречах у регрессии средняя ошибка меньше. По такому маленькому набору нельзя судить о будущих встречах.' : 'Regression has the lower average error on these four meetings. This small test cannot establish how it will perform on future meetings.'}</p>
    <p className="callout">{ru ? 'Итоговое число отметок о входе раскрыло бы ответ. На момент прогноза его ещё нет.' : 'The final check-in count would reveal the answer. It is unavailable at prediction time.'}</p>
  </figure>;
}
