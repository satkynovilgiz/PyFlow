import type { ReactNode } from 'react';
import { Link } from 'react-router';

export function Page({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <>
      <title>{title ? `${title} | PyFlow` : 'PyFlow: learn Python by watching it run'}</title>
      <header className="border-b border-line">
        <div className="mx-auto flex h-14 max-w-[1040px] items-center px-3 sm:px-6">
          <Link to="/" className="text-lg font-bold tracking-tight">Py<span className="text-dot">Flow</span></Link>
          <nav className="ml-auto flex gap-1 text-sm font-medium text-muted">
            <Link to="/" className="px-3 py-3 hover:text-ink">Lessons</Link>
            <Link to="/notes" className="py-3 pl-3 hover:text-ink">Notes</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-[1040px] px-3 pb-20 sm:px-6">{children}</main>
    </>
  );
}
