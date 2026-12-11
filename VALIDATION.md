# Verification record

## Production-readiness pass (auth root cause, non-interactive schema, hosting manifests)

Fresh sandbox at the start of this pass: no application process on port 3000, no tunnel process, no public URL. That is precisely why previously working links returned an unavailable/"server down" state — the hosting was tied to a disposable runtime.

### Authentication matrix (executed against the production build)

| Case | Expected | Result |
|---|---|---|
| `/api/health` | DB + schema ready | `ok:true`, 5 tables, 1 ms |
| Create event | 200 + 64-char token | pass |
| Correct passphrase login | 200 + token | pass |
| Wrong passphrase | 401, event survives | pass — event state intact |
| Unknown room code | 401 | pass |
| Corrupted stored hash | clean 401 (not 5xx) | pass — previously the opaque failure |
| Cross-site Origin POST | 403 | pass |
| Authorized control (origin + bearer) | 200 | pass |
| Control without presenter token | 401 | pass |
| Logout → login → resume | slide 9 preserved | pass |
| Burst wrong-passphrase logins | 429 | pass |
| `/`, `/presenter`, `/display?room=…`, `/audience?room=…`, `/guide` | 200 with content | pass |

### Three-device browser test (independent contexts)

Tablet (1280×900, touch) + projector (1600×900) + iPhone-13 profile:

- presenter created event and saved a production HTTPS origin;
- QR and audience link rendered from that origin, not the current host;
- projector and phone joined the same event code;
- presenter start/jump/Open poll propagated; phone displayed poll 1;
- phone vote confirmed, projector showed `1 responses`;
- presenter refresh restored the console; projector refresh restored the live poll;
- deleting the server session forced a controlled reconnect; re-entering the passphrase auto-retried the pending Close-poll action and the phone showed `Closed`;
- final DB state: 1 vote, `POLL_CLOSED`, QR origin = configured production origin;
- no browser runtime errors.

### Schema + deployment

- `node scripts/db-migrate.mjs` runs idempotently (re-run reports "No changes"/ready) and deploys all five tables without a TTY.
- `drizzle.config.ts`, `Dockerfile`, `render.yaml`, `vercel.json`, `netlify.toml` all use the non-interactive path.
- `next typegen`, `tsc --noEmit`, and `next build` pass; managed runtime health check passes.

### External blocker (unchanged, verified again)

`env` exposes no Vercel/Netlify/Render/Cloudflare/GitHub token, no auth config files exist under `$HOME`, `git remote -v` is empty, and `api.vercel.com` rejects unauthenticated calls (403). No permanent host can be created from this sandbox. Every route, auth, sync, and persistence behaviour is verified locally in production mode; the single missing step is account-authorised hosting.


## Permanent-hosting preparation pass

The existing architecture was retained: Next.js App Router routes, Drizzle/PostgreSQL, authenticated presenter mutations, anonymous session votes, SSE with HTTP snapshot fallback, and the same three interfaces.

Production-readiness additions verified by `npx next typegen`, `npm exec tsc -- --noEmit --pretty false`, `npm run build`, `build_and_start`, and `node tests/acceptance.mjs`:

- `drizzle.config.ts` now reads `DATABASE_URL`; the hard-coded local Drizzle JSON connection was removed.
- PostgreSQL pool configuration uses TLS for non-local providers and allows `DATABASE_SSL_REJECT_UNAUTHORIZED=false` only when a provider requires it.
- `DEPLOYMENT.md`, `vercel.json`, `render.yaml`, `netlify.toml`, and `.env.production.example` document/build the Node + Postgres deployment.
- The presenter **Connect devices** dialog now displays projector, audience and presenter URLs, copy/open actions, the event QR, and explicit production-QR status.
- QR origin resolution supports `PUBLIC_BASE_URL`, `RENDER_EXTERNAL_URL`, Vercel production URL metadata, and forwarded request origin; temporary `.e2b.app`, localhost and private-network origins remain blocked from production QR encoding.
- A targeted tablet-width browser check verified the connection dialog and all three URL types.

No external Vercel/Netlify/Cloudflare/Render/GitHub credentials or CLIs are present in the sandbox, so no permanent third-party domain was actually created. The managed AI-builder preview remains a temporary verification environment, not the required independent production host. Physical Lenovo Tab Plus, iPhone and Android hardware were not available; device behavior was verified with touch/tablet and mobile browser profiles plus concurrent session tests.

## Enhanced final pass

The enhanced build was checked with:

- `npx next typegen`
- `npm exec tsc -- --noEmit --pretty false`
- `npm run build`
- Managed `build_and_start` with `/api/health`
- `node tests/acceptance.mjs`
- A separate 24-session concurrent voting/integrity script

### Browser and device workflow

The Playwright suite exercises a desktop overview and guide, a touch-enabled 1280 × 800 tablet console, a 1600 × 900 projector, an iPhone-profile audience browser and a Pixel-profile browser with `EventSource` disabled to verify HTTP fallback polling.

Verified behavior includes:

- Existing visual design, custom artwork, scene search, act navigation and self-guided preview remain intact.
- All 15 scenes and all six original polls remain available with the same questions and options.
- Presenter create/login/resume, private notes isolation, sign-out and presenter-only API authorization.
- Start, previous/next, scene jump, pause, resume, end and restart-after-end state.
- Pause synchronizes a projector overlay and an audience waiting state; votes submitted while paused are rejected.
- All six polls open on the projector and audience phones, accept real PostgreSQL-backed votes, update totals and percentages, hide/reveal bars, close, reject duplicates/late votes, preserve results and return to the waiting audience state.
- Two independent audience paths work; one phone uses SSE and the other uses HTTP snapshot fallback.
- The opening/closing aggregate comparison renders from real results and explicitly avoids individual opinion-change claims.
- Presenter audio power and volume persist in shared event state; the projector unlocks the new Web Audio score after a user gesture and exposes audible engine state to the browser test.
- Remote fullscreen request works when permitted and reveals a local tap prompt when the browser requires activation.
- English/Tamil projector language switching works.
- Network interruption leaves the last confirmed scene on the projector; reconnection restores the tablet-controlled scene and all committed votes.
- Per-poll reset requires closure and confirmation, increments the poll generation and rejects stale-generation votes.
- Emergency discussion mode synchronizes manual prompts and rejects votes.
- Full event reset requires confirmation, deletes all test votes, resets all six poll rounds, restores scene 01/INTRO and retains event access/audio settings.
- The final scene fades to black and the ended audience state appears.
- No browser runtime errors and no horizontal overflow on tested desktop, tablet and phone layouts.
- The temporary acceptance event and all its votes are removed.

### Concurrency and data integrity

A separate script created 24 independent audience session cookies and submitted all votes simultaneously. All 24 writes returned `201`, aggregate counts were exactly `[8, 8, 8]`, a repeated session token returned `409`, and a vote after presenter closure returned `409`. The temporary event was deleted.

### Audio replacement

The previous simple oscillator bed was removed. `src/lib/audioEngine.ts` provides one singleton generative score with deep sine/triangle/saw drones, filtered brown-noise rumble, a slow five-chord minor pad cycle, evolving band-passed air, generated stereo convolution reverb, feedback delay and sparse FM/inharmonic glass tones. Playback fades smoothly, suspends after muted fade-out, avoids duplicate contexts and does not restart during slide state updates. The presenter console controls shared power/volume; the projector supplies the required local autoplay gesture.

## Event-day checks still required physically

Browser automation cannot verify the actual Lenovo Tab Plus, iPhone/Android hardware audio output, venue Wi-Fi, projector color/brightness, back-row QR scanning or a particular production host's SSE/proxy limits. Use `/guide` and `README.md` on-site. Set `PUBLIC_BASE_URL` to the permanent HTTPS deployment origin so the real audience QR is generated; temporary preview hosts intentionally show event-code entry instead of a misleading production QR.
