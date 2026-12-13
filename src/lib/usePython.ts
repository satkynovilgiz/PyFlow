import { useCallback, useEffect, useRef, useState } from 'react';
import { runPython, stopPython, type RunResult, type TestCase } from './pyodide';

export type OutputChunk = { stream: 'stdout' | 'stderr'; text: string };
export type RunState = { phase: 'idle' | 'loading' | 'running' } | { phase: 'done'; result: RunResult };

/** Runs code and keeps its output and state for one part of the page. */
export function usePython() {
  const [chunks, setChunks] = useState<OutputChunk[]>([]);
  const [state, setState] = useState<RunState>({ phase: 'idle' });
  const mounted = useRef(false);
  const running = useRef(false);

  // The worker is shared, so only stop it if the code in it is ours.
  const stop = useCallback(() => { if (running.current) stopPython(); }, []);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      stop();
    };
  }, [stop]);

  const run = useCallback(async (code: string, tests?: TestCase[]) => {
    stop();
    setChunks([]);
    setState({ phase: 'loading' });
    const handlers = {
      onStart: () => setState({ phase: 'running' }),
      onOutput: (stream: OutputChunk['stream'], text: string) => setChunks((old) => [...old, { stream, text }]),
    };
    const finished = runPython(code, handlers, tests);
    running.current = true;
    const result = await finished;
    running.current = false;
    if (mounted.current) setState({ phase: 'done', result });
    return result;
  }, [stop]);

  return { chunks, state, busy: state.phase === 'loading' || state.phase === 'running', run, stop };
}
