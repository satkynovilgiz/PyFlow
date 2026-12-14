import { useState } from 'react';
import { Link } from 'react-router';
import { Page } from '../components/Page';
import { lessons } from '../lessons';
import { notes } from '../notes';
import { resetProgress, useProgress } from '../lib/progress';

function ResetProgress() {
  const [asking, setAsking] = useState(false);
  const button = 'h-11 rounded-lg px-3 font-medium';
  if (!asking) {
    return <button type="button" onClick={() => setAsking(true)} className={`${button} -ml-3 text-muted hover:text-ink`}>Reset progress</button>;
  }
  return (
    <div role="group" aria-label="Reset progress" className="flex flex-wrap items-center gap-2">
      <span>Delete all progress and saved code in this browser?</span>
      <button type="button" autoFocus onClick={() => setAsking(false)} className={`${button} border border-line hover:bg-box`}>Keep it</button>
      <button type="button" onClick={() => { resetProgress(); setAsking(false); }} className={`${button} text-error hover:bg-error/10`}>Delete</button>
    </div>
  );
}

export function Home() {
  const progress = useProgress();
  const done = lessons.filter((lesson) => progress.lessons.includes(lesson.id)).length;
  const next = lessons.find((lesson) => !progress.lessons.includes(lesson.id)) ?? lessons[0];

  return (
    <Page>
      <section className="py-14 sm:py-20">
        <h1 className="max-w-[14ch] text-4xl font-bold tracking-tight sm:text-6xl">Learn Python by watching it run.</h1>
        <p className="mt-5 max-w-[52ch] text-lg leading-8 text-muted">
          Step through real code one line at a time, then change it and run it in your browser.
        </p>
        {next && (
          <Link to={`/lesson/${next.id}`} className="mt-8 inline-flex h-12 items-center rounded-lg bg-dot px-6 font-semibold text-page transition-colors hover:bg-call">
            {done === 0 ? 'Start learning' : done === lessons.length ? 'Watch again' : `Continue: ${next.title}`}
          </Link>
        )}
      </section>

      <div className="flex items-baseline justify-between">
        <h2 className="text-2xl font-semibold tracking-tight">Lessons</h2>
        <span className="text-sm text-muted">{done} of {lessons.length} completed</span>
      </div>
      <div role="progressbar" aria-label="Lessons completed" aria-valuemin={0} aria-valuemax={lessons.length} aria-valuenow={done} className="mt-3 h-1.5 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-kept transition-[width] duration-300" style={{ width: `${(done / lessons.length) * 100}%` }} />
      </div>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {lessons.map((lesson) => (
          <li key={lesson.id}>
            <Link to={`/lesson/${lesson.id}`} className="flex h-full flex-col rounded-2xl border border-line bg-panel p-5 transition-colors hover:border-dot">
              <span className="flex h-6 items-center justify-between font-mono text-sm text-muted">
                {lesson.number}
                {progress.lessons.includes(lesson.id) && (
                  <svg viewBox="0 0 24 24" role="img" aria-label="Completed" className="size-5 fill-none stroke-kept-ink stroke-[2.5]"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                )}
              </span>
              <span className="mt-2 text-lg font-semibold">{lesson.title}</span>
              <span className="mt-1.5 mb-4 text-sm leading-6 text-muted">{lesson.summary}</span>
              <span className="mt-auto text-xs text-muted">
                {lesson.exercises.filter((exercise) => progress.exercises.includes(exercise.id)).length} of {lesson.exercises.length} exercises solved
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mt-14 text-2xl font-semibold tracking-tight">Handwritten notes</h2>
      <ul className="mt-4 flex flex-wrap gap-3">
        {notes.map((topic) => (
          <li key={topic.id}>
            <Link to={`/notes/${topic.id}`} className="flex h-12 items-center rounded-lg bg-[#fdf8ec] px-5 font-hand text-2xl font-bold text-[#2b2b2b] transition-colors hover:bg-[#fff59d]">{topic.name}</Link>
          </li>
        ))}
      </ul>

      {(progress.lessons.length > 0 || progress.exercises.length > 0) && <div className="mt-14 text-sm"><ResetProgress /></div>}
    </Page>
  );
}
