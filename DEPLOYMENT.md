# Permanent hosting and event-day deployment

This is a Next.js 16 full-stack application. It is **not** a static slideshow: the audience, projector and presenter console share PostgreSQL through the Next.js API and server-sent event routes. Use a Node-capable host with a persistent PostgreSQL database.

## Recommended option A: Render Web Service + Render PostgreSQL

This is the closest production equivalent to the validated environment and supports the long-lived Node server and SSE endpoint.

1. Push this project to a GitHub/GitLab repository.
2. In Render, choose **New → Blueprint** and select the repository. `render.yaml` creates:
   - a Node 22 web service named `rokos-basilisk`;
   - a PostgreSQL database named `basilisk-postgres`;
   - the private `DATABASE_URL` link;
   - health checking at `/api/health`;
   - automatic deploys on repository updates.
3. Apply the Blueprint. The build runs `npm ci`, `npx drizzle-kit push`, and `npm run build`; the web service starts with `npm run start`.
4. After the first deploy, open the service’s public HTTPS URL. Render supplies `RENDER_EXTERNAL_URL`, so the production QR can derive the audience URL automatically. If you attach a custom domain, set `PUBLIC_BASE_URL=https://YOUR-DOMAIN` and redeploy.
5. Open `/presenter` on the tablet, create a strong passphrase, and open **Connect devices** to copy the three links and display the event QR.

Free Render instances may sleep and free PostgreSQL terms/retention can change; for a competition with a fixed start time, use an always-on/paid instance or wake and test it well before the audience arrives.

## Recommended option B: Vercel + Neon or Supabase Postgres

1. Create a cloud PostgreSQL database (Neon, Supabase, or Vercel Marketplace Postgres).
2. Push this project to GitHub and import it into Vercel. Next.js settings are detected automatically; `vercel.json` supplies the build command.
3. Add production environment variables:
   - `DATABASE_URL`: the managed database’s TLS connection string;
   - `DATABASE_SSL_REJECT_UNAUTHORIZED=true`;
   - `PUBLIC_BASE_URL`: optional for the `*.vercel.app` production alias, **required** when using a custom domain.
4. Deploy. The build applies the Drizzle schema and builds Next.js.
5. Open the production alias (not an individual preview deployment URL). Vercel production environments expose `VERCEL_PROJECT_PRODUCTION_URL`, which the app can use for QR generation. A fixed custom domain with `PUBLIC_BASE_URL` is preferable for event-day QR stability.

Serverless SSE connections may be time-limited by the platform. The client automatically reconnects and falls back to confirmed HTTP snapshot polling, so voting and state remain accurate through PostgreSQL.

## Option C: Netlify + managed Postgres

`netlify.toml` is included. Connect the Git repository, set `DATABASE_URL` and the variables from `.env.production.example`, and deploy. Netlify’s Next.js runtime handles the application routes. As with Vercel, streaming limits are covered by HTTP polling fallback.

## Cloudflare Pages note

Cloudflare Pages alone is not the easiest target for this existing Node/Postgres/Drizzle/SSE architecture. A Cloudflare deployment would require the OpenNext Cloudflare adapter, a compatible Postgres driver such as Hyperdrive/Neon, and separate validation. Do not deploy the static `out/` directory: this app has API routes and no static export.

## Final public URLs

For an event code such as `ABC234` on `https://roko-example.onrender.com`:

- Main website: `https://roko-example.onrender.com/`
- Presenter console: `https://roko-example.onrender.com/presenter`
- Projector display: `https://roko-example.onrender.com/display?room=ABC234`
- Audience voting/QR target: `https://roko-example.onrender.com/audience?room=ABC234`

The presenter creates the event code inside `/presenter`; it is not a secret admin credential. The presenter passphrase is required to create/resume and control that event. Audience visitors only receive anonymous session cookies for duplicate-vote limits.

## Authentication hardening (root cause of “Server is down”)

“Server is down” was not a passphrase verdict. Two independent faults produced it:

1. **Infrastructure:** the app was only reachable through a temporary tunnel tied to a sandbox. When the sandbox stopped, every URL failed at the network layer. The permanent fix is the hosting migration in this document — no tunnel, no local server.
2. **A real code defect:** passphrase verification could throw on a malformed/legacy stored hash (`timingSafeEqual` length mismatch), which escaped as an opaque 5xx that clients rendered as a server failure. `checkPassword()` now validates hash shape, returns a controlled `false` on any problem, and logs the detail server-side only. A wrong passphrase, unknown event code, or damaged credential now returns a clean `401` and the event remains intact.

Additional auth fixes:

- Presenter control accepts an **HttpOnly cookie or a bearer token**, so cookie-rewriting proxies cannot break the console.
- Sessions use a **7-day sliding expiry**, extended on authenticated use. A refresh never destroys the event.
- On genuine expiry/revocation the console shows **Reconnect**, pre-fills the event code, and retries the interrupted action after successful re-authentication.
- POSTs are origin-checked against the request host **and** the canonical `PUBLIC_BASE_URL`/`RENDER_EXTERNAL_URL`, so reverse proxies that rewrite `Host` still work while cross-site submissions stay blocked.
- Login and event creation are rate-limited in PostgreSQL.

## Database hostname resolution (Render region mismatch)

Render blueprints give the web service the database's **private-network** hostname (for example `dpg-abc123-a`). That name only resolves when the service and the database are in the same region, and a cross-region blueprint produces:

```
[db-migrate] failed: getaddrinfo ENOTFOUND dpg-abc123-a
```

`scripts/db-url.mjs` now resolves this automatically. Before the migration and before the server start it probes each candidate endpoint with a real PostgreSQL handshake — the configured private host first, then the public hostnames `dpg-abc123-a.<region>-postgres.render.com` — and uses the first endpoint that actually answers. Render publishes DNS for every region variant, so resolution alone is not enough; only a completed handshake (or an authentication/database-name reply, which still proves the correct server) is accepted. If nothing answers, the configured value is used unchanged so the real error surfaces.

No region pinning is required in `render.yaml`; connectivity is handled at startup.

## Schema deployment without interactive prompts

`drizzle-kit push` asks for confirmation and therefore stalls or fails in non-interactive CI builds. Production schema setup now uses the idempotent `scripts/db-migrate.mjs`, which creates/updates all five tables with `IF NOT EXISTS` and a single additive `ALTER` per later column, then clears expired sessions:

```
node scripts/db-migrate.mjs
```

All manifests and the `Dockerfile` call it. Render runs it as part of `startCommand`; Vercel/Netlify run it in the build. `/api/health` now reports `schemaReady` and the table count, so hosting verification is meaningful rather than a bare ping.

## Public origin and presenter session recovery (new)

The console now has two production safeguards:

1. **Public event origin** — in **Connect devices**, paste the permanent HTTPS address of this deployment (for example `https://roko-basilisk.onrender.com`) and press **Save origin**. It is stored server-side for that event and immediately drives the audience QR, projector link and audience link. Use **Use this host** to clear the override and fall back to automatic detection (`PUBLIC_BASE_URL`, `RENDER_EXTERNAL_URL`, Vercel production URL, or trusted forwarded HTTPS headers). Only `https://` origins are accepted; the AI-builder preview, localhost and private-network hosts are never used for a production QR.
2. **Session recovery** — presenter tokens are stored both as an HttpOnly cookie and as a tablet-local bearer token with a 7-day sliding expiry, so a refresh no longer ends the console and a proxy that rewrites cookies cannot break it. If a token is genuinely revoked or expired, the console opens a **Reconnect** dialog with the event code pre-filled; re-entering the passphrase restores control and automatically retries the pending action. Slides, polls and votes are never cleared by re-authentication.

## Post-deploy acceptance

1. Open `/api/health` and confirm `{"ok":true,"database":"connected"}`.
2. Create an event at `/presenter` on the tablet.
3. In **Connect devices**, confirm the QR uses the permanent HTTPS audience URL. If it says permanent HTTPS QR pending, set `PUBLIC_BASE_URL` to the exact origin and redeploy.
4. Open the projector link on the event computer and click **Enable score** and fullscreen once.
5. Scan the QR with Android and iPhone phones on both venue Wi-Fi and cellular data.
6. Run one rehearsal poll, submit from two phones, verify live bars, close it, then reset that poll or create a fresh event before the competition.
7. Confirm refresh on projector and audience restores the same event and current poll.

The current sandbox has no Vercel/Netlify/Cloudflare/Render CLI authentication, Git remote, or cloud token. Therefore this delivery is deployment-ready and locally production-verified, but an external permanent domain must be created in the presenter’s hosting account using the steps above. No temporary AI-builder URL is encoded as the production QR.
