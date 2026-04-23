-- 009_add_subprocessor_registry_tables.sql
--
-- Creates persistent tables for the sub-processor registry endpoints
-- (/api/legal/subprocessors/subscribe and /object). Replaces the previous
-- inline `CREATE TABLE IF NOT EXISTS` bootstrap in server/routes/subprocessor-routes.ts
-- so the schema is managed through change management (SOC 2 CC8.1).

CREATE TABLE IF NOT EXISTS subprocessor_subscriptions (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  organization_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS subprocessor_subscriptions_email_idx
  ON subprocessor_subscriptions (email);
CREATE INDEX IF NOT EXISTS subprocessor_subscriptions_org_idx
  ON subprocessor_subscriptions (organization_id);

CREATE TABLE IF NOT EXISTS subprocessor_objections (
  id SERIAL PRIMARY KEY,
  organization_id VARCHAR(255) NOT NULL,
  sub_processor_id VARCHAR(255) NOT NULL,
  objection_reason TEXT NOT NULL,
  contact_email VARCHAR(255) NOT NULL,
  objection_ref VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS subprocessor_objections_org_idx
  ON subprocessor_objections (organization_id);
CREATE INDEX IF NOT EXISTS subprocessor_objections_ref_idx
  ON subprocessor_objections (objection_ref);
