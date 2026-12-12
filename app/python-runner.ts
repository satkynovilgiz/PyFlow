export type Graded = { results: { passed: boolean; actual?: string; error?: string; line?: number | null }[]; failure: { error: string; line: number | null } | null };
export type PythonReply =
  | { status: 'message' | 'output' | 'traceback'; text: string }
  | ({ status: 'graded' } & Graded);
type Job = { source: string; tests?: { call: string; expected: string }[] };

// Pyodide is large, so note cards and exercises share one worker that starts on first use.
const loadLimit = 60_000;
const runLimit = 5_000;
let worker: Worker | null = null;
let queue: Promise<unknown> = Promise.resolve();
let cancel: ((message: string) => void) | null = null;

export function stopPython() {
  cancel?.('Run stopped.');
}

function runNow(job: Job): Promise<PythonReply> {
  return new Promise(resolve => {
    let timer: ReturnType<typeof setTimeout>;
    const finish = (reply: PythonReply) => { clearTimeout(timer); cancel = null; resolve(reply); };
    const abort = (message: string) => { worker?.terminate(); worker = null; finish({ status: 'message', text: message }); };
    cancel = abort;
    timer = setTimeout(() => abort('Python could not start. Check your connection and try again.'), loadLimit);
    try {
      worker ??= new Worker('/python-worker.js');
      worker.onerror = () => abort('Python could not start. Check your connection and try again.');
      worker.onmessage = ({ data }: MessageEvent<PythonReply | { status: 'ready' }>) => {
        if (data.status !== 'ready') return finish(data);
        clearTimeout(timer);
        timer = setTimeout(() => abort('Stopped after 5 seconds. Check for a loop that never ends.'), runLimit);
      };
      worker.postMessage({ ...job, localized: true, announce: true });
    } catch { abort('This browser could not start the Python worker.'); }
  });
}

export function askPython(job: Job): Promise<PythonReply> {
  const reply = queue.then(() => runNow(job));
  queue = reply;
  return reply;
}
