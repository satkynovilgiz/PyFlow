import type { Frame, SceneItem, Text, Walkthrough } from '../../content/walkthroughs/types.ts';

export type TraceValue = { type: string; items?: string[]; more?: boolean; repr?: string };
export type TraceStep = { line: number | null; func: string; vars: Record<string, TraceValue>; stdout: string; end?: boolean };
export type Trace = { steps: TraceStep[]; error: string | null; limit: number | null };

// Importing these libraries runs thousands of lines, which makes tracing too slow to be useful.
export const canTrace = (source: string) => !/^\s*(?:import|from)\s[^\n]*\b(?:numpy|pandas|sqlite3)\b/m.test(source);

function variable(name: string, value: TraceValue, before: TraceValue | undefined, compare: boolean): SceneItem {
  const changed = compare && JSON.stringify(value) !== JSON.stringify(before);
  if (!value.items) return { kind: 'assign', name, value: value.repr ?? '', fresh: changed };
  const cells = value.items.map((item, index) => ({
    value: item, state: compare && item !== before?.items?.[index] ? 'active' as const : 'idle' as const,
  }));
  return { kind: 'row', label: name, cells: value.more ? [...cells, { value: '…', state: 'dim' as const }] : cells };
}

export function traceWalkthrough(source: string, { steps, error, limit }: Trace): Walkthrough {
  const lastInside = new Map<string, TraceStep>();
  const frames = steps.map((step, index): Frame => {
    // Compare with the previous step of the same function, because each function has its own names.
    const before = lastInside.get(step.func);
    lastInside.set(step.func, step);
    const scene: SceneItem[] = step.func === '<module>' ? [] : [{ kind: 'scope', name: step.func }];
    for (const [name, value] of Object.entries(step.vars)) scene.push(variable(name, value, before?.vars[name], index > 0));
    if (step.stdout) {
      const fresh = step.stdout !== steps[index - 1]?.stdout;
      const lines = step.stdout.replace(/\n$/, '').split('\n').slice(-12);
      scene.push({ kind: 'print', stacked: true, items: lines.map((text, i) => ({ text, active: fresh && i === lines.length - 1 })) });
    }
    if (!step.end) return { line: step.line, scene, ms: 900, caption: { en: `about to run line ${step.line}`, ru: `сейчас выполнится строка ${step.line}` } };
    const failedAt = error ? steps[index - 1]?.line ?? null : null;
    const caption: Text = error ? { en: error, ru: error }
      : limit ? { en: `stopped after ${limit} steps: is there an endless loop?`, ru: `остановлено после ${limit} шагов: нет ли здесь бесконечного цикла?` }
      : { en: 'finished', ru: 'готово' };
    return { line: failedAt, scene, caption, error: Boolean(error || limit) };
  });
  return {
    id: 'trace', lesson: '', file: 'main.py', code: source.replace(/\n+$/, ''), output: steps.at(-1)?.stdout ?? '', frames,
    title: { en: 'Your code', ru: 'Ваш код' }, topic: { en: 'your code, step by step', ru: 'ваш код по шагам' }, summary: { en: '', ru: '' },
  };
}
