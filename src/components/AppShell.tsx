'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { BookOpen, CalendarCheck, Code2, Flame, ListChecks, Map, Moon, Search, Sun, User } from 'lucide-react';
import { MotionConfig } from 'framer-motion';
import { levelOf, streakOf, xpOf } from '../lib/progress';
import { useProgress, useReady } from '../lib/store';
import { CommandPalette } from './CommandPalette';
import { useProblems } from './Problems';
import { setTheme, useTheme } from './theme';

const links = [
  { href: '/problems', label: 'Problems', icon: ListChecks },
  { href: '/learn', label: 'Learn', icon: BookOpen },
  { href: '/roadmap', label: 'Roadmap', icon: Map },
  { href: '/daily', label: 'Daily', icon: CalendarCheck },
  { href: '/profile', label: 'Profile', icon: User },
];

function LevelBadge() {
  const progress = useProgress();
  const xp = xpOf(progress, useProblems());
  const { level, into, needed, share } = levelOf(xp);
  return <Link href="/profile" className="hidden items-center gap-2 rounded-ctl px-2 py-1.5 text-xs font-semibold hover:bg-raised lg:flex" aria-label={`Level ${level}, ${into} of ${needed} XP to the next level`}>
    Lv {level}<span className="h-1.5 w-16 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: share * 100 + '%' }} /></span>
  </Link>;
}

export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const progress = useProgress();
  const ready = useReady();
  const theme = useTheme();
  const [searching, setSearching] = useState(false);
  const streak = ready ? streakOf(progress.activity, new Date()) : 0;
  const active = (href: string) => path === href || path.startsWith(href + '/');

  useEffect(() => {
    const open = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setSearching(true); }
    };
    addEventListener('keydown', open);
    return () => removeEventListener('keydown', open);
  }, []);

  return <MotionConfig reducedMotion="user">
    <a href="#content" className="btn btn-primary fixed left-3 top-3 z-50 -translate-y-20 focus:translate-y-0">Skip to content</a>
    <header className="sticky top-0 z-30 h-14 border-b border-line bg-app/90 backdrop-blur print:hidden">
      <div className="mx-auto flex h-full max-w-[1440px] items-center gap-2 px-4 lg:px-6">
        <Link href="/" className="mr-4 flex items-center gap-2 rounded-ctl text-base font-bold tracking-tight">
          <span className="grid size-7 place-items-center rounded-ctl bg-accent text-white"><Code2 size={16} aria-hidden="true" /></span>PyFlow</Link>
        <nav aria-label="Main" className="hidden gap-1 md:flex">{links.map(({ href, label }) =>
          <Link key={href} href={href} aria-current={active(href) ? 'page' : undefined}
            className="rounded-ctl px-3 py-1.5 font-medium text-soft transition-colors duration-150 hover:bg-raised hover:text-ink aria-[current]:bg-raised aria-[current]:text-ink">{label}</Link>)}</nav>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" onClick={() => setSearching(true)} aria-label="Search" className="flex h-9 items-center gap-2 rounded-ctl border-line px-2.5 text-soft transition-colors hover:bg-raised hover:text-ink lg:mr-1 lg:border lg:bg-surface">
            <Search size={17} aria-hidden="true" /><span className="hidden lg:inline">Search</span><kbd className="hidden rounded border border-line px-1.5 font-mono text-[11px] leading-5 lg:inline">Ctrl K</kbd></button>
          <LevelBadge />
          <Link href="/daily" className="flex h-9 items-center gap-1 rounded-ctl px-2 font-semibold hover:bg-raised" aria-label={`${streak} day streak`}>
            <Flame size={18} aria-hidden="true" className={streak ? 'fill-warn/30 text-warn' : 'text-mute'} />{streak}</Link>
          <button type="button" className="grid size-9 place-items-center rounded-ctl text-soft transition-colors hover:bg-raised hover:text-ink" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={theme === 'dark' ? 'Use light theme' : 'Use dark theme'}>{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
        </div>
      </div>
    </header>
    <div id="content" tabIndex={-1} className="pb-16 outline-none md:pb-0 print:pb-0">{children}</div>
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 grid h-16 grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden print:hidden">{links.map(({ href, label, icon: Icon }) =>
      <Link key={href} href={href} aria-current={active(href) ? 'page' : undefined}
        className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-soft aria-[current]:text-accent-ink"><Icon size={20} aria-hidden="true" />{label}</Link>)}</nav>
    <CommandPalette open={searching} close={() => setSearching(false)} />
  </MotionConfig>;
}
