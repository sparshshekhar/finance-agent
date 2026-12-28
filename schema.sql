CREATE TABLE IF NOT EXISTS articles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  source TEXT NOT NULL,
  link TEXT NOT NULL,
  published_at TEXT,
  fingerprint TEXT NOT NULL UNIQUE,
  raw_summary TEXT,
  fetched_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS classifications (
  article_id INTEGER PRIMARY KEY REFERENCES articles(id),
  category TEXT,
  importance TEXT,
  sentiment TEXT,
  sectors TEXT,
  why_it_matters TEXT
);

CREATE TABLE IF NOT EXISTS digests (
  date TEXT PRIMARY KEY,
  digest_json TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS meta (
  key TEXT PRIMARY KEY,
  value TEXT
);