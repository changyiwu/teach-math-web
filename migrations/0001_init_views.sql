CREATE TABLE IF NOT EXISTS page_views (
  page_key TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT OR IGNORE INTO page_views (page_key, count) VALUES ('homepage', 0);
