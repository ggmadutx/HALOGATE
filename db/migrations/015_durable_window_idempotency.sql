ALTER TABLE mandate_window_counters ADD COLUMN IF NOT EXISTS last_tool_name varchar(128);
ALTER TABLE mandate_window_counters ADD COLUMN IF NOT EXISTS last_allowed_tool_name varchar(128);
ALTER TABLE mandate_window_counters ADD COLUMN IF NOT EXISTS recent_call_timestamps jsonb DEFAULT '[]'::jsonb;

CREATE TABLE IF NOT EXISTS mcp_idempotency_keys (
  org_profile_id varchar(64) NOT NULL,
  idempotency_key varchar(255) NOT NULL,
  request_sha256 varchar(64) NOT NULL,
  status varchar(16) NOT NULL DEFAULT 'pending',
  response_json jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (org_profile_id, idempotency_key)
);
