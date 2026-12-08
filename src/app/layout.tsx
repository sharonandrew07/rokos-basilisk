import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
export const metadata: Metadata = { title: { default: 'Roko’s Basilisk — Parallax', template: '%s — Parallax' }, description: 'What if the future could judge the past? A cinematic, bilingual thought experiment in five acts, with live anonymous audience polls.', icons: { icon: '/mark.svg' } };
export default function RootLayout({ children }: { children: ReactNode }) { return <html lang="en"><body>{children}</body></html>; }
