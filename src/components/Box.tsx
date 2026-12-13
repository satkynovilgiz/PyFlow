import { animate, useReducedMotion } from 'framer-motion';
import { useLayoutEffect, useRef, type RefObject } from 'react';
import type { Box as BoxData, BoxState } from '../lessons/types';

const stateClass: Record<BoxState, string> = {
  default: 'border-box-line bg-box text-ink',
  active: 'border-active bg-active-bg text-ink shadow-[0_0_18px_rgba(229,217,122,0.35)]',
  kept: 'border-kept bg-kept-bg text-kept-ink',
  dim: 'border-box-line bg-box text-ink opacity-40',
};

export function BoxFace({ box }: { box: BoxData }) {
  const state = box.state ?? 'default';
  return (
    <div
      data-state={state}
      className={`flex h-10 min-w-9 items-center justify-center rounded-lg border px-1.5 whitespace-pre sm:px-2 font-mono text-[15px] font-medium transition-[color,background-color,border-color,box-shadow,opacity] duration-300 sm:h-12 sm:min-w-12 lg:h-13 lg:min-w-13 lg:text-[17px] ${stateClass[state]}`}
    >
      {box.value}
    </div>
  );
}

type Props = {
  box: BoxData;
  /** Position in the row, used to stagger boxes that appear together. */
  order: number;
  /** True when the last move was one step forward, the only time boxes fly. */
  forward: boolean;
  /** The expression that produced this box, if any. box.from wins over it. */
  popFrom?: RefObject<HTMLElement | null>;
};

export function Box({ box, order, forward, popFrom }: Props) {
  // The slot never moves, so it is safe to measure while the box inside it is animating.
  const slot = useRef<HTMLDivElement>(null);
  const mover = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  // Only the first appearance is animated here. Later changes are CSS transitions on the face.
  useLayoutEffect(() => {
    if (!slot.current || !mover.current) return;
    if (reduced) {
      mover.current.style.opacity = '1';
      return;
    }
    const source = box.from
      ? slot.current.closest('[data-viz]')?.querySelector(`[data-box="${CSS.escape(box.from)}"]`)
      : popFrom?.current;
    const from = forward ? source?.getBoundingClientRect() : undefined;
    if (from) {
      const to = slot.current.getBoundingClientRect();
      const x = from.left + from.width / 2 - (to.left + to.width / 2);
      const y = from.top + from.height / 2 - (to.top + to.height / 2);
      const controls = animate(
        mover.current,
        { x: [x, 0], y: [y, 0], scale: [0.6, 1], opacity: [0, 1] },
        { type: 'spring', stiffness: 75, damping: 13, opacity: { duration: 0.15 } },
      );
      return () => controls.stop();
    }
    const delay = order * 0.05;
    const controls = animate(
      mover.current,
      { scale: [0.6, 1], opacity: [0, 1] },
      { type: 'spring', stiffness: 320, damping: 22, delay, opacity: { duration: 0.2, delay } },
    );
    return () => controls.stop();
  }, []);

  return (
    <div ref={slot} data-box={box.id}>
      <div ref={mover} className="relative z-10" style={{ opacity: 0 }}>
        <BoxFace box={box} />
      </div>
    </div>
  );
}
