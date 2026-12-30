-- Migration: 011_add_execution_receipts
-- Description: Agent runtime execution receipts + mandate window counters,
-- with tenant RLS matching 007_enforce_tenant_rls.sql and FORCE RLS.
-- Also adds the opt-in Bitcoin anchoring flag used by the OP_RETURN worker.

ALTER TABLE "org_profiles"
  ADD COLUMN IF NOT EXISTS "bitcoin_anchoring_enabled" boolean DEFAULT false;

CREATE TABLE IF NOT EXISTS "execution_receipts" (
  "id" varchar(64) PRIMARY KEY,
  "org_profile_id" varchar(64) NOT NULL,
  "mandate_id" varchar(64) NOT NULL,
  "policy_id" varchar(128) NOT NULL,
  "policy_sha256" varchar(64) NOT NULL,
  "tool_name" varchar(128) NOT NULL,
  "params_sha256" varchar(64) NOT NULL,
  "decision" varchar(32) NOT NULL,
  "decision_reason" varchar(128) NOT NULL,
  "sequence_snapshot" jsonb NOT NULL,
  "prev_receipt_hash" varchar(64) NOT NULL,
  "receipt_hash" varchar(64) NOT NULL,
  "sidecar_signature_b64" text NOT NULL,
  "merkle_batch_id" varchar(64),
  "anchor_type" varchar(32) DEFAULT 'RFC3161_TSA',
  "anchor_proof" text,
  "executed_at" timestamptz NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT execution_receipts_decision_chk
    CHECK ("decision" IN ('ALLOW', 'DENY', 'STEP_UP_REQUIRED', 'LOOP_DETECTED_DENY'))
);

CREATE INDEX IF NOT EXISTS "execution_receipts_org_idx"
  ON "execution_receipts" ("org_profile_id");
CREATE INDEX IF NOT EXISTS "execution_receipts_mandate_idx"
  ON "execution_receipts" ("mandate_id");
CREATE INDEX IF NOT EXISTS "execution_receipts_merkle_batch_idx"
  ON "execution_receipts" ("merkle_batch_id");
CREATE INDEX IF NOT EXISTS "execution_receipts_executed_at_idx"
  ON "execution_receipts" ("executed_at");
CREATE UNIQUE INDEX IF NOT EXISTS "execution_receipts_receipt_hash_idx"
  ON "execution_receipts" ("receipt_hash");

CREATE TABLE IF NOT EXISTS "mandate_window_counters" (
  "mandate_id" varchar(64) PRIMARY KEY,
  "window_spend_usd" numeric(18,4) DEFAULT 0,
  "window_actions" int DEFAULT 0,
  "last_params_sha256" varchar(64),
  "duplicate_streak" int DEFAULT 0,
  "window_expires_at" timestamptz
);

ALTER TABLE "execution_receipts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "execution_receipts" FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "execution_receipts";
CREATE POLICY tenant_isolation_policy ON "execution_receipts"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_org_id', true) IS NOT NULL AND
    current_setting('app.current_org_id', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_org_id', true)
    )
  )
  WITH CHECK (
    current_setting('app.current_org_id', true) IS NOT NULL AND
    current_setting('app.current_org_id', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_org_id', true)
    )
  );
