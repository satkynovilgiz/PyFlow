import type { ReactNode } from 'react';
import { translate, type Language } from '../../content/i18n';

export function LessonWorkspace({ language, example, explanation, coding, exercise, deeper }: {
  language: Language;
  example: ReactNode;
  explanation: ReactNode;
  coding: ReactNode;
  exercise: ReactNode;
  deeper?: string;
}) {
  const t = (message: string) => translate(language, message);
  return <>
    <section id="example" data-reading-section><h2>{t('Example')}</h2>{example}</section>
    <section id="explain" data-reading-section>
      <h2>{t('How it works')}</h2>{explanation}
      {deeper && <details className="reveal deeper"><summary>{t('Go deeper')}</summary><p>{deeper}</p></details>}
    </section>
    <section id="practice" data-reading-section><h2>{t('Practice')}</h2>{coding}{exercise}</section>
  </>;
}
