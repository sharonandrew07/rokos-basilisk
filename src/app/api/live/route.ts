import { NextRequest } from 'next/server';
import { codeOf, fail, snapshot } from '@/lib/server';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 300;
type Listener = (s: string) => void;
type Hub = { listeners: Set<Listener>; timer: ReturnType<typeof setInterval>; latest: string; busy: boolean; beats: number };
const scope = globalThis as typeof globalThis & { pxHubs?: Map<string, Hub> };
const hubs = scope.pxHubs ??= new Map<string, Hub>();
function subscribe(room: string, listener: Listener, initial: string) {
  let hub = hubs.get(room);
  if (!hub) {
    const h: Hub = { listeners: new Set(), latest: initial, busy: false, beats: 0, timer: setInterval(async () => {
      if (h.busy) return; h.busy = true;
      try { const next = JSON.stringify(await snapshot(room)); h.beats++; if (h.latest !== next || h.beats % 8 === 0) { h.latest = next; for (const fn of h.listeners) fn(`event: state\ndata: ${next}\n\n`); } }
      catch { h.latest = ''; for (const fn of h.listeners) fn('event: interrupted\ndata: {}\n\n'); }
      finally { h.busy = false; }
    }, 1000) }; hubs.set(room, h); hub = h;
  }
  hub.listeners.add(listener);
  return () => { hub.listeners.delete(listener); if (!hub.listeners.size) { clearInterval(hub.timer); hubs.delete(room); } };
}
export async function GET(req: NextRequest) {
  try {
    const room = codeOf(req.nextUrl.searchParams.get('room')), initial = JSON.stringify(await snapshot(room, req)); const encoder = new TextEncoder(); let cleanup = () => {};
    const stream = new ReadableStream<Uint8Array>({ start(controller) {
      let closed = false; const send = (s: string) => { if (!closed) { try { controller.enqueue(encoder.encode(s)); } catch { cleanup(); } } };
      const unsubscribe = subscribe(room, send, initial);
      const finish = () => { if (closed) return; closed = true; unsubscribe(); clearTimeout(lifetime); req.signal.removeEventListener('abort', finish); try { controller.close(); } catch { /* Already cancelled. */ } };
      const lifetime = setTimeout(finish, 240000); cleanup = finish; req.signal.addEventListener('abort', finish, { once: true });
      send(`retry: 1200\nevent: state\ndata: ${initial}\n\n`); if (req.signal.aborted) finish();
    }, cancel() { cleanup(); } });
    return new Response(stream, { headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', 'X-Accel-Buffering': 'no', Connection: 'keep-alive' } });
  } catch (e) { return fail(e); }
}
