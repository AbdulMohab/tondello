import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Tondello | Slow dough, hot stone', template: '%s | Tondello' },
  description: 'Round, blistered, properly chewy pizza. Scroll to watch it bake, flip and land in its box, then order one. A demo shop by Progriso.',
};
export const viewport: Viewport = { themeColor: '#D5321E' };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head><link rel="preload" href="/fonts/bricolage.woff2" as="font" type="font/woff2" crossOrigin="" /></head>
      <body>{children}</body>
    </html>
  );
}
