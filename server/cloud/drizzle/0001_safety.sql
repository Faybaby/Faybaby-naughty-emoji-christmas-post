ALTER TABLE sessions ADD COLUMN device TEXT
--> statement-breakpoint
CREATE TABLE blocks (owner TEXT NOT NULL, target TEXT NOT NULL, expires INTEGER NOT NULL, PRIMARY KEY(owner,target))
--> statement-breakpoint
CREATE TABLE reports (id TEXT PRIMARY KEY, reporter TEXT NOT NULL, target TEXT NOT NULL, reason TEXT NOT NULL, created INTEGER NOT NULL, expires INTEGER NOT NULL)
--> statement-breakpoint
CREATE INDEX reports_expiry ON reports(expires)
--> statement-breakpoint
CREATE INDEX reports_target ON reports(target,created)
