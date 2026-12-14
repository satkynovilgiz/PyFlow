import { MotionConfig } from 'framer-motion';
import { useCallback, useEffect, useLayoutEffect, useState, type CSSProperties } from 'react';
import type { Lesson } from '../lessons/types';
import { CodePane } from './CodePane';
import { Controls, loadSpeed, saveSpeed, type Speed } from './Controls';
import { PythonBadge } from './PythonBadge';
import { VizPane } from './VizPane';

const stepTime = 1800;

type Props = { lesson: Lesson; onFinish?: () => void };

/** Plays any lesson. Give it key={lesson.id} so a new lesson starts from its first step. */
export function Visualizer({ lesson, onFinish }: Props) {
  const { steps } = lesson;
  const last = steps.length - 1;
  const [position, setPosition] = useState({ index: 0, forward: false });
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<Speed>(loadSpeed);
  const { index, forward } = position;

  const move = useCallback((by: 1 | -1) => {
    setPosition((old) => {
      const next = Math.min(Math.max(old.index + by, 0), last);
      return next === old.index ? old : { index: next, forward: by === 1 };
    });
  }, [last]);

  const step = useCallback((by: 1 | -1) => {
    setPlaying(false);
    move(by);
  }, [move]);

  const restart = () => {
    setPlaying(false);
    setPosition({ index: 0, forward: false });
  };

  const jump = (to: number) => {
    setPlaying(false);
    setPosition({ index: to, forward: to === index + 1 });
  };

  const toggle = useCallback(() => {
    if (!playing && index === last) setPosition({ index: 0, forward: false });
    setPlaying(!playing);
  }, [playing, index, last]);

  useEffect(() => {
    if (!playing) return;
    if (index === last) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => move(1), stepTime / speed);
    return () => clearTimeout(timer);
  }, [playing, index, last, speed, move]);

  // Do not play on while nobody is looking.
  useEffect(() => {
    const onHide = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, []);

  useEffect(() => {
    if (index === last) onFinish?.();
  }, [index, last, onFinish]);

  // A layout effect, so the keys already work when the lesson first appears.
  useLayoutEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (event.key === ' ') {
        if (event.repeat || target?.closest('button, a')) return;
        toggle();
      } else if (event.key === 'ArrowRight') step(1);
      else if (event.key === 'ArrowLeft') step(-1);
      else return;
      event.preventDefault();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggle, step]);

  return (
    <section aria-label={`${lesson.title} visualizer`}>
      <div data-testid="panel" className="flex flex-col overflow-clip rounded-2xl border border-line bg-panel lg:aspect-video">
        <header className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-b border-line px-4 py-3 sm:flex-nowrap">
          <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-dot" />
          <span className="font-mono text-[13px] sm:text-sm">{lesson.file}</span>
          <span className="order-last w-full truncate font-mono text-[12px] text-muted sm:order-none sm:ml-auto sm:w-auto sm:text-[13px]">{lesson.concept}</span>
          <span className="ml-auto flex sm:ml-0"><PythonBadge /></span>
        </header>
        <div className="grid flex-1 grid-cols-[minmax(0,1fr)] lg:grid-cols-2">
          <MotionConfig reducedMotion="user">
          <CodePane code={lesson.code} line={steps[index]?.line ?? 1} />
          <div className="min-w-0 border-t border-line lg:border-t-0 lg:border-l">
            <VizPane steps={steps} index={index} forward={forward} />
          </div>
          </MotionConfig>
        </div>
      </div>

      <Controls
        playing={playing}
        atStart={index === 0}
        atEnd={index === last}
        speed={speed}
        onRestart={restart}
        onPrev={() => step(-1)}
        onToggle={toggle}
        onNext={() => step(1)}
        onSpeed={(next) => { setSpeed(next); saveSpeed(next); }}
      />

      <div className="mt-4 flex items-center gap-3">
        <input
          type="range"
          aria-label="Lesson step"
          min={1}
          max={steps.length}
          value={index + 1}
          onChange={(event) => jump(Number(event.target.value) - 1)}
          className="scrubber flex-1"
          style={{ '--filled': `${last ? (index / last) * 100 : 100}%` } as CSSProperties}
        />
        <span className="font-mono text-xs text-muted tabular-nums">{index + 1} / {steps.length}</span>
      </div>
      <p className="mt-1 hidden text-xs text-muted [@media(hover:hover)]:block">Keyboard: Space to play or pause, ← and → to step</p>
    </section>
  );
}
