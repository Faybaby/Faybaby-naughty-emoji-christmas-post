CREATE TABLE sessions (id TEXT PRIMARY KEY, animal TEXT NOT NULL, flag TEXT NOT NULL, mode TEXT NOT NULL, state TEXT NOT NULL, partner TEXT, created INTEGER NOT NULL, seen INTEGER NOT NULL, activity INTEGER NOT NULL, sent INTEGER NOT NULL DEFAULT 0, operation TEXT)
--> statement-breakpoint
CREATE INDEX sessions_wait ON sessions(mode, state, created)
--> statement-breakpoint
CREATE TABLE events (id TEXT PRIMARY KEY, recipient TEXT NOT NULL, created INTEGER NOT NULL, payload TEXT NOT NULL)
--> statement-breakpoint
CREATE INDEX events_recipient ON events(recipient, created)
--> statement-breakpoint
CREATE TABLE letters (id TEXT PRIMARY KEY, sender TEXT NOT NULL, recipient TEXT NOT NULL, created INTEGER NOT NULL, opened INTEGER NOT NULL DEFAULT 0)
--> statement-breakpoint
CREATE INDEX letters_receiver ON letters(recipient, created)
--> statement-breakpoint
CREATE TABLE rate (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL)
