CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  parent_id INTEGER,            -- NULL = 開團/留言主文, 有值 = 回覆
  name TEXT NOT NULL,
  tag TEXT NOT NULL DEFAULT '',
  when_text TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL,
  ip_hash TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_posts_parent ON posts(parent_id, created_at);
CREATE INDEX IF NOT EXISTS idx_posts_ip ON posts(ip_hash, created_at);

-- 首頁「本週開團」等管理員可編輯區塊（2026-12-18）
CREATE TABLE IF NOT EXISTS blocks (key TEXT PRIMARY KEY, html TEXT NOT NULL, updated_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS block_history (id INTEGER PRIMARY KEY AUTOINCREMENT, key TEXT NOT NULL, html TEXT NOT NULL, saved_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS idx_bh_key ON block_history(key, id);
CREATE TABLE IF NOT EXISTS join_requests (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, cls TEXT NOT NULL, level INTEGER NOT NULL, discord TEXT, note TEXT, ip_hash TEXT, created_at INTEGER NOT NULL, done INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS idx_join_ip ON join_requests(ip_hash, created_at);
-- 2026-12-18: applicants must tick 同意公會規定
ALTER TABLE join_requests ADD COLUMN agreed INTEGER NOT NULL DEFAULT 0;
