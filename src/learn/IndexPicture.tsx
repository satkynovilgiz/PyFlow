'use client';

import { useEffect, useRef, useState } from 'react';
import type { Language } from '../../content/i18n';
import type { createListScene } from './listTilesScene';

const items = ['notebook', 'pen', 'folder'];

export function IndexPicture({ language, compact = false }: { language: Language; compact?: boolean }) {
  const ru = language === 'ru';
  const [index, setIndex] = useState(compact ? 1 : 0);
  const [webgl, setWebgl] = useState(false);
  const figure = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const selected = index < 0 ? items.length + index : index;
  const currentSelection = useRef(selected);
  const model = useRef<ReturnType<typeof createListScene> | null>(null);

  useEffect(() => {
    const element = canvas.current;
    const target = figure.current;
    if (!element || !target) return;
    let disposed = false;
    const lose = (event: Event) => { event.preventDefault(); setWebgl(false); };
    element.addEventListener('webglcontextlost', lose);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      try {
        if (!element.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })) return;
      } catch { return; }
      void import('./listTilesScene').then(({ createListScene }) => {
        if (disposed) return;
        model.current = createListScene(element, currentSelection.current);
        setWebgl(true);
      }).catch(() => { if (!disposed) setWebgl(false); });
    }, { rootMargin: '120px' });
    observer.observe(target);
    return () => {
      disposed = true;
      observer.disconnect();
      element.removeEventListener('webglcontextlost', lose);
      model.current?.dispose();
      model.current = null;
    };
  }, []);

  useEffect(() => {
    currentSelection.current = selected;
    if (webgl) model.current?.select(selected);
  }, [selected, webgl]);

  return <figure ref={figure} className={`index-picture ${compact ? 'index-preview' : 'learning-picture'}`}>
    <figcaption>
      <strong>{ru ? 'Индексы списка' : 'List indices'}</strong>
      <span>{compact
        ? (ru ? 'Первый элемент имеет индекс 0.' : 'The first item has index 0.')
        : (ru ? 'Положительные индексы идут слева направо с 0. Индекс -1 начинает отсчёт с правого края.' : 'Count forward from 0 on the left. The index -1 starts from the right edge.')}</span>
    </figcaption>
    {!compact && <pre><code>items = ["notebook", "pen", "folder"]</code></pre>}
    <div className="tile-model" data-renderer={webgl ? 'webgl' : 'static'}>
      <canvas ref={canvas} aria-hidden="true" />
      <ol className="index-labels" aria-label={ru ? 'Три элемента списка с прямыми и обратными индексами' : 'Three list items with forward and negative indices'}>
        {items.map((item, i) => <li key={item} data-selected={selected === i} aria-current={selected === i ? 'true' : undefined}>
          <code className="index-value">{item}</code><span className="index-number"><code>{i}</code>{!compact && <code>{i - items.length}</code>}</span>
        </li>)}
      </ol>
    </div>
    {!compact && <div className="picture-controls" role="group" aria-label={ru ? 'Выберите индекс' : 'Select an index'}>
      {[0, 1, 2, -1].map(i => <button key={i} type="button" className="button secondary mono" aria-pressed={index === i} onClick={() => setIndex(i)}>items[{i}]</button>)}
    </div>}
    <p className="picture-output" aria-live={compact ? undefined : 'polite'}><code>items[{index}]</code> <span aria-hidden="true">→</span> <span className="a11y-only">{ru ? 'возвращает' : 'returns'}</span> <code>"{items[selected]}"</code></p>
  </figure>;
}
