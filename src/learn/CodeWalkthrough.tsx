'use client';

import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, SkipBack } from 'lucide-react';
import type { Frame, Walkthrough } from '../../content/walkthroughs/types';
import type { Language } from '../../content/i18n';
import { highlightLines } from './highlight';
import { Scene } from './WalkthroughScene';

const speeds = [0.5, 1, 2];
const frameTime = 1800;
// Hidden copies of every frame reserve the tallest height, so stepping never moves the page.
const reserveLimit = 30;

const Reserve = memo(function Reserve({ walkthrough, language, part }: { walkthrough: Walkthrough; language: Language; part: 'scene' | 'caption' }) {
  if (walkthrough.frames.length > reserveLimit) return null;
  return <>{walkthrough.frames.map((frame, index) => <div key={index} className="wt-reserve" aria-hidden="true">
    {part === 'scene' ? <Scene items={frame.scene} language={language} /> : frame.caption[language]}
  </div>)}</>;
});

function CodePane({ code, line }: { code: string; line: number | number[] | null }) {
  const lines = useMemo(() => highlightLines(code), [code]);
  const pane = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const active = line === null ? [] : Array.isArray(line) ? line : [line];
  const from = active[0];
  const to = active.at(-1);

  useLayoutEffect(() => {
    const element = pane.current;
    if (!element) return;
    const place = () => {
      const marker = bar.current;
      const first = from ? element.querySelector<HTMLElement>(`[data-line="${from}"]`) : null;
      const last = to ? element.querySelector<HTMLElement>(`[data-line="${to}"]`) : null;
      if (!marker) return;
      marker.style.opacity = first && last ? '1' : '0';
      if (!first || !last) return;
      marker.style.transform = `translateY(${first.offsetTop}px)`;
      marker.style.height = last.offsetTop + last.offsetHeight - first.offsetTop + 'px';
      // Only long traced programs scroll inside the pane. The page itself stays where it is.
      if (first.offsetTop < element.scrollTop) element.scrollTop = first.offsetTop - 10;
      else if (last.offsetTop + last.offsetHeight > element.scrollTop + element.clientHeight) {
        element.scrollTop = last.offsetTop + last.offsetHeight - element.clientHeight + 10;
      }
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(element);
    return () => observer.disconnect();
  }, [from, to, code]);

  return <div className="wt-code" ref={pane}>
    <span className="wt-line-bar" ref={bar} aria-hidden="true" />
    <ol>{lines.map((tokens, index) => <li key={index} data-line={index + 1} aria-current={active.includes(index + 1) ? 'step' : undefined}>
      <code>{tokens.map((token, i) => token.type ? <span key={i} data-token={token.type}>{token.text}</span> : token.text)}</code>
    </li>)}</ol>
  </div>;
}

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// FLIP: remember where each value was, let React lay out the new frame, then animate from the old place.
function useMoves(frame: Frame) {
  const live = useRef<HTMLDivElement>(null);
  const places = useRef(new Map<string, DOMRect>());
  const moves = useRef<Animation[]>([]);

  useLayoutEffect(() => {
    const scene = live.current;
    if (!scene) return;
    moves.current.forEach(move => move.cancel());
    moves.current = [];
    const origin = scene.getBoundingClientRect();
    const place = (element: Element) => {
      const rect = element.getBoundingClientRect();
      return new DOMRect(rect.x - origin.x, rect.y - origin.y, rect.width, rect.height);
    };
    const boxes = new Map(Array.from(scene.querySelectorAll<HTMLElement>('[data-result]'), box => [box.dataset.result, place(box)]));
    const next = new Map<string, DOMRect>();
    scene.querySelectorAll<HTMLElement>('[data-flip]').forEach(element => {
      const id = element.dataset.flip ?? '';
      const now = place(element);
      next.set(id, now);
      const before = places.current.get(id);
      const start = before ?? boxes.get(id);
      if (still()) return;
      const x = start ? start.x + start.width / 2 - now.x - now.width / 2 : 0;
      const y = start ? start.y + start.height / 2 - now.y - now.height / 2 : 0;
      if (before && Math.abs(x) < 1 && Math.abs(y) < 1) return;
      const from = { transform: `translate(${x}px, ${y}px) scale(${before ? 1 : .7})`, opacity: before ? 1 : .3 };
      // A value leaving an expression box pauses there for a moment before it drops into its slot.
      moves.current.push(element.animate(before ? [from, { transform: 'none', opacity: 1 }]
        : [from, { ...from, transform: `translate(${x}px, ${y}px) scale(1.1)`, opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }],
      { duration: before ? 450 : 650, easing: 'cubic-bezier(.3,1.25,.5,1)' }));
    });
    places.current = next;
  }, [frame]);

  useEffect(() => {
    const scene = live.current;
    if (!scene) return;
    let width = scene.offsetWidth;
    const observer = new ResizeObserver(() => {
      if (scene.offsetWidth !== width) places.current.clear();
      width = scene.offsetWidth;
    });
    observer.observe(scene);
    return () => { observer.disconnect(); moves.current.forEach(move => move.cancel()); };
  }, []);
  return live;
}

export function CodeWalkthrough({ walkthrough, language }: { walkthrough: Walkthrough; language: Language }) {
  const ru = language === 'ru';
  const { frames } = walkthrough;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const panel = useRef<HTMLDivElement>(null);
  const last = frames.length - 1;
  const frame = frames[index];
  const live = useMoves(frame);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (index < last) setIndex(index + 1);
      else setPlaying(false);
    }, (frame.ms ?? frameTime) / speed);
    return () => clearTimeout(timer);
  }, [playing, index, last, frame, speed]);

  useEffect(() => {
    const element = panel.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) setPlaying(false); });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function go(next: number) {
    setPlaying(false);
    setIndex(Math.min(last, Math.max(0, next)));
  }
  function togglePlay() {
    if (!playing && index === last) setIndex(0);
    setPlaying(!playing);
  }
  function shortcuts(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target instanceof HTMLInputElement) return;
    if (event.key === 'ArrowLeft') go(index - 1);
    else if (event.key === 'ArrowRight') go(index + 1);
    // Space on a focused button should press that button.
    else if (event.key === ' ' && event.target === event.currentTarget) togglePlay();
    else return;
    event.preventDefault();
  }

  return <div role="region" className="walkthrough" ref={panel} tabIndex={0} onKeyDown={shortcuts}
    aria-label={(ru ? 'Код по шагам: ' : 'Step-by-step code: ') + walkthrough.file}
    aria-description={ru ? 'Стрелки влево и вправо меняют шаг, пробел запускает и останавливает показ.' : 'Left and right arrows change the step. Space plays or pauses.'}>
    <header className="wt-header">
      <span className="wt-file"><i aria-hidden="true" />{walkthrough.file}</span>
      <span className="wt-topic">{walkthrough.topic[language]}</span>
      <span className="wt-badge">Python</span>
    </header>
    <div className="wt-panes">
      <CodePane code={walkthrough.code} line={frame.line} />
      <div className="wt-stage">
        <div className="wt-scene"><Reserve walkthrough={walkthrough} language={language} part="scene" />
          <div className="wt-live" ref={live}><Scene items={frame.scene} language={language} /></div></div>
        <div className="wt-caption"><Reserve walkthrough={walkthrough} language={language} part="caption" />
          <p aria-live="polite" data-error={frame.error}>{frame.caption[language]}</p></div>
      </div>
    </div>
    <input className="wt-scrubber" type="range" min={0} max={last} step={1} value={index}
      aria-label={ru ? 'Шаг' : 'Step'} aria-valuetext={ru ? `Шаг ${index + 1} из ${frames.length}` : `Step ${index + 1} of ${frames.length}`}
      style={{ '--progress': (last ? index / last * 100 : 100) + '%' } as CSSProperties}
      onChange={event => go(Number(event.target.value))} />
    <div className="wt-controls">
      <button type="button" aria-label={ru ? 'Сначала' : 'Restart'} title={ru ? 'Сначала' : 'Restart'} onClick={() => go(0)}><SkipBack size={16} aria-hidden="true" /></button>
      <button type="button" disabled={index === 0} onClick={() => go(index - 1)}><ChevronLeft size={17} aria-hidden="true" />{ru ? 'Назад' : 'Previous'}</button>
      <button type="button" className="wt-play" onClick={togglePlay}>{playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}{playing ? (ru ? 'Пауза' : 'Pause') : (ru ? 'Смотреть' : 'Play')}</button>
      <button type="button" disabled={index === last} onClick={() => go(index + 1)}>{ru ? 'Вперёд' : 'Next'}<ChevronRight size={17} aria-hidden="true" /></button>
      <span className="wt-speed" role="group" aria-label={ru ? 'Скорость' : 'Speed'}>{speeds.map(value =>
        <button key={value} type="button" aria-pressed={speed === value} onClick={() => setSpeed(value)}>{value}×</button>)}</span>
      <span className="wt-count">{index + 1} / {frames.length}</span>
    </div>
  </div>;
}
