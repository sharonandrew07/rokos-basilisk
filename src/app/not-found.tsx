export default function NotFound() {
  return (
    <main className="entry-shell" style={{ minHeight: '100dvh' }}>
      <div className="entry-card" style={{ padding: 30, maxWidth: 520 }}>
        <div className="eyebrow">PARALLAX / ROUTE NOT FOUND</div>
        <h1 style={{ fontFamily: 'Space Grotesk, Arial', fontSize: 30, letterSpacing: '-1px', margin: '12px 0 8px' }}>That page does not exist.</h1>
        <p className="muted">The three presentation interfaces are: presenter console, projector display, and audience voting.</p>
        <div className="inline-actions" style={{ marginTop: 20 }}>
          <a className="btn primary" href="/presenter">Presenter console</a>
          <a className="btn" href="/display">Projector display</a>
          <a className="btn" href="/audience">Audience voting</a>
        </div>
      </div>
    </main>
  );
}
