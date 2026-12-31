PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS tickets (
  digest TEXT PRIMARY KEY, role TEXT NOT NULL CHECK(role IN ('member','admin')),
  created INTEGER NOT NULL, expiry INTEGER NOT NULL, revoked INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS members (
  id TEXT PRIMARY KEY, nickname TEXT NOT NULL UNIQUE, bio TEXT NOT NULL DEFAULT '',
  ticket TEXT NOT NULL UNIQUE REFERENCES tickets(digest),
  login TEXT NOT NULL UNIQUE, role TEXT NOT NULL, joined INTEGER NOT NULL,
  banned INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS sessions (
  digest TEXT PRIMARY KEY, member TEXT NOT NULL REFERENCES members(id), expiry INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_by_member ON sessions(member);
CREATE INDEX IF NOT EXISTS sessions_exp ON sessions(expiry);
CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK(kind IN ('question','work')),
  author TEXT NOT NULL REFERENCES members(id), doc TEXT NOT NULL CHECK(json_valid(doc)),
  created INTEGER NOT NULL, updated INTEGER NOT NULL, hidden INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS posts_time ON posts(hidden,created DESC);
CREATE INDEX IF NOT EXISTS posts_author ON posts(author);
CREATE TABLE IF NOT EXISTS replies (
  id TEXT PRIMARY KEY, q TEXT NOT NULL, author TEXT NOT NULL REFERENCES members(id),
  type TEXT NOT NULL, message TEXT NOT NULL, target TEXT NOT NULL DEFAULT '',
  mediaKey TEXT NOT NULL DEFAULT '', stamp INTEGER NOT NULL, hidden INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS reply_thread ON replies(q,hidden,stamp);
CREATE INDEX IF NOT EXISTS reply_author ON replies(author,stamp);
CREATE UNIQUE INDEX IF NOT EXISTS accepted ON replies(q,target) WHERE type='connect' AND hidden=0;
CREATE TABLE IF NOT EXISTS reactions (
  member TEXT NOT NULL REFERENCES members(id), kind TEXT NOT NULL, target TEXT NOT NULL,
  PRIMARY KEY(member,kind,target)
);
CREATE INDEX IF NOT EXISTS same_issue ON reactions(kind,target);
CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY, reporter TEXT NOT NULL REFERENCES members(id), target TEXT NOT NULL,
  reason TEXT NOT NULL, stamp INTEGER NOT NULL, closed INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS report_queue ON reports(closed,stamp);
CREATE TABLE IF NOT EXISTS uploads (
  id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES members(id), mime TEXT NOT NULL,
  bytes INTEGER NOT NULL, storage TEXT NOT NULL, created INTEGER NOT NULL,
  ready INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS uploads_by_user ON uploads(owner,created);
CREATE TABLE IF NOT EXISTS pictures (id TEXT PRIMARY KEY REFERENCES uploads(id) ON DELETE CASCADE, content BLOB NOT NULL);
CREATE TABLE IF NOT EXISTS attached (
  upload TEXT NOT NULL REFERENCES uploads(id) ON DELETE CASCADE,
  post TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE, PRIMARY KEY(upload,post)
);
CREATE INDEX IF NOT EXISTS attachment_post ON attached(post);
CREATE TABLE IF NOT EXISTS limits (key TEXT PRIMARY KEY, n INTEGER NOT NULL, expiry INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS limit_expiry ON limits(expiry);

CREATE TABLE IF NOT EXISTS sites (
  member TEXT PRIMARY KEY REFERENCES members(id),
  homepage TEXT NOT NULL DEFAULT '',
  feed TEXT NOT NULL DEFAULT ''
);

-- Private account information. Never join this into public profiles.
CREATE TABLE IF NOT EXISTS member_emails (
 member TEXT PRIMARY KEY REFERENCES members(id), address TEXT UNIQUE NOT NULL, verified INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS mail_codes (
 scope TEXT PRIMARY KEY, proof TEXT NOT NULL, expires INTEGER NOT NULL, tries INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS member_passwords (
 member TEXT PRIMARY KEY REFERENCES member_emails(member) ON DELETE CASCADE,
 verifier TEXT NOT NULL, updated INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS nickname_changes (
 member TEXT PRIMARY KEY REFERENCES members(id) ON DELETE CASCADE,
 changed INTEGER NOT NULL
);
CREATE TRIGGER IF NOT EXISTS track_nickname AFTER UPDATE OF nickname ON members
WHEN OLD.nickname <> NEW.nickname
BEGIN
 INSERT INTO nickname_changes(member,changed) VALUES(NEW.id,unixepoch()*1000)
 ON CONFLICT(member) DO UPDATE SET changed=excluded.changed;
END;
CREATE TABLE IF NOT EXISTS profile_images (
 member TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
 kind TEXT NOT NULL CHECK(kind IN ('avatar','wallpaper')),
 image_id TEXT NOT NULL UNIQUE, content BLOB NOT NULL, PRIMARY KEY(member,kind)
);
