CREATE TABLE IF NOT EXISTS mandate_cutovers (
  id TEXT PRIMARY KEY,
  org_profile_id TEXT NOT NULL,
  previous_mandate_id TEXT NOT NULL,
  next_mandate_id TEXT NOT NULL,
  carried_window_spend_usd REAL DEFAULT 0,
  carried_window_actions INTEGER DEFAULT 0,
  payload TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS mandate_cutovers_org_idx ON mandate_cutovers (org_profile_id, created_at);
