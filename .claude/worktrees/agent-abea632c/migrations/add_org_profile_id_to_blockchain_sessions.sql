-- Migration: Add org_profile_id to blockchain session tables
-- Date: 2026-01-17
-- Purpose: Implement tenant isolation for MiCA, Travel Rule, and Stablecoin sessions

-- Add orgProfileId to MiCA Assessment Sessions
ALTER TABLE mica_assessment_sessions
ADD COLUMN IF NOT EXISTS org_profile_id INTEGER REFERENCES org_profile(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS mica_session_org_profile_idx
ON mica_assessment_sessions(org_profile_id);

-- Add orgProfileId to Travel Rule Sessions
ALTER TABLE travel_rule_sessions
ADD COLUMN IF NOT EXISTS org_profile_id INTEGER REFERENCES org_profile(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS travel_rule_session_org_profile_idx
ON travel_rule_sessions(org_profile_id);

-- Add orgProfileId to Stablecoin Reserve Sessions
ALTER TABLE stablecoin_reserve_sessions
ADD COLUMN IF NOT EXISTS org_profile_id INTEGER REFERENCES org_profile(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS stablecoin_reserve_session_org_profile_idx
ON stablecoin_reserve_sessions(org_profile_id);

-- Verification queries
-- SELECT COUNT(*) FROM mica_assessment_sessions WHERE org_profile_id IS NULL;
-- SELECT COUNT(*) FROM travel_rule_sessions WHERE org_profile_id IS NULL;
-- SELECT COUNT(*) FROM stablecoin_reserve_sessions WHERE org_profile_id IS NULL;
