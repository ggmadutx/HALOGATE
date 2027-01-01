export const D1_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS org_profiles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  industry TEXT NOT NULL DEFAULT 'software',
  size TEXT NOT NULL DEFAULT 'startup',
  plan TEXT NOT NULL DEFAULT 'free',
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  bitcoin_anchoring_enabled INTEGER DEFAULT 0,
  sidecar_public_key_pem TEXT,
  sidecar_private_key_pem TEXT,
  issuer_public_key_pem TEXT,
  issuer_private_key_pem TEXT,
  issued_mandate TEXT,
  mcp_upstream_url TEXT,
  webhook_secret TEXT,
  per_action_max_usd REAL DEFAULT 250,
  cumulative_window_max_usd REAL DEFAULT 1000,
  max_calls_per_minute INTEGER DEFAULT 60,
  max_identical_call_streak INTEGER DEFAULT 3,
  step_up_webhook_url TEXT,
  kill_switch_enabled INTEGER DEFAULT 0,
  observe_mode_enabled INTEGER DEFAULT 0,
  monthly_guarded_calls INTEGER DEFAULT 0,
  usage_period_start TEXT DEFAULT (datetime('now')),
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  org_profile_id TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS api_keys (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  org_profile_id TEXT,
  name TEXT NOT NULL DEFAULT 'sidecar',
  key_prefix TEXT NOT NULL,
  key_hash TEXT NOT NULL,
  key_ciphertext TEXT,
  last_four_chars TEXT NOT NULL,
  status TEXT DEFAULT 'active',
  expires_at TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS billing_accounts (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  org_profile_id TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free',
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  status TEXT DEFAULT 'active',
  metadata TEXT,
  updated_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS execution_receipts (
  id TEXT PRIMARY KEY,
  org_profile_id TEXT NOT NULL,
  mandate_id TEXT NOT NULL,
  policy_id TEXT NOT NULL,
  policy_sha256 TEXT NOT NULL,
  tool_name TEXT NOT NULL,
  params_sha256 TEXT NOT NULL,
  decision TEXT NOT NULL,
  decision_reason TEXT NOT NULL,
  sequence_snapshot TEXT NOT NULL,
  prev_receipt_hash TEXT NOT NULL,
  receipt_hash TEXT NOT NULL,
  sidecar_signature_b64 TEXT NOT NULL,
  merkle_batch_id TEXT,
  merkle_proof TEXT,
  bitcoin_anchor_proof TEXT,
  anchor_type TEXT DEFAULT 'RFC3161_TSA',
  anchor_proof TEXT,
  executed_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS mandate_window_counters (
  mandate_id TEXT PRIMARY KEY,
  window_spend_usd REAL DEFAULT 0,
  window_actions INTEGER DEFAULT 0,
  last_params_sha256 TEXT,
  last_tool_name TEXT,
  last_allowed_params_sha256 TEXT,
  last_allowed_tool_name TEXT,
  duplicate_streak INTEGER DEFAULT 0,
  window_expires_at TEXT,
  recent_call_timestamps TEXT
);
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
CREATE TABLE IF NOT EXISTS webhook_deliveries (
  id TEXT PRIMARY KEY,
  org_profile_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  url TEXT NOT NULL,
  payload TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  attempt_number INTEGER NOT NULL DEFAULT 0,
  http_status INTEGER,
  next_retry_at TEXT,
  delivered_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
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
CREATE TABLE IF NOT EXISTS http_rate_limit_buckets (
  bucket_key TEXT PRIMARY KEY,
  window_expires_at TEXT NOT NULL,
  hit_count INTEGER NOT NULL DEFAULT 0
);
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
CREATE UNIQUE INDEX IF NOT EXISTS execution_receipts_receipt_hash_idx ON execution_receipts (receipt_hash);
CREATE INDEX IF NOT EXISTS execution_receipts_org_mandate_idx ON execution_receipts (org_profile_id, mandate_id, executed_at);
CREATE INDEX IF NOT EXISTS human_holds_org_call_idx ON human_holds (org_profile_id, tool_name, params_sha256, status);
CREATE INDEX IF NOT EXISTS mandate_cutovers_org_idx ON mandate_cutovers (org_profile_id, created_at);
`;
