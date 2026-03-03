-- Partner Channel Phase 2 - MDF, Onboarding, Demo Provisioning
-- Migration created: 2026-01-30

-- ============================================================================
-- ENUMS
-- ============================================================================

CREATE TYPE mdf_activity_category AS ENUM (
  'event_sponsorship',
  'digital_campaigns',
  'content_marketing',
  'sales_enablement',
  'partner_certification',
  'other'
);

CREATE TYPE mdf_request_status AS ENUM (
  'submitted',
  'under_review',
  'approved',
  'rejected',
  'completed',
  'cancelled'
);

CREATE TYPE partner_onboarding_status_enum AS ENUM (
  'not_started',
  'in_progress',
  'completed',
  'stalled'
);

CREATE TYPE demo_scenario AS ENUM (
  'crypto_exchange',
  'defi_protocol',
  'stablecoin_issuer',
  'nft_marketplace',
  'dao_treasury',
  'crypto_custodian'
);

CREATE TYPE onboarding_task_status AS ENUM (
  'pending',
  'in_progress',
  'completed',
  'skipped'
);

-- ============================================================================
-- MDF REQUESTS TABLE
-- ============================================================================

CREATE TABLE partner_mdf_requests (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id VARCHAR(255) NOT NULL REFERENCES reseller_partners(id),
  partner_code VARCHAR(50) NOT NULL,

  -- Request Details
  request_title VARCHAR(255) NOT NULL,
  activity_category mdf_activity_category NOT NULL,
  activity_description TEXT NOT NULL,
  expected_outcomes TEXT,
  requested_amount NUMERIC(10, 2) NOT NULL,

  -- Timeline
  activity_start_date DATE,
  activity_end_date DATE,

  -- Status & Approval
  status mdf_request_status NOT NULL DEFAULT 'submitted',
  submitted_at TIMESTAMP DEFAULT NOW(),
  reviewed_at TIMESTAMP,
  reviewed_by VARCHAR(255),
  approval_notes TEXT,
  rejection_reason TEXT,

  -- Completion & Reimbursement
  completed_at TIMESTAMP,
  proof_of_completion JSONB,
  results_documentation TEXT,
  reimbursement_amount NUMERIC(10, 2),
  reimbursement_date TIMESTAMP,
  reimbursement_method VARCHAR(50),

  -- Supporting Documents
  supporting_documents JSONB,

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_mdf_requests_partner ON partner_mdf_requests(partner_id);
CREATE INDEX idx_mdf_requests_status ON partner_mdf_requests(status);
CREATE INDEX idx_mdf_requests_submitted_at ON partner_mdf_requests(submitted_at);

-- ============================================================================
-- PARTNER ONBOARDING STATUS TABLE
-- ============================================================================

CREATE TABLE partner_onboarding_status (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id VARCHAR(255) NOT NULL UNIQUE REFERENCES reseller_partners(id),

  -- Automation Steps
  partner_code_generated BOOLEAN DEFAULT FALSE,
  portal_access_provisioned BOOLEAN DEFAULT FALSE,
  demo_environment_created BOOLEAN DEFAULT FALSE,
  welcome_email_sent BOOLEAN DEFAULT FALSE,
  onboarding_checklist_created BOOLEAN DEFAULT FALSE,
  onboarding_call_scheduled BOOLEAN DEFAULT FALSE,

  -- Partner Progress
  password_set BOOLEAN DEFAULT FALSE,
  profile_completed BOOLEAN DEFAULT FALSE,
  training_started BOOLEAN DEFAULT FALSE,
  training_completed BOOLEAN DEFAULT FALSE,
  first_client_submitted BOOLEAN DEFAULT FALSE,
  first_demo_delivered BOOLEAN DEFAULT FALSE,

  -- Overall Status
  onboarding_status partner_onboarding_status_enum DEFAULT 'not_started',
  onboarding_started_at TIMESTAMP,
  onboarding_completed_at TIMESTAMP,

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_onboarding_status_partner ON partner_onboarding_status(partner_id);
CREATE INDEX idx_onboarding_status_status ON partner_onboarding_status(onboarding_status);

-- ============================================================================
-- PARTNER ONBOARDING TASKS TABLE
-- ============================================================================

CREATE TABLE partner_onboarding_tasks (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id VARCHAR(255) NOT NULL REFERENCES reseller_partners(id),

  task_title VARCHAR(255) NOT NULL,
  task_description TEXT NOT NULL,
  status onboarding_task_status NOT NULL DEFAULT 'pending',
  priority VARCHAR(20) NOT NULL,
  category VARCHAR(50) NOT NULL,
  due_date DATE,
  completed_at TIMESTAMP,

  sort_order INTEGER DEFAULT 0,

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_onboarding_tasks_partner ON partner_onboarding_tasks(partner_id);
CREATE INDEX idx_onboarding_tasks_status ON partner_onboarding_tasks(status);
CREATE INDEX idx_onboarding_tasks_due_date ON partner_onboarding_tasks(due_date);

-- ============================================================================
-- DEMO ENVIRONMENTS EXTENSIONS
-- ============================================================================

-- Extend org_profiles for demo functionality
ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS is_demo BOOLEAN DEFAULT FALSE;
ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS demo_expires_at TIMESTAMP;
ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS demo_reset_count INTEGER DEFAULT 0;
ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS demo_last_reset_at TIMESTAMP;
ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS demo_owner_partner_id VARCHAR(255) REFERENCES reseller_partners(id);
ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS demo_scenario demo_scenario;

CREATE INDEX idx_org_profiles_is_demo ON org_profiles(is_demo) WHERE is_demo = TRUE;
CREATE INDEX idx_org_profiles_demo_owner ON org_profiles(demo_owner_partner_id) WHERE demo_owner_partner_id IS NOT NULL;

-- Demo environments tracking
CREATE TABLE demo_environments (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  org_profile_id VARCHAR(255) NOT NULL UNIQUE REFERENCES org_profiles(id) ON DELETE CASCADE,
  partner_id VARCHAR(255) NOT NULL REFERENCES reseller_partners(id),
  partner_code VARCHAR(50) NOT NULL,

  demo_name VARCHAR(255) NOT NULL,
  scenario demo_scenario NOT NULL,

  -- Access & Expiration
  expires_at TIMESTAMP NOT NULL,
  last_accessed_at TIMESTAMP,
  reset_count INTEGER DEFAULT 0,
  last_reset_at TIMESTAMP,

  -- Analytics
  view_count INTEGER DEFAULT 0,
  total_time_spent_seconds INTEGER DEFAULT 0,
  features_accessed JSONB DEFAULT '[]',

  -- Sharing
  shared_with_emails JSONB DEFAULT '[]',

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_demo_environments_partner ON demo_environments(partner_id);
CREATE INDEX idx_demo_environments_expires ON demo_environments(expires_at);

-- Demo access shares (for prospect access)
CREATE TABLE demo_access_shares (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  demo_environment_id VARCHAR(255) NOT NULL REFERENCES demo_environments(id) ON DELETE CASCADE,
  partner_id VARCHAR(255) NOT NULL REFERENCES reseller_partners(id),

  -- Prospect Details
  prospect_name VARCHAR(255) NOT NULL,
  prospect_email VARCHAR(255) NOT NULL,
  prospect_company VARCHAR(255),

  -- Access
  access_token VARCHAR(255) NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  accessed_at TIMESTAMP,
  last_accessed_at TIMESTAMP,

  -- Usage Tracking
  page_views INTEGER DEFAULT 0,
  time_spent_seconds INTEGER DEFAULT 0,
  features_viewed JSONB DEFAULT '[]',

  custom_message TEXT,

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_demo_shares_demo ON demo_access_shares(demo_environment_id);
CREATE INDEX idx_demo_shares_token ON demo_access_shares(access_token);
CREATE INDEX idx_demo_shares_expires ON demo_access_shares(expires_at);

-- ============================================================================
-- EMAIL AUTOMATION TRACKING
-- ============================================================================

CREATE TABLE partner_email_log (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id VARCHAR(255) NOT NULL REFERENCES reseller_partners(id),

  email_type VARCHAR(100) NOT NULL,
  recipient_email VARCHAR(255) NOT NULL,
  subject VARCHAR(500) NOT NULL,
  sent_at TIMESTAMP DEFAULT NOW(),

  -- Engagement
  opened_at TIMESTAMP,
  clicked_at TIMESTAMP,

  -- Error handling
  failed_at TIMESTAMP,
  error_message TEXT,

  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_email_log_partner ON partner_email_log(partner_id);
CREATE INDEX idx_email_log_type ON partner_email_log(email_type);
CREATE INDEX idx_email_log_sent ON partner_email_log(sent_at);

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE partner_mdf_requests IS 'Marketing Development Fund requests from partners';
COMMENT ON TABLE partner_onboarding_status IS 'Tracks partner onboarding automation progress';
COMMENT ON TABLE partner_onboarding_tasks IS 'Individual onboarding checklist tasks for partners';
COMMENT ON TABLE demo_environments IS 'Demo environments (sandbox tenants) for partner sales demos';
COMMENT ON TABLE demo_access_shares IS 'Shared demo access for prospects';
COMMENT ON TABLE partner_email_log IS 'Tracks all automated partner emails';

-- ============================================================================
-- GRANTS (if needed)
-- ============================================================================

-- Grant appropriate permissions to application user
-- GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO app_user;
