-- Partner Channel Phase 2 - Fix/Enhancement Migration
-- Adds missing columns to existing tables to support new Phase 2 functionality

-- ============================================================================
-- ADD MISSING COLUMNS TO mdf_requests
-- ============================================================================

-- Add columns if they don't exist
ALTER TABLE mdf_requests
  ADD COLUMN IF NOT EXISTS request_title VARCHAR(255),
  ADD COLUMN IF NOT EXISTS activity_category mdf_activity_category,
  ADD COLUMN IF NOT EXISTS activity_description TEXT,
  ADD COLUMN IF NOT EXISTS expected_outcomes TEXT,
  ADD COLUMN IF NOT EXISTS approval_notes TEXT,
  ADD COLUMN IF NOT EXISTS proof_of_completion JSONB,
  ADD COLUMN IF NOT EXISTS results_documentation TEXT,
  ADD COLUMN IF NOT EXISTS reimbursement_amount NUMERIC(10, 2),
  ADD COLUMN IF NOT EXISTS reimbursement_date TIMESTAMP,
  ADD COLUMN IF NOT EXISTS reimbursement_method VARCHAR(50),
  ADD COLUMN IF NOT EXISTS supporting_documents JSONB;

-- Backfill request_title from event_name if null
UPDATE mdf_requests SET request_title = event_name WHERE request_title IS NULL;

-- Backfill activity_category from request_type if null
UPDATE mdf_requests SET activity_category =
  CASE request_type::text
    WHEN 'event' THEN 'event_sponsorship'::mdf_activity_category
    WHEN 'campaign' THEN 'digital_campaigns'::mdf_activity_category
    WHEN 'content' THEN 'content_marketing'::mdf_activity_category
    WHEN 'training' THEN 'partner_certification'::mdf_activity_category
    ELSE 'other'::mdf_activity_category
  END
WHERE activity_category IS NULL AND request_type IS NOT NULL;

-- Add indexes for new columns
CREATE INDEX IF NOT EXISTS idx_mdf_requests_activity_category ON mdf_requests(activity_category);

-- ============================================================================
-- VERIFY CRITICAL TABLES EXIST
-- ============================================================================

-- These should already exist from previous migrations, but verify
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'partner_onboarding_status') THEN
    RAISE EXCEPTION 'partner_onboarding_status table missing - run base partner migration first';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'partner_onboarding_tasks') THEN
    RAISE EXCEPTION 'partner_onboarding_tasks table missing - run base partner migration first';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'demo_environments') THEN
    RAISE EXCEPTION 'demo_environments table missing - run base partner migration first';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'demo_access_shares') THEN
    RAISE EXCEPTION 'demo_access_shares table missing - run base partner migration first';
  END IF;
END $$;

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON COLUMN mdf_requests.request_title IS 'Descriptive title for the MDF request';
COMMENT ON COLUMN mdf_requests.activity_category IS 'Category of marketing activity (event, campaign, content, etc.)';
COMMENT ON COLUMN mdf_requests.activity_description IS 'Detailed description of planned activity';
COMMENT ON COLUMN mdf_requests.expected_outcomes IS 'Expected results and success metrics';
COMMENT ON COLUMN mdf_requests.proof_of_completion IS 'Receipts, photos, reports, lead data (JSONB)';
COMMENT ON COLUMN mdf_requests.results_documentation IS 'Documented outcomes and ROI from completed activity';
COMMENT ON COLUMN mdf_requests.reimbursement_amount IS 'Actual amount reimbursed to partner';
COMMENT ON COLUMN mdf_requests.reimbursement_date IS 'Date reimbursement was processed';
COMMENT ON COLUMN mdf_requests.reimbursement_method IS 'Payment method (wire, ach, credit)';

-- Migration complete
SELECT 'Phase 2 Fix Migration Complete - mdf_requests table enhanced' AS status;
