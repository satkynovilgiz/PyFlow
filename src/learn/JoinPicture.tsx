import { useState } from 'react';
import type { Language } from '../../content/i18n';

export function JoinPicture({ language, draft }: { language: Language; draft: string }) {
  const ru = language === 'ru';
  const [prediction, setPrediction] = useState('');
  const [seen, setSeen] = useState(false);
  const separator = draft.match(/supplies_text\s*=\s*(["'])([^"'\\\n]*)\1\.join\(supplies\)/)?.[2];
  const divider = JSON.stringify(separator ?? ', ');
  const items = ['notebook', 'pen', 'folder'];
  return <figure className="learning-picture">
    <figcaption><strong>{ru ? 'Разделитель между элементами' : 'The separator goes between items'}</strong>
      <span>{ru ? 'Посмотрите на два выделенных промежутка. По краям разделителя нет.' : 'Notice the two highlighted gaps. Nothing is added at either end.'}</span>
    </figcaption>
    <div className="join-picture" role="group" aria-label={ru ? 'Три элемента и два разделителя между ними' : 'Three items with two separators between them'}>
      {items.map((item, index) => <span className="join-piece" key={item}><code className="value-chip">{item}</code>{index < 2 && <code className="active-chip">{divider}</code>}</span>)}
    </div>
    <p className="picture-output"><code>{items.join(separator ?? ', ')}</code></p>
    {!seen && <button className="button secondary" onClick={() => setSeen(true)}>{ru ? 'Предсказать вывод с « / »' : 'Predict the output with “ / ”'}</button>}
    {seen && <label className="input-label">{ru ? 'Что выведет программа после замены разделителя?' : 'What will the program print after you change the separator?'}
      <input value={prediction} onChange={event => setPrediction(event.target.value)} autoComplete="off" />
    </label>}
  </figure>;
}
