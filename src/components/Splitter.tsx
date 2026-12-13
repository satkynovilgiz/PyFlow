'use client';

import { useRef, type KeyboardEvent, type PointerEvent } from 'react';

// The divider between two panels. It reports the share of the parent, in percent, that the first panel should take.
export function Splitter({ direction, value, onChange, label, className = '' }: { direction: 'row' | 'column'; value: number; onChange: (value: number) => void; label: string; className?: string }) {
  const handle = useRef<HTMLDivElement>(null);
  const row = direction === 'row';
  const set = (next: number) => onChange(Math.max(20, Math.min(80, next)));
  function drag(event: PointerEvent<HTMLDivElement>) {
    const box = handle.current?.parentElement?.getBoundingClientRect();
    if (!box || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    set(row ? (event.clientX - box.left) / box.width * 100 : (event.clientY - box.top) / box.height * 100);
  }
  function key(event: KeyboardEvent) {
    const step = { ArrowLeft: -2, ArrowUp: -2, ArrowRight: 2, ArrowDown: 2 }[event.key];
    if (step) { event.preventDefault(); set(value + step); }
  }
  return <div ref={handle} role="separator" tabIndex={0} aria-label={label} aria-orientation={row ? 'vertical' : 'horizontal'} aria-valuenow={Math.round(value)} aria-valuemin={20} aria-valuemax={80}
    onPointerDown={event => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); }} onPointerMove={drag} onKeyDown={key} onDoubleClick={() => set(row ? 44 : 62)}
    className={`group grid shrink-0 touch-none place-items-center ${row ? 'cursor-col-resize' : 'cursor-row-resize'} ${className}`}>
    <span className={`rounded-full bg-line transition-colors duration-150 group-hover:bg-accent group-active:bg-accent ${row ? 'h-10 w-[3px]' : 'h-[3px] w-10'}`} /></div>;
}
