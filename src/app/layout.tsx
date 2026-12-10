import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { deck } from '@/content';
export const metadata: Metadata = { title: { default: `${deck.meta.title} — Parallax`, template: '%s — Parallax' }, description: `${deck.meta.subtitle} A cinematic, bilingual interactive presentation with live anonymous audience polls.`, icons: { icon: '/mark.svg' } };
export default function RootLayout({ children }: { children: ReactNode }) { return <html lang="en"><body>{children}</body></html>; }
