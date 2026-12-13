'use client';

import { useSyncExternalStore } from 'react';
import type { Json, Problem } from '../problems/types';
import type { Verdict } from './progress';

export type JudgeError = { text: string; line: number | null };
export type CaseResult = { passed: boolean; stdout: string; ms: number; expected?: string; actual?: string; error?: JudgeError };
type Reply = { error?: JudgeError; stdout: string; results: CaseResult[] };
export type Outcome =
  | { verdict: Verdict; results: CaseResult[]; error?: JudgeError; stdout: string; passed: number; total: number; ms: number; stoppedAt?: number }
  | { verdict: 'unavailable'; text: string };
type Message = { status: 'ready' | 'failed' | 'started' | 'crashed' } | { status: 'test'; index: number } | { status: 'done'; reply: Reply };

export const timeLimit = 3000;
const loadLimit = 90_000;
type RuntimeState = 'idle' | 'loading' | 'ready';
let state: RuntimeState = 'idle';
let worker: Worker | null = null;
let receive: ((message: Message) => void) | null = null;
const listeners = new Set<() => void>();
function setState(next: RuntimeState) { state = next; listeners.forEach(notify => notify()); }

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export const useRuntime = () => useSyncExternalStore(subscribe, () => state, (): RuntimeState => 'idle');

function stop() { worker?.terminate(); worker = null; setState('idle'); }

// Starts Python in the background, so it is usually ready by the time the learner presses Run.
export function warmUp() {
  if (worker) return;
  setState('loading');
  try {
    worker = new Worker('/judge-worker.js');
    worker.onmessage = ({ data }: MessageEvent<Message>) => {
      if (data.status === 'ready') setState('ready');
      if (receive) receive(data);
      else if (data.status === 'failed') stop();
    };
    worker.onerror = () => { if (receive) receive({ status: 'failed' }); else stop(); };
  } catch { stop(); }
}

export type Case = { args: Json[]; expected?: Json };
export function judge(problem: Problem, source: string, cases: Case[], stopOnFail: boolean): Promise<Outcome> {
  return new Promise(resolve => {
    let current = 0;
    let timer: ReturnType<typeof setTimeout>;
    const finish = (outcome: Outcome) => { clearTimeout(timer); receive = null; resolve(outcome); };
    const unavailable = (text: string) => { stop(); finish({ verdict: 'unavailable', text }); };
    warmUp();
    if (!worker) return unavailable('This browser could not start Python.');
    timer = setTimeout(() => unavailable('Python took too long to load. Check your connection and try again.'), loadLimit);
    receive = message => {
      if (message.status === 'failed') unavailable('Python could not load. Check your connection and try again.');
      else if (message.status === 'crashed') unavailable('Python stopped unexpectedly. Run your code again.');
      else if (message.status === 'test') current = message.index;
      else if (message.status === 'started') {
        // Loading is over, so from here the clock measures only the solution.
        clearTimeout(timer);
        timer = setTimeout(() => {
          stop();
          warmUp();
          finish({ verdict: 'timeout', results: [], stdout: '', passed: current, total: cases.length, ms: timeLimit, stoppedAt: current });
        }, timeLimit);
      } else if (message.status === 'done') {
        const { results, error, stdout } = message.reply;
        const passed = results.filter(result => result.passed).length;
        const verdict: Verdict = error || results.some(result => result.error) ? 'error' : passed === cases.length ? 'accepted' : 'wrong';
        finish({ verdict, results, error, stdout, passed, total: cases.length, ms: results.reduce((sum, result) => sum + result.ms, 0) });
      }
    };
    worker.postMessage({
      source, cases, stopOnFail, kind: problem.kind, functionName: problem.functionName, compare: problem.compare,
      checker: problem.checker, inPlace: problem.inPlace, reference: cases.some(item => item.expected === undefined) ? problem.solution.code : undefined,
    });
  });
}
