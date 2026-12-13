import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '../styles/app.css';
import { AppShell } from '../components/AppShell';
import { ProblemsProvider } from '../components/Problems';
import { themeScript } from '../components/theme-script';
import { problemMeta } from '../problems';

// The build drops external @import rules from CSS, so the fonts are linked here.
const fonts = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap';

export const metadata: Metadata = {
  title: { default: 'PyFlow', template: '%s · PyFlow' },
  description: 'Practice Python from your first loop to dynamic programming, right in the browser.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" suppressHydrationWarning><head>
    <script dangerouslySetInnerHTML={{ __html: themeScript }} />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
    <link rel="stylesheet" href={fonts} />
  </head><body>
    <ProblemsProvider problems={problemMeta}><AppShell>{children}</AppShell></ProblemsProvider>
  </body></html>;
}
