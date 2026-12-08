'use client';
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ background: '#090c10', color: '#eef0f6', fontFamily: 'Arial, sans-serif', margin: 0 }}>
        <main style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', padding: 24 }}>
          <div style={{ maxWidth: 520, border: '1px solid #2c3440', borderRadius: 12, padding: 30, background: '#11161d' }}>
            <p style={{ font: '10px monospace', letterSpacing: 1.5, color: '#e0b48a', margin: 0 }}>PRESENTATION NOTICE</p>
            <h1 style={{ fontSize: 28, margin: '12px 0 8px' }}>Reload to reconnect.</h1>
            <p style={{ color: '#9aa6b4', lineHeight: 1.7 }}>The application hit an unexpected error. Presentation state and votes are stored server-side and will be restored.</p>
            <button type="button" onClick={() => reset()} style={{ marginTop: 16, padding: '11px 16px', borderRadius: 6, border: '1px solid #cbb9f5', background: '#c3b0f0', color: '#1b1629', fontWeight: 700, cursor: 'pointer' }}>Reload experience</button>
          </div>
        </main>
      </body>
    </html>
  );
}
