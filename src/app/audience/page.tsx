import Audience from '@/components/Audience';
export const metadata = { title: 'Audience channel' };
export default async function AudiencePage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){const p=await searchParams;return <Audience room={typeof p.room==='string'?p.room.toUpperCase():null}/>;}
