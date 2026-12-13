// Runs solutions with Pyodide. The page stops this worker when a solution takes too long.
const base = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
let judge;

async function start() {
  importScripts(base + 'pyodide.js');
  const [runtime, source] = await Promise.all([self.loadPyodide({ indexURL: base }), fetch('/python/judge.py').then(response => {
    if (!response.ok) throw new Error('judge.py is missing');
    return response.text();
  })]);
  runtime.runPython(source);
  judge = runtime.globals.get('judge');
}
const ready = start().then(() => self.postMessage({ status: 'ready' }), () => self.postMessage({ status: 'failed' }));

self.onmessage = async ({ data }) => {
  await ready;
  if (!judge) return;
  self.postMessage({ status: 'started' });
  try {
    self.postMessage({ status: 'done', reply: JSON.parse(judge(JSON.stringify(data), index => self.postMessage({ status: 'test', index }))) });
  } catch {
    self.postMessage({ status: 'crashed' });
  }
};
