import type { RunResult } from '../lib/pyodide';
import type { OutputChunk, RunState } from '../lib/usePython';

export const LoadingPython = () => (
  <span className="flex items-center gap-2.5 opacity-70">
    <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-current border-t-dot" />
    Loading Python...
  </span>
);

function Ending({ result, empty }: { result: RunResult; empty: boolean }) {
  switch (result.status) {
    case 'ok':
      return empty ? <p className="text-muted">Finished with no output. Use print() to show a value.</p> : null;
    case 'error':
      return (
        <div role="alert" className="text-error">
          <p className="font-semibold">
            {result.error.line !== null && `Line ${result.error.line}: `}{result.error.summary}
          </p>
          <pre className="mt-2 whitespace-pre-wrap opacity-80">{result.error.traceback}</pre>
        </div>
      );
    case 'timeout':
      return <p role="alert" className="text-error">Stopped after 5 seconds. Is there a loop that never ends?</p>;
    case 'stopped':
      return <p className="text-muted">Stopped.</p>;
    case 'load-failed':
      return <p role="alert" className="text-error">Python could not load. Check your internet connection, then press Run to try again.</p>;
  }
}

export function Console({ chunks, state }: { chunks: OutputChunk[]; state: RunState }) {
  return (
    <div className="flex min-h-40 flex-col">
      <div className="border-b border-line px-4 py-2 text-xs font-medium text-muted">Output</div>
      <div data-testid="console" aria-live="polite" className="max-h-96 flex-1 overflow-auto p-4 font-mono text-[13px] leading-6 break-words">
        {state.phase === 'idle' && <p className="text-muted">Press Run to see the output here.</p>}
        {state.phase === 'loading' && (
          <LoadingPython />
        )}
        {chunks.length > 0 && (
          <pre className="whitespace-pre-wrap">
            {chunks.map((chunk, i) => <span key={i} className={chunk.stream === 'stderr' ? 'text-error' : undefined}>{chunk.text}</span>)}
          </pre>
        )}
        {state.phase === 'done' && <Ending result={state.result} empty={chunks.length === 0} />}
      </div>
    </div>
  );
}
