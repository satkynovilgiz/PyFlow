import { useCallback, useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { Page } from '../components/Page';
import { Playground } from '../components/Playground';
import { Visualizer } from '../components/Visualizer';
import { findLesson, lessons } from '../lessons';
import { markLessonDone, useProgress } from '../lib/progress';
import { NotFound } from './NotFound';

export function LessonPage() {
  const lesson = findLesson(useParams().id);
  const id = lesson?.id;
  const { exercises: done } = useProgress();
  const finish = useCallback(() => { if (id) markLessonDone(id); }, [id]);
  useEffect(() => { window.scrollTo(0, 0); }, [id]);

  if (!lesson) return <NotFound />;
  const solved = lesson.exercises.filter((exercise) => done.includes(exercise.id)).length;
  const exercise = lesson.exercises.find((item) => !done.includes(item.id)) ?? lesson.exercises[0];
  const previous = lessons[lessons.indexOf(lesson) - 1];
  const next = lessons[lessons.indexOf(lesson) + 1];
  return (
    <Page title={lesson.title}>
      <h1 className="py-6 text-3xl font-bold tracking-tight sm:text-4xl">{lesson.number}. {lesson.title}</h1>
      <Visualizer key={lesson.id} lesson={lesson} onFinish={finish} />
      <p className="mt-10 max-w-[68ch] leading-7">{lesson.explanation}</p>
      <h2 className="mt-12 mb-4 text-2xl font-semibold tracking-tight">Try it yourself</h2>
      <Playground key={`${lesson.id}-code`} id={`lesson-${lesson.id}`} initialCode={lesson.code} />
      <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3">
        {exercise && (
          <Link to={`/practice/${exercise.id}`} className="inline-flex h-12 items-center rounded-lg bg-dot px-6 font-semibold text-page transition-colors hover:bg-call">Practice</Link>
        )}
        <span className="text-sm text-muted">{solved} of {lesson.exercises.length} exercises solved</span>
      </div>
      <nav aria-label="Other lessons" className="mt-10 flex flex-wrap justify-between gap-x-6 border-t border-line pt-3">
        {previous && <Link to={`/lesson/${previous.id}`} className="py-3 text-call hover:underline">Previous: {previous.title}</Link>}
        {next && <Link to={`/lesson/${next.id}`} className="ml-auto py-3 text-call hover:underline">Next: {next.title}</Link>}
      </nav>
    </Page>
  );
}
