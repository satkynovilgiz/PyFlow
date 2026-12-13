import { compareOutput, visibleOutput } from './output-comparison';
import type { Language } from '../../content/i18n';

export function OutputComparison({ language, guess, actual }: { language: Language; guess: string; actual: string }) {
  const ru = language === 'ru';
  const diff = compareOutput(guess, actual);
  return <div className="output-comparison" role="status">
    <p>{diff
      ? ru
        ? `Первое отличие: строка ${diff.line}, позиция ${diff.column}. В прогнозе «${diff.predicted}», в выводе «${diff.printed}».`
        : `First difference at line ${diff.line}, column ${diff.column}. You predicted “${diff.predicted}”, Python printed “${diff.printed}”.`
      : ru ? 'Прогноз совпал с выводом Python.' : 'Your prediction matches what Python printed.'}</p>
    <div className="comparison-lines">
      <div><strong>{ru ? 'Ваш прогноз' : 'Your prediction'}</strong><pre>{visibleOutput(guess)}</pre></div>
      <div><strong>{ru ? 'Вывод Python' : 'Python output'}</strong><pre>{visibleOutput(actual)}</pre></div>
    </div>
    <small>{ru ? '␠ — пробел, ⇥ — табуляция, ↵ — перенос строки, ∅ — конец или пустой вывод. Последний перенос можно не вводить.' : '␠ space · ⇥ tab · ↵ line break · ∅ end or empty. The final line break is optional in your prediction.'}</small>
  </div>;
}
