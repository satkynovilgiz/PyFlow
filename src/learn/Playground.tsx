'use client';

import { useEffect, useRef, useState } from 'react';
import { Code2, Footprints, Play, RotateCcw, Square } from 'lucide-react';
import { CodeWalkthrough } from './CodeWalkthrough';
import { canTrace, traceWalkthrough, type Trace } from './trace-frames';
import type { Walkthrough } from '../../content/walkthroughs/types';
import { OutputComparison } from './OutputPrediction';
import { errorHelp, translate, type Language } from '../../content/i18n';

type RunResult = { status: 'message' | 'output' | 'traceback'; text: string; raw?: string };
type TraceResult = { status: 'trace' } & Trace;

export function Playground({ initial, code, update, input = '', language, predict = false, setup = '', editorLabel }: {
  initial: string; code: string; update: (code: string) => void; input?: string; language: Language; predict?: boolean; setup?: string; editorLabel?: string;
}) {
  const t = (key: string) => translate(language, key);
  const [output, setOutput] = useState<RunResult>({ status: 'message', text: '' });
  const [predictionOpen, setPredictionOpen] = useState(false);
  const [prediction, setPrediction] = useState('');
  const [guess, setGuess] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [traced, setTraced] = useState<Walkthrough | null>(null);
  const tracePanel = useRef<HTMLDivElement>(null);
  const source = setup ? setup + '\n' + code : code;
  const traceable = canTrace(source);
  const runScroll = useRef(0);
  const resultPanel = useRef<HTMLDivElement>(null);
  const playground = useRef<HTMLDivElement>(null);
  const worker = useRef<Worker | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => {
    clearTimeout(timer.current);
    worker.current?.terminate();
  }, []);
  function stop(message: string) {
    clearTimeout(timer.current);
    worker.current?.terminate();
    worker.current = null;
    setRunning(false);
    setOutput({ status: 'message', text: message });
  }
  useEffect(() => {
    if (!traced) return;
    tracePanel.current?.scrollIntoView({ block: 'nearest' });
    tracePanel.current?.querySelector<HTMLElement>('.walkthrough')?.focus({ preventScroll: true });
  }, [traced]);
  function run(trace = false) {
    if (running || (trace && !traceable)) return;
    setTraced(null);
    runScroll.current = window.scrollY;
    setGuess(!trace && predict && predictionOpen ? prediction : null);
    setRunning(true);
    setOutput({ status: 'message', text: worker.current ? 'Running Python…' : 'Loading Python…' });
    try {
      if (!worker.current) {
        worker.current = new Worker('/python-worker.js');
        worker.current.onerror = () => stop('Python could not start. Check your connection and try again.');
      }
      worker.current.onmessage = ({ data }: MessageEvent<RunResult | TraceResult>) => {
        clearTimeout(timer.current);
        setRunning(false);
        if (data.status === 'trace') {
          const printed = data.steps.at(-1)?.stdout.replace(/\n$/, '');
          const text = [printed, data.error].filter(Boolean).join('\n');
          setOutput(data.error ? { status: 'traceback', text } : text ? { status: 'output', text } : { status: 'message', text: 'Finished without printed output.' });
          setTraced(traceWalkthrough(source, data));
          return;
        }
        setOutput(data);
        requestAnimationFrame(() => {
          const focus = document.activeElement;
          if (Math.abs(window.scrollY - runScroll.current) < 90 &&
              (focus === document.body || playground.current?.contains(focus))) {
            resultPanel.current?.scrollIntoView({ block: 'nearest' });
          }
        });
      };
      timer.current = setTimeout(() => stop('The run timed out. Check for a long loop or a slow connection.'), 60000);
      worker.current.postMessage({ source, input, localized: true, trace, capture: predict && predictionOpen });
    } catch {
      stop('This browser could not start the Python worker.');
    }
  }
  return <div className="editor-experience">
    {predict && <details className="prediction" open={predictionOpen} onToggle={event => setPredictionOpen(event.currentTarget.open)}>
      <summary>{language === 'ru' ? 'Предскажи вывод' : 'Predict the output'}</summary>
      <label className="input-label">{language === 'ru' ? 'Что напечатает этот код?' : 'What will this code print?'}
        <textarea rows={3} spellCheck={false} value={prediction} onChange={event => setPrediction(event.target.value)} />
      </label>
      <p>{language === 'ru' ? 'Запустите код ниже, чтобы сравнить вывод с прогнозом. Можно свернуть прогноз и запустить код без сравнения.' : 'Run the code below to compare. You can close the prediction and run the code on its own.'}</p>
    </details>}
    <div className="playground" ref={playground}>
    <div className="editor-bar"><span><Code2 size={17} /> <span className="editor-file">main.py</span></span><div>
      <button type="button" onClick={() => { stop(''); setTraced(null); update(initial); }}><RotateCcw size={14} /> {t('Reset')}</button>
      {running && <button type="button" onClick={() => stop('Run stopped.')}><Square size={14} /> {t('Stop')}</button>}
      {traceable && <button type="button" disabled={running} onClick={() => run(true)}><Footprints size={14} /> {t('Step through')}</button>}
      <button type="button" className="run" disabled={running} onClick={() => run()}><Play size={14} /> {t('Run')}</button>
    </div></div>
    <textarea aria-label={editorLabel ?? t('Python code')} spellCheck={false} value={code} style={{ height: Math.max(102, (code.split('\n').length + 1) * 23 + 25) }}
      onChange={event => { setTraced(null); update(event.target.value); }} onKeyDown={event => {
        if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') { event.preventDefault(); run(); }
      }} />
    <div className="output-label">{t('Output')}</div>
    <div role="status" ref={resultPanel}>
      <pre className="output" data-failed={output.status === 'traceback'} lang={output.status === 'traceback' ? 'en' : undefined}>
        {output.status === 'message' ? t(output.text || 'Run the code to see its output.') : output.text}
      </pre>
      {output.status === 'traceback' && <p className="traceback-help">{errorHelp(language, output.text)}</p>}
    </div>
    </div>
    {!traceable && <p className="trace-note">{t('Step through is off for programs that use NumPy, pandas or SQLite. Tracing them is too slow.')}</p>}
    {traced && <div className="trace-result" ref={tracePanel}><CodeWalkthrough walkthrough={traced} language={language} /></div>}
    {guess !== null && output.raw !== undefined && <OutputComparison language={language} guess={guess} actual={output.raw} />}
  </div>;
}
