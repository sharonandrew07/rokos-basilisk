// Runs once when the server boots: fail loudly if the active deck is broken.
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { logDeckReport } = await import('./lib/deck-guard');
  logDeckReport();
}
