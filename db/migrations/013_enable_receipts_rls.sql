-- Migration: 013_enable_receipts_rls
-- Idempotent RLS enablement for V1 databases that were bootstrapped
-- before FORCE ROW LEVEL SECURITY was applied to execution_receipts.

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

CREATE UNIQUE INDEX IF NOT EXISTS "execution_receipts_receipt_hash_idx"
  ON "execution_receipts" ("receipt_hash");
CREATE INDEX IF NOT EXISTS "execution_receipts_org_mandate_idx"
  ON "execution_receipts" ("org_profile_id", "mandate_id", "executed_at");
