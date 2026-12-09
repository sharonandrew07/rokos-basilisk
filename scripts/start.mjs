#!/usr/bin/env node
// Production entry point: normalise DATABASE_URL (Render private -> public host
// fallback), then start the Next.js server with the corrected environment.
import { spawn } from 'node:child_process';
import { resolveDatabaseUrl } from './db-url.mjs';

const resolved = await resolveDatabaseUrl(process.env.DATABASE_URL || '');
const env = { ...process.env };
if (resolved) env.DATABASE_URL = resolved;

const child = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '0.0.0.0', '--port', process.env.PORT || '3000'], {
  stdio: 'inherit',
  env,
});
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
child.on('exit', code => process.exit(code ?? 0));
