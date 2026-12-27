ALTER TABLE members ADD COLUMN mode TEXT NOT NULL DEFAULT 'ask' CHECK(mode IN ('ask','both','make'));
ALTER TABLE tickets ADD COLUMN maker INTEGER NOT NULL DEFAULT 0;
UPDATE members SET mode='both' WHERE role='admin' OR id IN (SELECT author FROM posts WHERE kind='work');
CREATE TABLE challenges (id TEXT PRIMARY KEY, answer TEXT UNIQUE NOT NULL, expiry INTEGER NOT NULL);
CREATE INDEX challenge_expiry ON challenges(expiry);
