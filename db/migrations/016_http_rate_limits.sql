CREATE TABLE IF NOT EXISTS http_rate_limit_buckets (
  bucket_key varchar(320) PRIMARY KEY,
  window_expires_at timestamptz NOT NULL,
  hit_count int NOT NULL DEFAULT 0
);
