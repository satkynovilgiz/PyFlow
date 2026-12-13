import { motion } from 'framer-motion';
import { memo, useRef, type ReactNode, type RefObject } from 'react';
import type { Expression, HeadingPart, Marker, Row, Step } from '../lessons/types';
import { Box, BoxFace } from './Box';

type Render = (step: Step) => ReactNode;

/** Invisible copies of every step, stacked in one grid cell. They keep the section as tall as its tallest step. */
const Sizer = memo(function Sizer({ steps, render }: { steps: Step[]; render: Render }) {
  return steps.map((step, i) => (
    <div key={i} aria-hidden className="pointer-events-none invisible col-start-1 row-start-1 min-w-0">{render(step)}</div>
  ));
});

/** A section that never changes height between steps. `render` must be a constant function. */
function Stable({ steps, render, children }: { steps: Step[]; render: Render; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)]">
      <Sizer steps={steps} render={render} />
      <div className="col-start-1 row-start-1 min-w-0">{children}</div>
    </div>
  );
}

function MarkerLine({ marker, atEnd }: { marker: Marker; atEnd?: boolean }) {
  return (
    <motion.span
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`absolute -top-1 -bottom-2 w-0.5 rounded ${atEnd ? '-right-[5px]' : '-left-[5px]'}`}
      style={{ background: marker.color }}
    >
      <span className="absolute top-full left-1/2 -translate-x-1/2 font-mono text-[11px]" style={{ color: marker.color }}>
        {marker.label}
      </span>
    </motion.span>
  );
}

type RowProps = { row: Row; markers?: Marker[]; ghost?: boolean; forward?: boolean; popFrom?: RefObject<HTMLElement | null> };

function RowView({ row, markers = [], ghost, forward = false, popFrom }: RowProps) {
  const last = row.boxes.length - 1;
  return (
    <div data-row={ghost ? undefined : row.name} className={`flex items-center gap-2 sm:gap-3 ${markers.length ? 'pb-7' : ''}`}>
      {row.name && <span className="w-12 shrink-0 font-mono text-[12px] leading-4 text-muted sm:w-16 sm:text-[13px]">{row.name}</span>}
      <div className="flex min-h-10 min-w-0 flex-wrap items-center gap-1.5 sm:min-h-12 sm:gap-2 lg:min-h-13">
        {row.boxes.length === 0 && <span className="font-mono text-[13px] text-gutter">empty</span>}
        {row.boxes.map((box, i) => (
          <div key={box.id} className="relative text-center">
            {box.label !== undefined && <div className="pb-1 font-mono text-[11px] text-muted">{box.label}</div>}
            {ghost
              ? <BoxFace box={box} />
              : <Box box={box} order={i} forward={forward} popFrom={box.state === 'kept' ? popFrom : undefined} />}
            {box.sublabel !== undefined && <div className="pt-1 font-mono text-[11px] text-muted">{box.sublabel}</div>}
            {!ghost && markers
              .filter((marker) => marker.index === i || (i === last && marker.index > last))
              .map((marker) => <MarkerLine key={marker.label} marker={marker} atEnd={marker.index > i} />)}
          </div>
        ))}
      </div>
    </div>
  );
}

type ColumnProps = { rows: Row[]; active: number | null; ghost?: boolean; forward?: boolean };

function ColumnsView({ rows, active, ghost, forward = false }: ColumnProps) {
  const count = Math.max(0, ...rows.map((row) => row.boxes.length));
  return (
    <div className="flex gap-2 sm:gap-3">
      <div className="flex w-12 shrink-0 flex-col gap-2 py-1.5 sm:w-16">
        {rows.map((row, r) => (
          <span key={r} className="flex h-10 items-center font-mono text-[12px] text-muted sm:h-12 sm:text-[13px] lg:h-13">{row.name}</span>
        ))}
      </div>
      <div className="flex min-w-0 flex-wrap gap-1">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="relative flex flex-col gap-2 p-1.5">
            {!ghost && active === i && (
              <motion.div
                layoutId="column-frame"
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                className="absolute inset-0 rounded-xl border-2 border-active bg-active-bg/40 shadow-[0_0_18px_rgba(229,217,122,0.3)]"
              />
            )}
            {rows.map((row) => {
              const box = row.boxes[i];
              if (!box) return null;
              return ghost ? <BoxFace key={box.id} box={box} /> : <Box key={box.id} box={box} order={i} forward={forward} />;
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

const DataRows = ({ step, ghost, forward }: { step: Step; ghost?: boolean; forward?: boolean }) => {
  const rows = dataRows(step);
  if (step.columns) return <ColumnsView rows={rows} active={step.columns.active} ghost={ghost} forward={forward} />;
  return (
    <div className="space-y-4">
      {rows.map((row, i) => <RowView key={row.name ?? i} row={row} markers={i === 0 ? step.markers : undefined} ghost={ghost} forward={forward} />)}
    </div>
  );
};

const Heading = ({ parts = [] }: { parts?: HeadingPart[] }) => (
  <p className="font-mono text-xl font-medium whitespace-pre sm:text-2xl lg:text-[28px] lg:leading-9">
    {parts.map((part, i) => <span key={i} style={{ color: part.color }}>{part.text}</span>)}
  </p>
);

const expressionClass: Record<Expression['state'], string> = {
  active: 'border-active bg-active-bg text-ink shadow-[0_0_18px_rgba(229,217,122,0.25)]',
  kept: 'border-kept bg-kept-bg text-kept-ink',
  dim: 'border-box-line bg-box text-muted opacity-80',
};

function Expressions({ items = [], lastRef }: { items?: Expression[]; lastRef?: RefObject<HTMLDivElement | null> }) {
  return (
    <div className="flex flex-wrap gap-2 sm:gap-3">
      {items.map((item, i) => (
        <div
          key={i}
          ref={i === items.length - 1 ? lastRef : undefined}
          className={`rounded-lg border px-3 py-2 font-mono text-[13px] whitespace-pre transition-[color,background-color,border-color,box-shadow,opacity] duration-300 sm:text-[14px] lg:text-[15px] ${expressionClass[item.state]}`}
        >
          {item.text}
        </div>
      ))}
    </div>
  );
}

function Vars({ vars = [] }: { vars?: Step['vars'] }) {
  return (
    <div className="space-y-1 font-mono text-[13px] sm:text-[14px] lg:text-[15px]">
      {vars.map((v) => (
        <div key={v.name} className="break-words">
          <span className="text-muted">{v.name} = </span>
          <span className={`transition-colors duration-300 ${v.highlight ? 'text-kept-ink' : 'text-ink'}`}>{v.value}</span>
        </div>
      ))}
    </div>
  );
}

function Printed({ lines = [] }: { lines?: string[] }) {
  if (lines.length === 0) return null;
  return (
    <div className="flex gap-4 font-mono text-[13px] leading-5 sm:text-[14px]">
      <span className="text-[12px] text-muted">print</span>
      <div className="min-w-0 break-words whitespace-pre-wrap">
        {lines.map((line, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}>{line || ' '}</motion.div>
        ))}
      </div>
    </div>
  );
}

// Expressions are drawn between the data and the last row, so results drop down into that row.
const split = (step: Step) => step.columns?.rows ?? Math.max(1, step.rows.length - 1);
const dataRows = (step: Step) => step.rows.slice(0, split(step));
const resultRow = (step: Step) => step.rows[split(step)];
const captionClass = 'text-[13px] leading-5 text-muted sm:text-sm';

const sizes = {
  heading: (s: Step) => s.heading && <Heading parts={s.heading} />,
  data: (s: Step) => <DataRows step={s} ghost />,
  expressions: (s: Step) => <Expressions items={s.expressions} />,
  result: (s: Step) => { const row = resultRow(s); return row && <RowView row={row} ghost />; },
  vars: (s: Step) => <Vars vars={s.vars} />,
  printed: (s: Step) => <Printed lines={s.printed} />,
  caption: (s: Step) => <p className={captionClass}>{s.caption}</p>,
};

type Props = { steps: Step[]; index: number; forward: boolean };

export function VizPane({ steps, index, forward }: Props) {
  const lastExpression = useRef<HTMLDivElement>(null);
  const step = steps[index];
  if (!step) return null;
  const result = resultRow(step);
  const popFrom = step.expressions?.at(-1)?.state === 'kept' ? lastExpression : undefined;
  // A section that no step uses takes no room.
  const uses = (key: 'heading' | 'expressions' | 'vars' | 'printed') => steps.some((s) => s[key]?.length);

  return (
    <div data-viz className="flex h-full flex-col gap-5 p-4 sm:p-6">
      {uses('heading') && (
        <Stable steps={steps} render={sizes.heading}>{step.heading && <Heading parts={step.heading} />}</Stable>
      )}
      <Stable steps={steps} render={sizes.data}><DataRows step={step} forward={forward} /></Stable>
      {uses('expressions') && (
        <Stable steps={steps} render={sizes.expressions}>
          <Expressions items={step.expressions} lastRef={lastExpression} />
        </Stable>
      )}
      {steps.some(resultRow) && (
        <Stable steps={steps} render={sizes.result}>
          {result && <RowView key={result.name} row={result} forward={forward} popFrom={popFrom} />}
        </Stable>
      )}
      {uses('vars') && <Stable steps={steps} render={sizes.vars}><Vars vars={step.vars} /></Stable>}
      {uses('printed') && <Stable steps={steps} render={sizes.printed}><Printed lines={step.printed} /></Stable>}
      <div className="mt-auto border-t border-line pt-3" aria-live="polite">
        <Stable steps={steps} render={sizes.caption}>
          <motion.p key={index} data-testid="caption" className={captionClass} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
            {step.caption}
          </motion.p>
        </Stable>
      </div>
    </div>
  );
}
