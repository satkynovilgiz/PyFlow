import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { CodeText } from '../components/CodeText';
import { Page } from '../components/Page';
import { Playground } from '../components/Playground';
import { findExercise, lessons } from '../lessons';
import type { Exercise, Lesson } from '../lessons/types';
import { markExerciseDone, useProgress } from '../lib/progress';
import type { RunResult, TestResult } from '../lib/pyodide';
import { NotFound } from './NotFound';

const allExercises = lessons.flatMap((lesson) => lesson.exercises);

function Results({ results }: { results: TestResult[] }) {
  const passed = results.filter((result) => result.passed).length;
  return (
    <div role="status" className="border-t border-line p-4">
      <p className={`font-semibold ${passed === results.length ? 'text-kept-ink' : ''}`}>
        {passed === results.length ? 'All tests pass. Well done!' : `${passed} of ${results.length} tests pass`}
      </p>
      <ul className="mt-3 space-y-3">
        {results.map((result) => (
          <li key={result.call} className="flex gap-3 font-mono text-[13px] leading-6">
            <span role="img" aria-label={result.passed ? 'Passed' : 'Failed'}>{result.passed ? '✅' : '❌'}</span>
            <span className="min-w-0 break-words">
              {result.call}
              {!result.passed && (
                <span className="block text-muted">
                  expected <span className="text-kept-ink">{result.expected}</span>, got <span className="text-error">{result.got}</span>
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ExerciseView({ lesson, exercise }: { lesson: Lesson; exercise: Exercise }) {
  const { exercises: done } = useProgress();
  const [results, setResults] = useState<TestResult[]>([]);
  const [hint, setHint] = useState(false);
  const [solution, setSolution] = useState(false);
  const next = allExercises[allExercises.indexOf(exercise) + 1];

  const submitted = (result: RunResult) => {
    if (result.status !== 'ok') return;
    setResults(result.results);
    if (result.results.every((test) => test.passed)) markExerciseDone(exercise.id);
  };

  const toggle = 'h-11 rounded-lg border border-line bg-panel px-4 text-sm font-medium transition-colors hover:border-box-line hover:bg-box';

  return (
    <Page title={exercise.title}>
      <p className="pt-6 text-sm"><Link to={`/lesson/${lesson.id}`} className="text-call hover:underline">Lesson {lesson.number}: {lesson.title}</Link></p>
      <nav aria-label="Exercises in this lesson" className="mt-4 flex gap-2">
        {lesson.exercises.map((item, i) => (
          <Link
            key={item.id}
            to={`/practice/${item.id}`}
            aria-label={`Exercise ${i + 1}: ${item.title}${done.includes(item.id) ? ', done' : ''}`}
            aria-current={item.id === exercise.id ? 'page' : undefined}
            className={`flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border px-3 font-mono text-sm transition-colors ${item.id === exercise.id ? 'border-active bg-active-bg' : 'border-line bg-panel hover:border-dot'}`}
          >
            {i + 1}{done.includes(item.id) && <span aria-hidden className="text-kept-ink">✓</span>}
          </Link>
        ))}
      </nav>
      <h1 className="mt-6 text-3xl font-bold tracking-tight">{exercise.title}</h1>
      <p className="mt-3 mb-6 max-w-[68ch] leading-7">{exercise.prompt}</p>

      <Playground id={exercise.id} initialCode={exercise.starter} tests={exercise.tests} onRunStart={() => setResults([])} onSubmitted={submitted}>
        {results.length > 0 && <Results results={results} />}
      </Playground>

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" aria-expanded={hint} onClick={() => setHint(!hint)} className={toggle}>{hint ? 'Hide hint' : 'Hint'}</button>
        <button type="button" aria-expanded={solution} onClick={() => setSolution(!solution)} className={toggle}>{solution ? 'Hide solution' : 'Show solution'}</button>
        {next && (
          <Link to={`/practice/${next.id}`} className="flex h-11 items-center rounded-lg px-4 text-sm font-medium text-call hover:underline sm:ml-auto">Next exercise</Link>
        )}
      </div>
      {hint && <p className="mt-4 max-w-[68ch] leading-7 text-badge">{exercise.hint}</p>}
      {solution && <div className="mt-4 rounded-2xl border border-line bg-panel p-4"><CodeText code={exercise.solution} /></div>}
    </Page>
  );
}

export function PracticePage() {
  const found = findExercise(useParams().id);
  const id = found?.exercise.id;
  useEffect(() => { window.scrollTo(0, 0); }, [id]);
  return found ? <ExerciseView key={id} {...found} /> : <NotFound />;
}
