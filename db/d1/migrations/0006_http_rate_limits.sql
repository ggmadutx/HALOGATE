CREATE TABLE IF NOT EXISTS http_rate_limit_buckets (
  bucket_key TEXT PRIMARY KEY,
  window_expires_at TEXT NOT NULL,
  hit_count INTEGER NOT NULL DEFAULT 0
);
