import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../styles/library.css';
import '../styles/walkthrough.css';
import '../styles/notebook.css';
import '../styles/exercises.css';

// The build drops external @import rules from CSS, so the fonts are linked here.
const fonts = 'https://fonts.googleapis.com/css2?' + [
  'Inter:wght@400;500;600;650;700;750', 'JetBrains+Mono:wght@400;600', 'Caveat:wght@500;700', 'Kalam:wght@400;700',
  'EB+Garamond:ital,wght@0,400;0,600;1,400;1,600', 'Courier+Prime',
].map(family => 'family=' + family + '&').join('') + 'display=swap';

export const metadata: Metadata = {
  title: 'PyFlow',
  description: 'Learn Python by watching it run.',
};

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><head>
    <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
    <link rel="stylesheet" href={fonts} />
  </head><body>{children}</body></html>;
}
