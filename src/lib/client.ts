'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { RoomState } from './content';

const TOKEN_KEY = 'parallax.presenter.token';
const ROOM_KEY = 'parallax.presenter.room';
export function storedPresenterToken(): string | null {
  try { const v = window.localStorage.getItem(TOKEN_KEY); return v && /^[a-f0-9]{64}$/.test(v) ? v : null; } catch { return null; }
}
export function storedPresenterRoom(): string | null {
  try { const v = window.localStorage.getItem(ROOM_KEY); return v && /^[A-Z2-9]{6}$/.test(v) ? v : null; } catch { return null; }
}
export function rememberPresenter(room: string, token: string) {
  try { window.localStorage.setItem(TOKEN_KEY, token); window.localStorage.setItem(ROOM_KEY, room); } catch { /* Private mode: cookie fallback still works. */ }
}
export function forgetPresenter() {
  try { window.localStorage.removeItem(TOKEN_KEY); window.localStorage.removeItem(ROOM_KEY); } catch { /* Ignore storage failures. */ }
}
export class ApiFailure extends Error { constructor(message: string, public status: number) { super(message); } }
const presenterPaths = ['/api/control', '/api/presenter'];
export async function api<T>(path: string, data?: Record<string, unknown>, explicitToken?: string | null): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  const token = explicitToken === undefined ? storedPresenterToken() : explicitToken;
  const headers: Record<string, string> = {};
  if (data) headers['Content-Type'] = 'application/json';
  if (token && presenterPaths.some(p => path.startsWith(p))) headers.Authorization = `Bearer ${token}`;
  try {
    const response = await fetch(path, {
      method: data ? 'POST' : 'GET', cache: 'no-store', credentials: 'same-origin',
      signal: controller.signal, headers,
      ...(data ? { body: JSON.stringify(data) } : {}),
    });
    let result: { error?: string } = {};
    try { result = await response.json(); } catch { /* Non-JSON proxy error page. */ }
    if (!response.ok) throw new ApiFailure(result.error || `Request failed (${response.status}).`, response.status);
    return result as T;
  } catch (e) {
    if (e instanceof ApiFailure) throw e;
    if (e instanceof TypeError || (e instanceof Error && e.name === 'AbortError')) {
      throw new ApiFailure('Connection interrupted. Reconnect and try again.', 0);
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
