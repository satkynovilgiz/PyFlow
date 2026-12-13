import { Check } from 'lucide-react';
import { exercises } from '../../content/exercises';
import { walkthroughs } from '../../content/walkthroughs';
import type { Language } from '../../content/i18n';

export const watchDone = (id: string, solved: string[]) => exercises[id].every(item => solved.includes(id + '/' + item.id));

export function WatchHero({ language, solved }: { language: Language; solved: string[] }) {
  const ru = language === 'ru';
  const done = walkthroughs.filter(item => watchDone(item.id, solved)).length;
  const next = walkthroughs.find(item => !watchDone(item.id, solved)) ?? walkthroughs[0];
  return <section className="watch-hero">
    <h1>{ru ? 'Учите Python, наблюдая, как он работает.' : 'Learn Python by watching it run.'}</h1>
    <p>{ru ? 'Смотрите код по шагам, меняйте его в браузере и решайте короткие задания.' : 'Step through short programs, change them in your browser, then solve a few exercises.'}</p>
    <a className="button solid" href={'#watch/' + next.id}>{ru ? 'Начать учиться' : 'Start learning'}</a>
    <label className="watch-progress">{ru ? `Пройдено тем: ${done} из ${walkthroughs.length}` : `${done} of ${walkthroughs.length} topics completed`}
      <progress max={walkthroughs.length} value={done} /></label>
  </section>;
}

export function WatchGrid({ language, solved }: { language: Language; solved: string[] }) {
  const ru = language === 'ru';
  return <section className="watch-list" aria-labelledby="watch-title">
    <h2 id="watch-title">{ru ? 'Смотреть по шагам' : 'Watch it run'}</h2>
    <ol>{walkthroughs.map((item, index) => <li key={item.id}><a className="desk-card" href={'#watch/' + item.id}>
      <span className="watch-number">{index + 1}{watchDone(item.id, solved) && <Check size={17} aria-label={ru ? 'Пройдено' : 'Completed'} />}</span>
      <h3>{item.title[language]}</h3><p>{item.summary[language]}</p></a></li>)}</ol>
  </section>;
}
