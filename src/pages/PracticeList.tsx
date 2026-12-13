import { Link } from 'react-router';
import { Page } from '../components/Page';
import { lessons } from '../lessons';
import { useProgress } from '../lib/progress';

export function PracticeListPage() {
  const { exercises: done } = useProgress();
  const all = lessons.flatMap((lesson) => lesson.exercises);
  const solved = all.filter((exercise) => done.includes(exercise.id)).length;

  return (
    <Page title="Practice">
      <h1 className="pt-8 text-3xl font-bold tracking-tight sm:text-4xl">Practice</h1>
      <p className="mt-3 text-muted">{solved} of {all.length} exercises solved</p>
      <div className="mt-8 grid gap-x-10 gap-y-8 md:grid-cols-2">
        {lessons.map((lesson) => (
          <section key={lesson.id}>
            <h2 className="font-semibold">{lesson.number}. {lesson.title}</h2>
            <ul className="mt-2 divide-y divide-line border-y border-line">
              {lesson.exercises.map((exercise) => (
                <li key={exercise.id}>
                  <Link to={`/practice/${exercise.id}`} className="flex min-h-11 items-center justify-between gap-3 py-2 text-call hover:underline">
                    {exercise.title}
                    {done.includes(exercise.id) && <span className="text-sm text-kept-ink">✓ Solved</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Page>
  );
}
