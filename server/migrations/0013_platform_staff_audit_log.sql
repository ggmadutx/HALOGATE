CREATE TABLE IF NOT EXISTS "platform_staff_audit_log" (
  "id"               VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  "target_staff_id"  VARCHAR NOT NULL REFERENCES "platform_staff"("id") ON DELETE CASCADE,
  "performed_by_id"  VARCHAR NOT NULL,
  "performed_by_email" VARCHAR NOT NULL,
  "action"           VARCHAR NOT NULL,
  "previous_value"   VARCHAR,
  "new_value"        VARCHAR,
  "created_at"       TIMESTAMP DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS "idx_psal_target_staff_id" ON "platform_staff_audit_log" ("target_staff_id");
CREATE INDEX IF NOT EXISTS "idx_psal_performed_by_id" ON "platform_staff_audit_log" ("performed_by_id");
CREATE INDEX IF NOT EXISTS "idx_psal_created_at"      ON "platform_staff_audit_log" ("created_at" DESC);
