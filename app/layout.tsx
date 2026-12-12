import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './style.css';
import './walkthrough.css';
import './notebook.css';

export const metadata: Metadata = {
  title: 'PyFlow',
  description: 'Learn Python by watching it run.',
};

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
