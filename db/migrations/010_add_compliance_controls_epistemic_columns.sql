-- Migration 010: Add epistemic decay & freshness columns to compliance_controls
--
-- The Drizzle schema at shared/schema/compliance.ts defines four columns that
-- were missing from the live `compliance_controls` table, causing the
-- EpistemicResilience scheduled job to fail on every org on every run:
--
--   freshness_status (enum), freshness_score (real),
--   last_epistemic_check_at (timestamp), org_profile_id (varchar)
--
-- This migration brings the table in line with the Drizzle schema. It is
-- idempotent (IF NOT EXISTS / DO block) so it is safe to re-run.

DO $$ BEGIN
  CREATE TYPE freshness_status AS ENUM ('verified','stale','expired','unverified');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

ALTER TABLE compliance_controls
  ADD COLUMN IF NOT EXISTS org_profile_id varchar,
  ADD COLUMN IF NOT EXISTS freshness_status freshness_status DEFAULT 'unverified',
  ADD COLUMN IF NOT EXISTS freshness_score real DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_epistemic_check_at timestamp;

CREATE INDEX IF NOT EXISTS idx_compliance_controls_org_profile_id
  ON compliance_controls(org_profile_id);
