import Display from '@/components/Display';
import { scenes } from '@/lib/content';
export const metadata = { title: 'Presentation display' };
export default async function DisplayPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) { const p = await searchParams; const initial = Math.min(scenes.length,Math.max(1,Math.floor(Number(p.scene)||1))); return <Display room={typeof p.room==='string'?p.room.toUpperCase():null} preview={p.preview==='1'} initial={initial}/>; }
