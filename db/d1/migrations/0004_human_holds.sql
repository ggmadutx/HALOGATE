CREATE TABLE IF NOT EXISTS human_holds (
  id TEXT PRIMARY KEY,
  org_profile_id TEXT NOT NULL,
  receipt_id TEXT NOT NULL,
  mandate_id TEXT NOT NULL,
  tool_name TEXT NOT NULL,
  params_sha256 TEXT NOT NULL,
  requested_usd REAL DEFAULT 0,
  decision_reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL,
  answered_at TEXT,
  consumed_at TEXT
);
CREATE INDEX IF NOT EXISTS human_holds_org_call_idx ON human_holds (org_profile_id, tool_name, params_sha256, status);
