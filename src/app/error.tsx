'use client';
import { useEffect } from 'react';
export default function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error('Route error:', error.message); }, [error]);
  return (
    <main className="entry-shell" style={{ minHeight: '100dvh' }}>
      <div className="entry-card" style={{ padding: 30, maxWidth: 520 }}>
        <div className="eyebrow" style={{ color: '#e0b48a' }}>CONNECTION NOTICE</div>
        <h1 style={{ fontFamily: 'Space Grotesk, Arial', fontSize: 30, letterSpacing: '-1px', margin: '12px 0 8px' }}>This screen could not load.</h1>
        <p className="muted">The presentation backend may have been unreachable for a moment. No votes or slide changes were lost — they are stored on the server.</p>
        <div className="inline-actions" style={{ marginTop: 20 }}>
          <button type="button" className="btn primary" onClick={() => reset()}>Try again</button>
          <a className="btn" href="/presenter">Presenter console</a>
          <a className="btn" href="/">Overview</a>
        </div>
      </div>
    </main>
  );
}
