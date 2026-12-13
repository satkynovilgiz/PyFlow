import { useState } from 'react';
import { expenseCases } from '../../content/expense-route';
import type { Language } from '../../content/i18n';
import { Playground } from './Playground';

export function ExpensePractice({ language, draft, update }: { language: Language; draft: string; update: (code: string) => void }) {
  const [selected, select] = useState(0);
  const example = expenseCases[selected];
  const ru = language === 'ru';
  return <div className="expense-practice">
    <label className="input-label">{ru ? 'Набор для проверки' : 'Test input'}
      <select value={selected} onChange={event => select(Number(event.target.value))}>
        {expenseCases.map((item, index) => <option value={index} key={item.id}>{item[language]}</option>)}
      </select>
    </label>
    <pre>{example.setup}</pre>
    <Playground language={language} initial="" setup={example.setup} code={draft} update={update}
      editorLabel={ru ? 'Самостоятельный код Python' : 'Independent Python code'} />
    <details className="reveal"><summary>{ru ? 'Ожидаемый вывод для этого набора' : 'Expected output for this input'}</summary><pre>{example.output}</pre></details>
  </div>;
}
