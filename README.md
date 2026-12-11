# PARALLAX · AI From Zero

An interactive AI-learning workshop: 16 scenes, five acts, six live anonymous audience polls, English and Tamil. Built on the Parallax presentation engine — presenter console, projector display and audience voting, all synchronised through one PostgreSQL backend. Designed for a tablet presenter, a separate projection computer, and smartphone browsers.

## Event-day links

- `/` — experience overview, act artwork and searchable scene directory.
- `/display?preview=1` — explicitly self-guided rehearsal; no voting or shared-state changes. Arrow keys navigate, F requests fullscreen. Ambient sound starts only after a user gesture.
- `/presenter` — create a new isolated event with a private passphrase, or resume an existing event using its code and passphrase. Creating a session does not claim or overwrite someone else’s event. Store the passphrase in your password manager; there is no unauthenticated reset route.
- `/display?room=<event code>` — public 16:9 projection display. `/display` accepts a code manually. **Never project the presenter interface.**
- `/audience?room=<event code>` — a single persistent audience link for all six polls. `/audience` supports manual entry.
- `/guide` — complete browser-accessible instructions and a local event preflight checklist.

After deploying, open **Presenter → Connect devices → Public event origin**, paste the permanent HTTPS address and press **Save origin**. This is the setting that makes the audience QR, projector link and audience link use your real deployment domain; it no longer depends on an environment variable or the preview host. Presenter sessions now survive refreshes (cookie plus tablet-local bearer token, 7-day sliding expiry) and, if a token is revoked, the console offers a **Reconnect** dialog that preserves every slide, poll and vote.

## Export to GitHub

The full project history is ready to push. Run:

```bash
GH_TOKEN=github_pat_xxx ./scripts/github-push.sh
```

It creates the repository (private by default), pushes `main`, strips the token from the stored remote, and prints the Render one-click Blueprint link. Set `REPO_NAME=...` or `PRIVATE=false` to change defaults. The script refuses to run if `.env` is ever tracked.

Then deploy permanent hosting:

```
https://render.com/deploy?repo=https://github.com/YOUR-ACCOUNT/rokos-basilisk
```

`render.yaml` provisions the Node service **and** managed PostgreSQL, runs the non-interactive schema migration `scripts/db-migrate.mjs`, health-checks `/api/health`, and enables auto-deploy on future pushes.

## Hosted deployment (no personal computer needed)

See **[`DEPLOYMENT.md`](./DEPLOYMENT.md)** for the complete Vercel + Postgres, Render Blueprint and Netlify walkthroughs. This repository includes `vercel.json`, `render.yaml`, `netlify.toml`, and `.env.production.example`.

Use a Git-connected Node 22+ host with a persistent PostgreSQL database. A managed web service such as Render with managed PostgreSQL is the closest match to the validated long-lived Node environment. A static GitHub Pages or Cloudflare-Pages-only export is not compatible with this Node API/Drizzle backend without additional adapters. All host configuration can be done in a tablet browser.

1. Push the project to Git and import it into the host. Provision PostgreSQL and assign the private `DATABASE_URL` to the web service. `render.yaml` wires this automatically; Vercel/Netlify require adding it in the dashboard.
2. For a custom domain, set `PUBLIC_BASE_URL` to the **real permanent HTTPS origin** (no path or secret). On Render/Vercel production aliases the app can derive `RENDER_EXTERNAL_URL` or `VERCEL_PROJECT_PRODUCTION_URL` automatically. Temporary AI-builder, `.e2b.app`, localhost and private-network origins are never encoded as production QRs; the console shows a clear pending-QR state instead.
3. The included build commands run `npm ci`, `npx drizzle-kit push`, and `next build`. For manual hosting, apply the schema with `npx drizzle-kit push`; `drizzle.config.ts` reads `DATABASE_URL`. Review schema changes before using push on a populated database and use migrations for later changes.
4. Start with `npm run start`; the host supplies `PORT`. Check `/api/health` for `{"ok":true,"database":"connected"}`.
5. If running behind a reverse proxy, forward the actual HTTPS protocol and host, disable buffering of `text/event-stream`, and never cache API responses. The client falls back to authenticated HTTP snapshot polling if streaming is limited.
6. Open `/presenter` on the tablet, create the event, and select **Connect devices**. The dialog shows/copies the presenter, projector and audience URLs and displays the live event QR. Open the projector link on the event computer. Scan the QR from a real phone at the back of the venue before the talk. No per-poll QR regeneration or rescanning is needed.

The application requires no public API keys or administrator secret in JavaScript. The DB URL is read only on the server. Do not commit the local `.env`. Fonts and all six custom cinematic graphics are bundled locally. The replacement score is an original, seamless Web Audio composition generated in the browser from deep drones, brown-noise rumble, evolving minor pads, filtered air and sparse FM glass tones. It uses one shared audio engine, smooth fade/suspend behavior and no network audio dependency.

## Presenter workflow

Start → next / previous / pause/resume / jump to scene → open poll → optionally hide/reveal results → close poll → discuss → continue. Polls are attached to scenes 3, 8, 9, 11, 13, and 14. The audio deck controls shared score power and projector volume; the event computer only needs one local **Enable score** tap to satisfy browser autoplay rules. Starting or restarting a show never clears votes. **Reset this poll** clears only the selected closed poll; **Connect devices → Reset event** is a confirmed full reset that deletes all votes, resets all six poll generations, returns to scene 01 and restores standby while retaining the event code, passphrase and audio level. Create a new event for each audience. End on scene 15 and confirm **End presentation** for a controlled fade to black.

The tablet displays a live scene preview, next scene, phase, response counts, full private script, delivery directions, after-result prompts, and Tamil speaking cues. Projector language is controlled in Connect devices; each audience phone can select English or Tamil independently. Only the authenticated notes endpoint can deliver scripts. Notes never appear in the projection or audience bundles.

Close the sixth poll with results visible for the opening/final aggregate comparison. The two questions measure different things, and no individual opinion changes are inferred.

## Real-time design

PostgreSQL is authoritative. `basilisk_events` stores the scene, phase, poll, visibility, language, fallback mode, fullscreen command and optimistic revision. `basilisk_polls` stores start/close timestamps and reset generations. `basilisk_votes` stores one actual option per poll-specific anonymous session hash. Counts and percentages are calculated from persisted votes, including a safe zero-vote state. There is no client vote-total write endpoint and no simulated participant feed.

One shared SSE hub per active room per Node process reads a consistent database snapshot once per second and fans changes out to subscribed clients. This also works across instances: every instance reads the same PostgreSQL database. Heartbeats resend confirmed state, streams renew every four minutes, and idle hubs are released. EventSource reconnects automatically; 2.2-second snapshot polling provides a fallback when SSE is unavailable. The presenter revision check prevents stale tablet actions from overwriting a newer state. Vote validation and poll closure lock the same event row, preventing late submissions. No command or vote is silently queued offline.

## Security, privacy, and session limitations

- Per-event passwords: salted scrypt, timing-safe verification; random 256-bit presenter tokens, stored only as SHA-256 hashes, expire after 48 hours or sign-out. HTTPS cookies are HttpOnly, Secure, SameSite=Lax. Run behind a trusted TLS proxy.
- Every presenter mutation rechecks the session and room. Inputs, option bounds, phase, poll identity, reset generation, and revision are validated server-side. Same-origin JSON requests protect mutations. Event creation and sign-in have database-backed rate limits.
- Audience cookies are session-scoped random tokens. Drizzle writes use a composite unique primary key `(room, poll, voter_hash)`. A race or repeated submission cannot add a second vote from the same token. Result APIs expose only aggregate counts, never identifiers or individual answers.
- This is **not one verified person, one vote**. Clearing cookies, using a private window, or changing browsers can create another session. Event codes identify unlisted rooms, not a cryptographic secret. Anyone holding a code may join the audience. Do not use this for elections or high-stakes identity-verified voting.
- A salted event-specific password is never a shared global admin credential. A newly created room cannot change an existing event. Rate-limit identifiers are hashed separately from audience votes; they are not joined to responses. Review hosting-provider access logs and retention before deployment.
- Database operators can delete an event to remove its associated polls, sessions and votes via cascading foreign keys. Periodically remove expired presenter sessions and rate-limit rows. Set backups, retention and provider budgets appropriate to your event.

## Failure handling and browser constraints

The last confirmed slide stays visible during a network outage. Stored responses survive reconnects and server restarts. The audience never sees a “recorded” confirmation without a successful write or a server-confirmed existing vote. Returning audience tabs recover their current poll and their cookie-backed submission status.

While connected, **Emergency discussion mode** stops accepting votes and synchronizes manual discussion prompts instead of invented results. During a total outage, use **offline speaking notes** on the tablet and the separate **Local discussion mode** on the projector (move the pointer/tap to reveal the toolbar). Offline navigation is clearly local, never misrepresented as a remote update. Return to live when reconnected. A first-time page load still requires internet; this is not an offline PWA.

Fullscreen and sound require browser permission and user activation. Request fullscreen from the tablet; if the browser refuses a remote request, tap the prompt on the actual display. iPhone browser support varies. Launching the production display in a top-level tab is recommended over an embedded preview. On the tablet, disable automatic screen locking for the talk.

## Capacity and competition preflight

Free-tier limits change: verify current connection caps, CPU, DB capacity, network transfer, SSE support and host sleep/cold start policy. Do not promise unlimited participants. Use an always-on service on event day and test with the expected crowd. Pooling is shared per process; run the web service and DB in the same region. SSE sharing avoids a fresh query loop per audience member.

1. Confirm the permanent origin and `/api/health`, and save the private event passphrase.
2. Put only `/display` on the projector, check 16:9, back-row contrast, language and sound level.
3. Check voting in Android Chrome and iPhone Safari at the venue. Scan the real QR once and remain on the page across polls.
4. Verify a real vote, repeat rejection, accurate total, closure, results visibility and reconnection. Reset the rehearsal poll with confirmation or create a clean competition event.
5. Practice the steady closing fade and manual discussion fallback. Physical projector readability and Wi-Fi quality need on-site verification.

## Build validation

Run `npx next typegen`, `npm exec tsc -- --noEmit --pretty false`, then `npm run build`. The managed preview also checks `/api/health`. Browser and API acceptance checks are in `tests/acceptance.mjs` (requires a running test deployment, Playwright Chromium, and the matching local test database for cleanup). Test events are isolated and removed after verification.

## Sources

Historical context: [LessWrong’s Roko’s Basilisk overview](https://www.lesswrong.com/w/rokos-basilisk). Prediction and decision theory: [Stanford Encyclopedia of Philosophy — Causal Decision Theory](https://plato.stanford.edu/entries/decision-causal/). The scenario is a philosophical thought experiment, not a factual prediction of future AI behavior.
