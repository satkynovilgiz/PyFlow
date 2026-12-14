import { lazy, Suspense, useState, type ReactNode } from 'react';
import { loadDraft, saveDraft } from '../lib/drafts';
import type { RunResult, TestCase } from '../lib/pyodide';
import { usePython } from '../lib/usePython';
import { Console } from './Console';

const Editor = lazy(() => import('./Editor'));

type Props = {
  /** Edits are saved in the browser under this id. */
  id: string;
  initialCode: string;
  /** Adds a Submit button that runs these against the code. */
  tests?: TestCase[];
  onSubmitted?: (result: RunResult) => void;
  /** Called when a new run starts, so old test results can be cleared. */
  onRunStart?: () => void;
  children?: ReactNode;
};

const button = 'h-9 w-20 rounded-lg text-sm font-medium transition-colors';

/** An editor, a Run button and an output console. Children go below them. */
export function Playground({ id, initialCode, tests, onSubmitted, onRunStart, children }: Props) {
  const [code, setCode] = useState(() => loadDraft(id) ?? initialCode);
  const { chunks, state, busy, run, stop } = usePython();

  const edit = (next: string) => {
    setCode(next);
    saveDraft(id, next === initialCode ? null : next);
  };

  const start = () => {
    onRunStart?.();
    void run(code);
  };

  const submit = async () => {
    onRunStart?.();
    const result = await run(code, tests);
    onSubmitted?.(result);
  };

  return (
    <div
      className="overflow-hidden rounded-2xl border border-line bg-panel"
      onKeyDownCapture={(event) => {
        if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey)) return;
        // Caught before the editor, which would add a line.
        event.preventDefault();
        event.stopPropagation();
        if (!busy) start();
      }}
    >
      <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
        <span className="font-mono text-[13px] text-muted">main.py</span>
        <button
          type="button"
          onClick={() => edit(initialCode)}
          disabled={code === initialCode}
          className="ml-auto h-9 rounded-lg px-2 text-sm text-muted transition-colors enabled:hover:text-ink disabled:opacity-40 sm:px-3"
        >
          Reset
        </button>
        {busy ? (
          <button type="button" onClick={stop} className={`${button} border border-error text-error hover:bg-error/10`}>Stop</button>
        ) : (
          <>
            <button type="button" onClick={start} title="Ctrl + Enter" className={`${button} ${tests ? 'border border-box-line hover:bg-box' : 'bg-dot text-page hover:bg-call'}`}>Run</button>
            {tests && <button type="button" onClick={submit} className={`${button} bg-dot text-page hover:bg-call`}>Submit</button>}
          </>
        )}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-2">
        <div className="min-h-[220px] border-b border-line lg:border-r lg:border-b-0">
          <Suspense fallback={<p className="p-4 text-sm text-muted">Loading editor...</p>}>
            <Editor value={code} onChange={edit} />
          </Suspense>
        </div>
        <Console chunks={chunks} state={state} />
      </div>
      {children}
    </div>
  );
}
