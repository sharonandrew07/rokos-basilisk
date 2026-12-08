'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { RoomState } from './content';

export async function api<T>(path: string, data?: Record<string, unknown>): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(path, {
      method: data ? 'POST' : 'GET', cache: 'no-store', credentials: 'same-origin',
      signal: controller.signal,
      ...(data ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : {}),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'The request could not be completed.');
    return result;
  } catch (e) {
    if (e instanceof TypeError || (e instanceof Error && e.name === 'AbortError')) {
      throw new Error('Connection interrupted. Reconnect and try again.');
    }
    throw e;
  } finally { clearTimeout(timer); }
}

export function useLive(room: string | null) {
  const [state, setState] = useState<RoomState | null>(null);
  const [connection, setConnection] = useState<'connecting' | 'online' | 'offline'>('connecting');
  const [error, setError] = useState('');
  const roomRef = useRef(room);
  roomRef.current = room;
  const receive = useCallback((s: RoomState) => {
    if (s.code !== roomRef.current) return;
    setState(old => {
      if (old?.code === s.code) {
        if (old.revision > s.revision) return old;
        // Only a presenter reset may reduce a count, and resets increment revision.
        // Ignore an older in-flight HTTP snapshot that arrives after a newer SSE frame.
        if (old.revision === s.revision && old.polls.some((p, i) => p.total > s.polls[i].total)) return old;
      }
      return s;
    });
    setConnection('online');
    setError('');
  }, []);
  useEffect(() => {
    setState(null); setError(''); setConnection('connecting');
    if (!room) return;
    let mounted = true, last = 0, streaming = false, inFlight = false;
    const refresh = async () => {
      if (inFlight) return;
      inFlight = true;
      try {
        const s = await api<RoomState>(`/api/state?room=${encodeURIComponent(room)}`);
        if (mounted) { receive(s); last = Date.now(); }
      } catch (e) {
        if (mounted) { setConnection('offline'); setError(e instanceof Error ? e.message : 'Reconnecting…'); }
      } finally { inFlight = false; }
    };
    let source: EventSource | null = null;
    try { if (typeof EventSource !== 'undefined') source = new EventSource(`/api/live?room=${encodeURIComponent(room)}`); }
    catch { /* A restricted browser can still use confirmed HTTP snapshots. */ }
    source?.addEventListener('state', ev => {
      if (!mounted) return;
      try { receive(JSON.parse(ev.data)); last = Date.now(); streaming = true; }
      catch { streaming = false; void refresh(); }
    });
    source?.addEventListener('interrupted', () => {
      if (mounted) { streaming = false; setConnection('offline'); setError('Database connection interrupted. Keeping the last confirmed scene.'); }
    });
    if (source) source.onerror = () => {
      if (mounted) { streaming = false; setConnection('offline'); void refresh(); }
    };
    const tick = setInterval(() => {
      if (Date.now() - last > 14000) streaming = false;
      if (!streaming) void refresh();
    }, 2200);
    const offline = () => { streaming = false; if (mounted) setConnection('offline'); };
    const online = () => { void refresh(); };
    window.addEventListener('offline', offline);
    window.addEventListener('online', online);
    void refresh();
    return () => {
      mounted = false; source?.close(); clearInterval(tick);
      window.removeEventListener('offline', offline); window.removeEventListener('online', online);
    };
  }, [room, receive]);
  return { state, connection, error, receive };
}

export async function copyText(text: string) {
  if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return; }
  const input = document.createElement('textarea');
  input.value = text; document.body.appendChild(input); input.select();
  const ok = document.execCommand('copy'); input.remove();
  if (!ok) throw new Error('Copy is unavailable. Select and copy the link below.');
}
