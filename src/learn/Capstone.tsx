import type { Language } from '../../content/i18n';

import { capstoneDownloads } from '../../content/projects';

export function Capstone({ language }: { language: Language }) {
  const ru = language === 'ru';
  return <section className="learning-picture">
    <h2>{ru ? 'Задание от организатора' : 'Brief from the organizer'}</h2>
    <p>{ru ? 'Я Мила, вымышленный организатор школьного клуба. Помогите выбрать число мест на следующую встречу. Перед встречей мы знаем число приглашённых. Я хочу понять, стоит ли менять привычное правило планирования.' : 'I’m Mila, a fictional school club organizer. Help me plan seating for our next meeting. Before it starts, we know how many people we invited. I want to know whether we should change our usual planning rule.'}</p>
    <p>{ru ? 'Все строки в fall-club.csv синтетические. attendance — фактическая посещаемость. final_checkins известно после встречи. Не используйте его для прогноза.' : 'Every row in fall-club.csv is synthetic. attendance is the target. final_checkins is known after the meeting, so leave it out of the prediction.'}</p>
    <h3>{ru ? 'Локальный запуск: Python или Jupyter' : 'Run locally in Python or Jupyter'}</h3>
    <p>{ru ? 'Скачайте CSV, starter.py и файлы ниже в одну папку. Запустите команды из этой папки.' : 'Save the CSV, starter.py, and the files below in one directory. Run the commands from that directory.'}</p>
    <ul>{capstoneDownloads.slice(0, 2).map(file => <li key={file}><a href={'/projects/capstone/' + file} download>{file}</a></li>)}</ul>
    <pre>{'python3 -m venv .venv\nsource .venv/bin/activate\npython -m pip install -r requirements.txt\npython starter.py\njupyter lab starter.ipynb'}</pre>
    <details className="reveal"><summary>{ru ? 'Подсказки' : 'Hints'}</summary><p>{ru ? 'Сначала отличите точный дубль от конфликта значений у одного ID. После разделения по дате не меняйте проверочные строки. При сравнении моделей усредняйте абсолютные ошибки без предварительного округления.' : 'Start by distinguishing an exact duplicate from conflicting records with the same ID. Keep the test rows fixed after the date split. Average the absolute errors before rounding.'}</p></details>
    <details className="reveal"><summary>{ru ? 'Решение и проверочный блокнот' : 'Reference solution and notebook'}</summary>
      <p><a href="/projects/capstone/solution.py" download>solution.py</a> · <a href="/projects/capstone/solution.ipynb" download>solution.ipynb</a></p>
      <pre>{'python solution.py\n# or / или\njupyter lab solution.ipynb'}</pre>
      <pre>{'Cleaned rows: 12 | Training: 8 | Test: 4\nBaseline MAE: 1.00 people\nRegression MAE: 5.75 people'}</pre>
      <p>{ru ? 'Базовый прогноз выигрывает на этих четырёх встречах. Решение создаёт cleaned.csv, metrics.csv, attendance.png и recommendation.md.' : 'The baseline wins on these four meetings. The solution creates cleaned.csv, metrics.csv, attendance.png, and recommendation.md.'}</p>
    </details>
    <h3>{ru ? 'Проверка своей работы' : 'Self-review rubric'}</h3>
    <ul>
      <li>{ru ? 'Данные: причины удаления дублей и обработки пропусков записаны.' : 'Data: explain how you handled duplicate IDs and missing counts.'}</li>
      <li>{ru ? 'Проверка: граница по датам явная, поздние встречи не влияют на обучение, утечек нет.' : 'Evaluation: show the date cutoff, keep later meetings out of training, and exclude leakage.'}</li>
      <li>{ru ? 'График и код: подпишите оси и единицы. Результат должен повторяться из скачанного CSV.' : 'Chart and code: label axes and units and reproduce the outputs from the downloaded CSV.'}</li>
      <li>{ru ? 'Вывод: сравните MAE в людях, объясните выбор и ограничение маленькой выборки.' : 'Reasoning: compare MAE in people and explain your recommendation and the limits of the small sample.'}</li>
    </ul>
  </section>;
}
