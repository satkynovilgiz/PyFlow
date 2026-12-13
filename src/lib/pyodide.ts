export type PythonError = { line: number | null; summary: string; traceback: string };

export type TestCase = { call: string; expected: string };
/** "got" is the repr of the value, or the error if the call failed. */
export type TestResult = TestCase & { passed: boolean; got: string };

export type WorkerRequest = { code: string; tests: TestCase[] };
export type WorkerMessage =
  | { type: 'ready' }
  | { type: 'load-failed' }
  | { type: 'output'; stream: 'stdout' | 'stderr'; text: string }
  | { type: 'done'; error: PythonError | null; results: TestResult[] };

export type RunResult =
  | { status: 'ok'; results: TestResult[] }
  | { status: 'error'; error: PythonError }
  | { status: 'timeout' }
  | { status: 'stopped' }
  | { status: 'load-failed' };

export type RunHandlers = {
  /** Python has loaded and the code is running. */
  onStart?: () => void;
  onOutput?: (stream: 'stdout' | 'stderr', text: string) => void;
};

export const timeLimit = 5000;

// One worker is shared by the whole site. Killing it is the only way to stop an endless loop.
let worker: Worker | null = null;
let loaded = false;
let finish: ((result: RunResult) => void) | null = null;
let handlers: RunHandlers = {};
let timer: number | undefined;

function settle(result: RunResult) {
  window.clearTimeout(timer);
  const resolve = finish;
  finish = null;
  handlers = {};
  resolve?.(result);
}

function discard() {
  worker?.terminate();
  worker = null;
  loaded = false;
}

function begin() {
  handlers.onStart?.();
  timer = window.setTimeout(() => {
    discard();
    settle({ status: 'timeout' });
    startWorker(); // so the next run does not have to wait
  }, timeLimit);
}

function startWorker() {
  const created = new Worker(new URL('./pyodide.worker.ts', import.meta.url), { type: 'module' });
  const fail = () => {
    if (worker !== created) return;
    discard();
    settle({ status: 'load-failed' });
  };
  created.onerror = fail;
  created.onmessage = (event: MessageEvent<WorkerMessage>) => {
    if (worker !== created) return;
    const message = event.data;
    switch (message.type) {
      case 'ready':
        loaded = true;
        if (finish) begin();
        break;
      case 'load-failed':
        fail();
        break;
      case 'output':
        handlers.onOutput?.(message.stream, message.text);
        break;
      case 'done':
        settle(message.error ? { status: 'error', error: message.error } : { status: 'ok', results: message.results });
        break;
    }
  };
  worker = created;
  return created;
}

/**
 * Run code in the worker, then any tests against the names it defined.
 * Python is downloaded on the first call. A run in progress is stopped.
 */
export function runPython(code: string, nextHandlers: RunHandlers = {}, tests: TestCase[] = []): Promise<RunResult> {
  stopPython();
  return new Promise((resolve) => {
    finish = resolve;
    handlers = nextHandlers;
    const target = worker ?? startWorker();
    target.postMessage({ code, tests } satisfies WorkerRequest);
    if (loaded) begin();
  });
}

/** Stop the current run. Does nothing when no code is running. */
export function stopPython() {
  if (!finish) return;
  discard();
  settle({ status: 'stopped' });
  startWorker();
}
