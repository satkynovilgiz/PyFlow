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
      <main className="mx-auto max-w-[1040px] px-3 pb-20 sm:px-6">{children}</main>
    </>
  );
}
