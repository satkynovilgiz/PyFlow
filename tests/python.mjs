import { spawnSync } from 'node:child_process';

// Windows prints \r\n, so compare every platform against the \n used in the lessons.
export function runPython(source, args = [], input = '') {
  const run = spawnSync('python3', ['-c', source, ...args], {
    encoding: 'utf8', input, env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
  });
  return { status: run.status, stdout: run.stdout?.replaceAll('\r\n', '\n') ?? '', stderr: run.stderr?.replaceAll('\r\n', '\n') ?? String(run.error) };
}
