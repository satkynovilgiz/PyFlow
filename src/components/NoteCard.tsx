import { useState } from 'react';
import type { RunResult } from '../lib/pyodide';
import { usePython } from '../lib/usePython';
import type { NoteCardData } from '../notes/types';
import { LoadingPython } from './Console';

const problem = (result: RunResult): string | null => {
  switch (result.status) {
    case 'ok': return null;
    case 'error': return result.error.summary;
    case 'timeout': return 'Stopped after 5 seconds.';
    case 'stopped': return 'Stopped.';
    case 'load-failed': return 'Python could not load. Check your connection and try again.';
  }
};

const box = 'min-w-0 overflow-x-auto rounded p-3 font-mono text-[12px] leading-5 sm:text-[13px]';

function CopyButton({ text, title }: { text: string; title: string }) {
  const [label, setLabel] = useState('Copy');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setLabel('Copied');
    } catch {
      setLabel('Failed');
    }
    setTimeout(() => setLabel('Copy'), 1500);
  };
  return (
    <button type="button" onClick={copy} aria-label={`${label} ${title}`} className="min-w-12 text-right text-xs font-medium text-[#3b5ba5] hover:underline print:hidden">
      {label}
    </button>
  );
}

export function NoteCard({ card }: { card: NoteCardData }) {
  const { chunks, state, busy, run, stop } = usePython();
  const output = state.phase === 'idle' ? card.output : chunks.map((chunk) => chunk.text).join('').replace(/\n$/, '');
  const error = state.phase === 'done' ? problem(state.result) : null;

  return (
    <article className="break-inside-avoid rounded-md border border-l-4 border-dashed border-[#9fb7d9] bg-[#fffdf6] p-3 [border-left-color:#3b5ba5] [border-left-style:solid] sm:p-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-serif text-lg font-semibold italic">{card.title}</h3>
        <button
          type="button"
          onClick={() => (busy ? stop() : void run(card.code))}
          aria-label={`${busy ? 'Stop' : 'Run'} ${card.title}`}
          className="h-9 shrink-0 rounded-md border border-[#3b5ba5] px-3 text-sm font-medium text-[#3b5ba5] transition-colors hover:bg-[#3b5ba5] hover:text-white print:hidden"
        >
          {busy ? '■ Stop' : '▶ Run'}
        </button>
      </div>
      <p className="mt-1 font-note text-[15px] leading-6 text-[#c62828] italic">{card.note}</p>
      <div className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">
        <div className="flex min-w-0 flex-col">
          <div className="mb-1 flex items-baseline justify-between">
            <h4 className="text-xs font-semibold text-[#3b5ba5]">Python Code</h4>
            <CopyButton text={card.code} title={card.title} />
          </div>
          <pre tabIndex={0} className={`${box} flex-1 border border-[#c9c9c9] bg-white`}>{card.code}</pre>
        </div>
        <div className="flex min-w-0 flex-col">
          <h4 className="mb-1 text-xs font-semibold text-[#3b5ba5]">{card.outputLabel ?? 'Output'}</h4>
          {/* The saved output stays underneath, invisible, so the card keeps its height during a run. */}
          <div aria-live="polite" className={`${box} grid flex-1 border border-dashed border-[#9fb7d9] bg-[#eef3fa]`}>
            <pre aria-hidden className="invisible col-start-1 row-start-1">{card.output}</pre>
            <div data-testid="note-output" className="col-start-1 row-start-1">
              {state.phase === 'loading' ? <LoadingPython /> : <pre>{output}</pre>}
              {error && <p className="whitespace-pre-wrap text-[#c62828]">{error}</p>}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
