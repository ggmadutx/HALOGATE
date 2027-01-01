ALTER TABLE mandate_window_counters ADD COLUMN last_tool_name TEXT;
ALTER TABLE mandate_window_counters ADD COLUMN last_allowed_tool_name TEXT;
ALTER TABLE mandate_window_counters ADD COLUMN recent_call_timestamps TEXT;

CREATE TABLE IF NOT EXISTS mandate_window_locks (
  mandate_id TEXT PRIMARY KEY,
  owner TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS mcp_idempotency_keys (
  org_profile_id TEXT NOT NULL,
  idempotency_key TEXT NOT NULL,
  request_sha256 TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  response_json TEXT,
  created_at TEXT NOT NULL,
  PRIMARY KEY (org_profile_id, idempotency_key)
);
