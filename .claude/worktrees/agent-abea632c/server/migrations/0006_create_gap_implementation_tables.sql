-- Gap Implementation Tables Migration
-- Creating tables for SOX 404, Change Management, Vulnerability Management,
-- TPRM, BCDR, and other audit readiness features

-- ===== ENUMS =====

-- SOX 404 Enums
CREATE TYPE sox_control_category AS ENUM ('entity_level', 'itgc', 'application', 'business_process');
CREATE TYPE sox_test_status AS ENUM ('not_started', 'in_progress', 'passed', 'failed', 'remediation_required');
CREATE TYPE sod_conflict_severity AS ENUM ('critical', 'high', 'medium', 'low');
CREATE TYPE sod_conflict_status AS ENUM ('open', 'acknowledged', 'remediated', 'accepted_risk');

-- Change Management Enums
CREATE TYPE change_type AS ENUM ('emergency', 'standard', 'normal', 'pre_authorized');
CREATE TYPE change_status AS ENUM ('draft', 'submitted', 'cab_review', 'approved', 'rejected', 'scheduled', 'implementing', 'completed', 'failed', 'rolled_back');
CREATE TYPE change_risk_level AS ENUM ('critical', 'high', 'medium', 'low');

-- Vulnerability Management Enums
CREATE TYPE vuln_severity AS ENUM ('critical', 'high', 'medium', 'low', 'informational');
CREATE TYPE vuln_status AS ENUM ('open', 'in_progress', 'remediated', 'accepted_risk', 'false_positive');

-- Vendor/TPRM Enums
CREATE TYPE vendor_tier AS ENUM ('tier_1_critical', 'tier_2_high', 'tier_3_medium', 'tier_4_low');
CREATE TYPE vendor_assessment_status AS ENUM ('not_started', 'in_progress', 'completed', 'overdue');

-- BCDR Enums
CREATE TYPE bcdr_test_type AS ENUM ('tabletop', 'walkthrough', 'simulation', 'full_interruption');
CREATE TYPE bcdr_test_result AS ENUM ('passed', 'passed_with_findings', 'failed');

-- ===== TABLES =====

-- SOX 404 Controls
CREATE TABLE sox_controls (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  org_profile_id VARCHAR REFERENCES org_profiles(id),
  control_id VARCHAR NOT NULL,
  control_name VARCHAR NOT NULL,
  control_description TEXT NOT NULL,
  category sox_control_category NOT NULL,
  coso_component VARCHAR,
  coso_objective VARCHAR,
  control_type VARCHAR,
  control_frequency VARCHAR,
  is_key_control BOOLEAN DEFAULT false,
  is_it_dependent_control BOOLEAN DEFAULT false,
  test_procedure TEXT,
  sample_size INTEGER,
  last_test_date TIMESTAMP,
  next_test_date TIMESTAMP,
  test_status sox_test_status DEFAULT 'not_started',
  test_results TEXT,
  control_owner VARCHAR REFERENCES users(id),
  control_tester VARCHAR REFERENCES users(id),
  implementation_status VARCHAR DEFAULT 'not_started',
  effectiveness VARCHAR,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX sox_org_idx ON sox_controls(org_profile_id);
CREATE INDEX sox_category_idx ON sox_controls(category);
CREATE INDEX sox_status_idx ON sox_controls(test_status);

-- Segregation of Duties Conflicts
CREATE TABLE sod_conflicts (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  org_profile_id VARCHAR REFERENCES org_profiles(id),
  function_1 VARCHAR NOT NULL,
  function_2 VARCHAR NOT NULL,
  conflict_description TEXT NOT NULL,
  severity sod_conflict_severity NOT NULL,
  user_id VARCHAR REFERENCES users(id),
  user_name VARCHAR,
  mitigating_controls TEXT,
  status sod_conflict_status DEFAULT 'open',
  detected_at TIMESTAMP DEFAULT NOW(),
  acknowledged_at TIMESTAMP,
  remediation_plan TEXT,
  remediated_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX sod_org_idx ON sod_conflicts(org_profile_id);
CREATE INDEX sod_severity_idx ON sod_conflicts(severity);
CREATE INDEX sod_status_idx ON sod_conflicts(status);

-- Change Requests
CREATE TABLE change_requests (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  org_profile_id VARCHAR REFERENCES org_profiles(id),
  change_number VARCHAR NOT NULL UNIQUE,
  change_type change_type NOT NULL,
  title VARCHAR NOT NULL,
  description TEXT NOT NULL,
  justification TEXT NOT NULL,
  risk_assessment TEXT NOT NULL,
  risk_level change_risk_level NOT NULL,
  impact_assessment TEXT,
  backout_plan TEXT NOT NULL,
  requested_by VARCHAR REFERENCES users(id) NOT NULL,
  requested_at TIMESTAMP DEFAULT NOW(),
  approved_by VARCHAR REFERENCES users(id),
  approved_at TIMESTAMP,
  scheduled_start TIMESTAMP,
  scheduled_end TIMESTAMP,
  actual_start TIMESTAMP,
  actual_end TIMESTAMP,
  status change_status DEFAULT 'draft',
  affected_systems TEXT,
  testing_required BOOLEAN DEFAULT true,
  testing_completed BOOLEAN DEFAULT false,
  cab_meeting_id VARCHAR,
  evidence_links JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX change_org_idx ON change_requests(org_profile_id);
CREATE INDEX change_status_idx ON change_requests(status);
CREATE INDEX change_date_idx ON change_requests(requested_at);

-- CAB Meetings
CREATE TABLE cab_meetings (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  org_profile_id VARCHAR REFERENCES org_profiles(id),
  meeting_date TIMESTAMP NOT NULL,
  attendees JSONB,
  changes_reviewed INTEGER DEFAULT 0,
  changes_approved INTEGER DEFAULT 0,
  changes_rejected INTEGER DEFAULT 0,
  minutes_url VARCHAR,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX cab_org_idx ON cab_meetings(org_profile_id);
CREATE INDEX cab_date_idx ON cab_meetings(meeting_date);

-- Penetration Testing Campaigns
CREATE TABLE pentest_campaigns (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  org_profile_id VARCHAR REFERENCES org_profiles(id),
  campaign_name VARCHAR NOT NULL,
  pentest_firm VARCHAR NOT NULL,
  start_date TIMESTAMP NOT NULL,
  end_date TIMESTAMP,
  scope TEXT NOT NULL,
  methodology VARCHAR,
  critical_findings INTEGER DEFAULT 0,
  high_findings INTEGER DEFAULT 0,
  medium_findings INTEGER DEFAULT 0,
  low_findings INTEGER DEFAULT 0,
  info_findings INTEGER DEFAULT 0,
  report_url VARCHAR,
  attestation_letter_url VARCHAR,
  next_test_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX pentest_org_idx ON pentest_campaigns(org_profile_id);
CREATE INDEX pentest_date_idx ON pentest_campaigns(start_date);

-- Vulnerabilities
CREATE TABLE vulnerabilities (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  org_profile_id VARCHAR REFERENCES org_profiles(id),
  title VARCHAR NOT NULL,
  description TEXT NOT NULL,
  severity vuln_severity NOT NULL,
  cvss_score NUMERIC,
  cve VARCHAR,
  affected_system VARCHAR NOT NULL,
  source VARCHAR NOT NULL,
  discovered_date TIMESTAMP DEFAULT NOW(),
  due_date TIMESTAMP,
  remediated_date TIMESTAMP,
  status vuln_status DEFAULT 'open',
  assigned_to VARCHAR REFERENCES users(id),
  remediation_notes TEXT,
  false_positive_justification TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX vuln_org_idx ON vulnerabilities(org_profile_id);
CREATE INDEX vuln_severity_idx ON vulnerabilities(severity);
CREATE INDEX vuln_status_idx ON vulnerabilities(status);
CREATE INDEX vuln_due_date_idx ON vulnerabilities(due_date);

-- Vendors (TPRM)
CREATE TABLE vendors (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  org_profile_id VARCHAR REFERENCES org_profiles(id),
  vendor_name VARCHAR NOT NULL,
  vendor_type VARCHAR,
  tier vendor_tier NOT NULL,
  services_provided TEXT NOT NULL,
  data_access_level VARCHAR,
  contract_start_date TIMESTAMP,
  contract_end_date TIMESTAMP,
  soc2_report_url VARCHAR,
  soc2_expiry_date TIMESTAMP,
  iso27001_certified BOOLEAN DEFAULT false,
  iso27001_expiry_date TIMESTAMP,
  security_score INTEGER,
  security_score_source VARCHAR,
  last_assessment_date TIMESTAMP,
  next_assessment_date TIMESTAMP,
  assessment_frequency INTEGER DEFAULT 365,
  risk_rating VARCHAR,
  contract_value NUMERIC,
  business_owner VARCHAR REFERENCES users(id),
  security_contact_name VARCHAR,
  security_contact_email VARCHAR,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX vendor_org_idx ON vendors(org_profile_id);
CREATE INDEX vendor_tier_idx ON vendors(tier);
CREATE INDEX vendor_next_assessment_idx ON vendors(next_assessment_date);

-- Backup Verifications
CREATE TABLE backup_verifications (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  org_profile_id VARCHAR REFERENCES org_profiles(id),
  backup_system VARCHAR NOT NULL,
  verification_date TIMESTAMP DEFAULT NOW(),
  backup_date TIMESTAMP NOT NULL,
  restore_test_performed BOOLEAN NOT NULL,
  restore_test_result VARCHAR,
  data_integrity_verified BOOLEAN,
  rto_met BOOLEAN,
  rpo_met BOOLEAN,
  notes TEXT,
  verified_by VARCHAR REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX backup_org_idx ON backup_verifications(org_profile_id);
CREATE INDEX backup_date_idx ON backup_verifications(verification_date);

-- Phishing Simulations
CREATE TABLE phishing_simulations (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  org_profile_id VARCHAR REFERENCES org_profiles(id),
  simulation_date TIMESTAMP NOT NULL,
  emails_sent INTEGER NOT NULL,
  emails_opened INTEGER DEFAULT 0,
  links_clicked INTEGER DEFAULT 0,
  credentials_entered INTEGER DEFAULT 0,
  reported_by_users INTEGER DEFAULT 0,
  click_rate NUMERIC,
  report_rate NUMERIC,
  campaign_name VARCHAR,
  template_used VARCHAR,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX phishing_org_idx ON phishing_simulations(org_profile_id);
CREATE INDEX phishing_date_idx ON phishing_simulations(simulation_date);

-- AI System Audits
CREATE TABLE ai_system_audits (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  ai_system_id VARCHAR REFERENCES ai_systems(id),
  org_profile_id VARCHAR REFERENCES org_profiles(id),
  audit_date TIMESTAMP DEFAULT NOW(),
  auditor_name VARCHAR,
  bias_testing_performed BOOLEAN DEFAULT false,
  bias_score NUMERIC,
  accuracy_score NUMERIC,
  drift_detected BOOLEAN DEFAULT false,
  ethical_review_performed BOOLEAN DEFAULT false,
  findings TEXT,
  recommendations TEXT,
  next_audit_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX ai_audit_system_idx ON ai_system_audits(ai_system_id);
CREATE INDEX ai_audit_date_idx ON ai_system_audits(audit_date);

-- Physical Access Logs
CREATE TABLE physical_access_logs (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  org_profile_id VARCHAR REFERENCES org_profiles(id),
  facility_name VARCHAR NOT NULL,
  access_date TIMESTAMP NOT NULL,
  person_name VARCHAR NOT NULL,
  badge_number VARCHAR,
  purpose VARCHAR NOT NULL,
  escort_required BOOLEAN DEFAULT false,
  escort_name VARCHAR,
  entry_time TIMESTAMP NOT NULL,
  exit_time TIMESTAMP,
  areas_accessed TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX physical_access_org_idx ON physical_access_logs(org_profile_id);
CREATE INDEX physical_access_date_idx ON physical_access_logs(access_date);

-- Evidence Collection Jobs
CREATE TABLE evidence_collection_jobs (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  org_profile_id VARCHAR REFERENCES org_profiles(id),
  job_name VARCHAR NOT NULL,
  source_type VARCHAR NOT NULL,
  source_config JSONB,
  schedule_cron VARCHAR,
  last_run_at TIMESTAMP,
  last_run_status VARCHAR,
  next_run_at TIMESTAMP,
  evidence_count INTEGER DEFAULT 0,
  enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX evidence_jobs_org_idx ON evidence_collection_jobs(org_profile_id);
CREATE INDEX evidence_jobs_next_run_idx ON evidence_collection_jobs(next_run_at);

-- Framework Assessments (already exists, but adding index if missing)
-- This table should already exist from earlier schema
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'framework_assessment_type') THEN
    CREATE TYPE framework_assessment_type AS ENUM ('self_assessment', 'gap_analysis', 'external_audit', 'certification');
  END IF;
END$$;

-- Grant permissions
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres;
