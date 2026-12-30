ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS issuer_public_key_pem text;
ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS issuer_private_key_pem text;
ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS issued_mandate jsonb;
ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS mcp_upstream_url text;
ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS webhook_secret text;

ALTER TABLE execution_receipts ADD COLUMN IF NOT EXISTS merkle_proof jsonb;
ALTER TABLE execution_receipts ADD COLUMN IF NOT EXISTS bitcoin_anchor_proof jsonb;

ALTER TABLE mandate_window_counters ADD COLUMN IF NOT EXISTS last_allowed_params_sha256 varchar(64);

CREATE TABLE IF NOT EXISTS webhook_deliveries (
  id varchar(64) PRIMARY KEY,
  org_profile_id varchar(64) NOT NULL,
  event_type varchar(64) NOT NULL,
  url text NOT NULL,
  payload jsonb NOT NULL,
  status varchar(32) NOT NULL DEFAULT 'pending',
  attempt_number int NOT NULL DEFAULT 0,
  http_status int,
  next_retry_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS webhook_deliveries_retry_idx
  ON webhook_deliveries (status, next_retry_at);
