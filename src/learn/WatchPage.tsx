import { ChevronRight } from 'lucide-react';
import { walkthroughs, type Walkthrough } from '../../content/walkthroughs';
import { translate, type Language } from '../../content/i18n';
import { CodeWalkthrough } from './CodeWalkthrough';
import { Playground } from './Playground';

export function WatchPage({ walkthrough, language, code, update }: { walkthrough: Walkthrough; language: Language; code: string; update: (code: string) => void }) {
  const ru = language === 'ru';
  const index = walkthroughs.indexOf(walkthrough);
  const next = walkthroughs[index + 1];
  return <>
    <h1>{index + 1}. {walkthrough.title[language]}</h1>
    <p className="lede">{walkthrough.summary[language]}</p>
    <CodeWalkthrough walkthrough={walkthrough} language={language} />
    <h2>{ru ? 'Попробуйте сами' : 'Try it yourself'}</h2>
    <Playground language={language} initial={walkthrough.code} code={code} update={update} />
    <div className="exercise-actions">
      <a className="button solid" href={'#practice/' + walkthrough.id}>{translate(language, 'Practice')}</a>
      <a className="button secondary" href={`#lesson/${walkthrough.lesson}`}>{translate(language, 'Read the lesson')}</a>
      {next && <a className="text-link" href={'#watch/' + next.id}>{next.title[language]}<ChevronRight size={16} aria-hidden="true" /></a>}
    </div>
  </>;
}
