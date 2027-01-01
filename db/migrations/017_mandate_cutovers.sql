CREATE TABLE IF NOT EXISTS mandate_cutovers (
  id varchar(64) PRIMARY KEY,
  org_profile_id varchar(64) NOT NULL,
  previous_mandate_id varchar(64) NOT NULL,
  next_mandate_id varchar(64) NOT NULL,
  carried_window_spend_usd numeric(18,4) DEFAULT 0,
  carried_window_actions int DEFAULT 0,
  payload jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS mandate_cutovers_org_idx ON mandate_cutovers (org_profile_id, created_at);
