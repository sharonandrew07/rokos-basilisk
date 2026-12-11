import { pgTable, text, integer, boolean, timestamp, primaryKey, index } from 'drizzle-orm/pg-core';

// Two presentations can share one PostgreSQL database by giving each its own
// table prefix, e.g. DB_TABLE_PREFIX=viksit_. Default keeps the original names.
const prefix = process.env.DB_TABLE_PREFIX || 'basilisk_';

export const events = pgTable(`${prefix}events`, {
  code: text('code').primaryKey(),
  passwordHash: text('password_hash').notNull(),
  slide: integer('slide').notNull().default(1),
  phase: text('phase').notNull().default('INTRO'),
  activePoll: integer('active_poll'),
  resultsVisible: boolean('results_visible').notNull().default(true),
  fallback: boolean('fallback').notNull().default(false),
  language: text('language').notNull().default('en'),
  audioEnabled: boolean('audio_enabled').notNull().default(true),
  audioVolume: integer('audio_volume').notNull().default(34),
  resumePhase: text('resume_phase'),
  publicBaseUrl: text('public_base_url'),
  fullscreenRequest: integer('fullscreen_request').notNull().default(0),
  revision: integer('revision').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
export const presenterSessions = pgTable(`${prefix}sessions`, {
  tokenHash: text('token_hash').primaryKey(),
  room: text('room').notNull().references(() => events.code, { onDelete: 'cascade' }),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
});
export const pollRuns = pgTable(`${prefix}polls`, {
  room: text('room').notNull().references(() => events.code, { onDelete: 'cascade' }),
  poll: integer('poll').notNull(),
  generation: integer('generation').notNull().default(0),
  openedAt: timestamp('opened_at', { withTimezone: true }),
  closedAt: timestamp('closed_at', { withTimezone: true }),
}, t => [primaryKey({ columns: [t.room, t.poll] })]);
export const votes = pgTable(`${prefix}votes`, {
  room: text('room').notNull().references(() => events.code, { onDelete: 'cascade' }),
  poll: integer('poll').notNull(),
  voterHash: text('voter_hash').notNull(),
  choice: integer('choice').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, t => [primaryKey({ columns: [t.room, t.poll, t.voterHash] }), index(`${prefix}vote_totals`).on(t.room, t.poll, t.choice)]);
export const rateWindows = pgTable(`${prefix}rate_windows`, {
  key: text('key').primaryKey(),
  hits: integer('hits').notNull().default(1),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
});
