import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { NoteCard } from '../components/NoteCard';
import { findTopic, notes } from '../notes';
import type { NoteTopic } from '../notes/types';
import { NotFound } from './NotFound';

const cardsPerPage = 2;

function Carousel({ topic }: { topic: NoteTopic }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  // The page a button or key asked for, until the slide gets there.
  const target = useRef<number | null>(null);
  const settle = useRef<number | undefined>(undefined);
  const count = Math.ceil(topic.cards.length / cardsPerPage);

  const goTo = (next: number) => {
    const element = scroller.current;
    if (!element) return;
    target.current = next;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollTo({ left: next * element.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
  };

  const onScroll = () => {
    const element = scroller.current;
    if (!element) return;
    setPage(Math.round(element.scrollLeft / element.clientWidth));
    // A layout change during the slide, such as a font loading, can snap it back. Finish the move if so.
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      if (target.current !== null) element.scrollTo({ left: target.current * element.clientWidth, behavior: 'instant' });
      target.current = null;
    }, 150);
  };
  const cancelTarget = () => { target.current = null; };
  useEffect(() => () => window.clearTimeout(settle.current), []);

  useLayoutEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      // Inside a code box the arrows scroll the code.
      if (event.target instanceof Element && event.target.closest('pre')) return;
      if (event.key === 'ArrowRight' && page < count - 1) goTo(page + 1);
      else if (event.key === 'ArrowLeft' && page > 0) goTo(page - 1);
      else return;
      event.preventDefault();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [page, count]);

  const arrow = 'flex size-11 items-center justify-center rounded-full text-2xl text-[#3b5ba5] transition-colors enabled:hover:bg-[#3b5ba5]/10 disabled:opacity-30';

  return (
    <section aria-label={`${topic.name} pages`}>
      <div
        ref={scroller}
        data-testid="carousel"
        onScroll={onScroll}
        onTouchStart={cancelTarget}
        onWheel={cancelTarget}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden print:block print:overflow-visible"
      >
        {Array.from({ length: count }, (_, p) => (
          <div key={p} role="group" aria-label={`Page ${p + 1} of ${count}`} inert={p !== page} className="w-full shrink-0 snap-start snap-always space-y-5 px-px print:mb-5">
            {topic.cards.slice(p * cardsPerPage, (p + 1) * cardsPerPage).map((card) => <NoteCard key={card.title} card={card} />)}
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-center gap-1 print:hidden">
        <button type="button" aria-label="Previous page" disabled={page === 0} onClick={() => goTo(page - 1)} className={arrow}>‹</button>
        {Array.from({ length: count }, (_, p) => (
          <button key={p} type="button" aria-label={`Page ${p + 1}`} aria-current={p === page ? 'page' : undefined} onClick={() => goTo(p)} className="flex size-8 items-center justify-center">
            <span className={`size-2.5 rounded-full transition-colors ${p === page ? 'bg-[#e57373]' : 'bg-[#9fb7d9]'}`} />
          </button>
        ))}
        <button type="button" aria-label="Next page" disabled={page === count - 1} onClick={() => goTo(page + 1)} className={arrow}>›</button>
      </div>
    </section>
  );
}

export function NotesPage() {
  const topic = findTopic(useParams().topic);
  const id = topic?.id;
  useEffect(() => { window.scrollTo(0, 0); }, [id]);
  if (!topic) return <NotFound />;

  return (
    <div className="paper min-h-dvh print:[print-color-adjust:exact] text-[#2b2b2b]">
      <title>{`${topic.name} | PyFlow`}</title>
      <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-dot focus:px-4 focus:py-2 focus:text-page">Skip to content</a>
      <div className="mx-auto max-w-[960px] pr-3 pb-12 pl-9 sm:pr-6 sm:pl-16">
        <header className="flex items-center justify-between gap-3 py-3 font-hand text-xl font-bold sm:text-2xl">
          <span>Python Handwritten Notes</span>
          <Link to="/" aria-label="PyFlow home" className="text-[#c62828] italic">PyFlow</Link>
        </header>
        <nav aria-label="Topics" className="flex flex-wrap gap-x-5 font-note print:hidden">
          {notes.map((item) => (
            <Link
              key={item.id}
              to={`/notes/${item.id}`}
              aria-current={item.id === id ? 'page' : undefined}
              className={`py-2 ${item.id === id ? 'font-bold text-[#3b5ba5]' : 'text-[#5c5c5c] hover:text-[#3b5ba5]'}`}
            >
              {item.name}
            </Link>
          ))}
        </nav>
        <main id="content" tabIndex={-1} className="outline-none">
          <h1 className="my-5 font-hand text-4xl font-bold">
            <span className="border-b-[3px] border-[#3b5ba5] bg-[#fff59d] box-decoration-clone px-2">{topic.heading}</span>
          </h1>
          <Carousel key={topic.id} topic={topic} />
        </main>
      </div>
    </div>
  );
}
