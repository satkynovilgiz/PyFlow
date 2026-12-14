import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router';

const sections = [
  { to: '/', label: 'Lessons', match: /^\/($|lesson)/ },
  { to: '/practice', label: 'Practice', match: /^\/practice/ },
  { to: '/notes', label: 'Notes', match: /^\/notes/ },
];

export function Page({ title, children }: { title?: string; children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <>
      <title>{title ? `${title} | PyFlow` : 'PyFlow: learn Python by watching it run'}</title>
      <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-dot focus:px-4 focus:py-2 focus:text-page">Skip to content</a>
      <header className="border-b border-line">
        <div className="mx-auto flex h-14 max-w-[1040px] items-center px-3 sm:px-6">
          <Link to="/" className="text-lg font-bold tracking-tight">Py<span className="text-dot">Flow</span></Link>
          <nav aria-label="Main" className="ml-auto flex gap-1 text-sm font-medium text-muted">
            {sections.map(({ to, label, match }) => (
              <Link key={to} to={to} aria-current={match.test(pathname) ? 'true' : undefined} className="px-2.5 py-3 last:pr-0 hover:text-ink aria-[current]:text-ink sm:px-3">{label}</Link>
            ))}
          </nav>
        </div>
      </header>
      <main id="content" tabIndex={-1} className="mx-auto max-w-[1040px] px-3 pb-20 outline-none sm:px-6">{children}</main>
    </>
  );
}
