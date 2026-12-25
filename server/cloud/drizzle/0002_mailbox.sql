CREATE TABLE mailbox_letters (
 id TEXT PRIMARY KEY, sender TEXT NOT NULL, recipient TEXT, request_id TEXT NOT NULL,
 art INTEGER NOT NULL, emoji TEXT NOT NULL, created INTEGER NOT NULL, expires INTEGER NOT NULL,
 opened INTEGER, reply_art INTEGER, reply_emoji TEXT, replied INTEGER, reply_opened INTEGER,
 closed INTEGER, UNIQUE(sender,request_id))
--> statement-breakpoint
CREATE INDEX mailbox_queue ON mailbox_letters(recipient,closed,expires,created)
--> statement-breakpoint
CREATE INDEX mailbox_sender ON mailbox_letters(sender,expires)
--> statement-breakpoint
CREATE INDEX mailbox_recipient ON mailbox_letters(recipient,expires)
--> statement-breakpoint
CREATE TABLE post_presence (device TEXT PRIMARY KEY, seen INTEGER NOT NULL)
--> statement-breakpoint
CREATE INDEX post_presence_seen ON post_presence(seen)
