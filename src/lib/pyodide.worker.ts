import type { PythonError, TestResult, WorkerMessage, WorkerRequest } from './pyodide';

const base = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';
const outputLimit = 100_000;

type Writer = { write: (bytes: Uint8Array) => number; isatty: boolean };
type Pyodide = {
  runPython: (code: string) => unknown;
  setStdin: (options: { stdin: () => undefined }) => void;
  setStdout: (options: Writer) => void;
  setStderr: (options: Writer) => void;
};
type PyodideModule = { loadPyodide: (options: { indexURL: string }) => Promise<Pyodide> };

const post = (message: WorkerMessage) => self.postMessage(message);

// Runs user code as main.py and reports errors without PyFlow's own frames.
const setup = `
import contextlib, io, json, linecache, sys, traceback

def _pyflow_test(test, names):
    try:
        with contextlib.redirect_stdout(io.StringIO()):
            got = eval(test["call"], names)
        expected = eval(test["expected"], {})
        # 1 == True in Python, but a learner who returns 1 has not answered a True or False question.
        passed = bool(got == expected) and isinstance(got, bool) == isinstance(expected, bool)
        shown = repr(got)
    except BaseException as exc:
        passed, shown = False, traceback.format_exception_only(exc)[-1].strip()
    return {**test, "passed": passed, "got": shown if len(shown) <= 200 else shown[:200] + "..."}

def _pyflow_run(source, tests):
    linecache.cache["main.py"] = (len(source), None, source.splitlines(True), "main.py")
    error = None
    names = {"__name__": "__main__"}
    try:
        exec(compile(source, "main.py", "exec"), names)
    except SystemExit:
        pass
    except BaseException as exc:
        trace = exc.__traceback__.tb_next
        lines = [f.lineno for f in traceback.extract_tb(trace) if f.filename == "main.py"]
        line = lines[-1] if lines else getattr(exc, "lineno", None)
        error = {
            "line": line,
            "summary": traceback.format_exception_only(exc)[-1].strip(),
            "traceback": "".join(traceback.format_exception(type(exc), exc, trace)).rstrip(),
        }
    results = [] if error else [_pyflow_test(test, names) for test in json.loads(tests)]
    sys.stdout.flush()
    sys.stderr.flush()
    return json.dumps({"error": error, "results": results})

_pyflow_run
`;

let written = 0;
let messages = 0;
let lastFlush = 0;
let pending = '';
let pendingStream: 'stdout' | 'stderr' = 'stdout';

function flush() {
  if (pending) post({ type: 'output', stream: pendingStream, text: pending });
  pending = '';
  messages += 1;
  lastFlush = performance.now();
}

function writer(stream: 'stdout' | 'stderr'): Writer {
  const decoder = new TextDecoder();
  return {
    isatty: true, // makes Python send each line as soon as it is printed
    write(bytes) {
      if (written >= outputLimit) return bytes.length;
      if (stream !== pendingStream) flush();
      pendingStream = stream;
      pending += decoder.decode(bytes, { stream: true });
      written += bytes.length;
      if (written >= outputLimit) pending += '\n... output cut off after 100,000 characters\n';
      // Send the first lines at once, then in batches so a fast loop cannot flood the page.
      if (messages < 100 || written >= outputLimit || performance.now() - lastFlush > 50) flush();
      return bytes.length;
    },
  };
}

async function load() {
  const module = (await import(/* @vite-ignore */ `${base}pyodide.mjs`)) as PyodideModule;
  const pyodide = await module.loadPyodide({ indexURL: base });
  pyodide.setStdin({ stdin: () => undefined });
  pyodide.setStdout(writer('stdout'));
  pyodide.setStderr(writer('stderr'));
  return pyodide.runPython(setup) as (source: string, tests: string) => string;
}

const ready = load();
ready.then(
  () => post({ type: 'ready' }),
  () => post({ type: 'load-failed' }),
);

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const run = await ready;
  written = 0;
  messages = 0;
  const { code, tests } = event.data;
  const outcome = JSON.parse(run(code, JSON.stringify(tests))) as { error: PythonError | null; results: TestResult[] };
  flush();
  post({ type: 'done', ...outcome });
};
