-- Migration: Add Service Layer Tables
-- Date: 2026-01-18
-- Sprint: 2.2 - Service Layer (Migrated from stubs)
-- Description: Add 10 service layer tables for evidence, audits, vendors, calendar, programs, notifications, and policy workspace

-- ============================================================================
-- ENUMS
-- ============================================================================

-- Note: evidence_status, audit_severity, audit_finding_status, vendor_risk_level,
-- vendor_status, dpa_status, and notification_type already exist in schema
-- Only creating new enums for new tables

CREATE TYPE IF NOT EXISTS compliance_calendar_status AS ENUM ('upcoming', 'in_progress', 'completed', 'overdue', 'cancelled');
CREATE TYPE IF NOT EXISTS program_status AS ENUM ('draft', 'active', 'on_hold', 'completed', 'archived');
CREATE TYPE IF NOT EXISTS policy_workspace_status AS ENUM ('draft', 'in_review', 'approved', 'published', 'archived');

-- ============================================================================
-- TABLES
-- ============================================================================

-- Evidence Library - Document and evidence management
CREATE TABLE IF NOT EXISTS evidence_library (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  org_id INTEGER NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  owner_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  expiration_date TIMESTAMP,
  status evidence_status DEFAULT 'active',
  control_id INTEGER,
  framework_id TEXT,
  file_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_evidence_library_org_id ON evidence_library(org_id);
CREATE INDEX IF NOT EXISTS idx_evidence_library_owner_id ON evidence_library(owner_id);
CREATE INDEX IF NOT EXISTS idx_evidence_library_status ON evidence_library(status);
CREATE INDEX IF NOT EXISTS idx_evidence_library_expiration ON evidence_library(expiration_date);

COMMENT ON TABLE evidence_library IS 'Document and evidence management for compliance frameworks';
COMMENT ON COLUMN evidence_library.expiration_date IS 'Date when evidence expires and needs renewal';

-- Note: audit_findings, vendor_registry, data_processing_agreements, and notifications
-- already exist in schema. Skipping their creation.

-- Compliance Calendar - Compliance deadlines and milestones
CREATE TABLE IF NOT EXISTS compliance_calendar (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  due_date TIMESTAMP NOT NULL,
  org_id INTEGER NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  status compliance_calendar_status DEFAULT 'upcoming',
  assigned_to INTEGER REFERENCES users(id) ON DELETE SET NULL,
  completed_date TIMESTAMP,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_compliance_calendar_org_id ON compliance_calendar(org_id);
CREATE INDEX IF NOT EXISTS idx_compliance_calendar_due_date ON compliance_calendar(due_date);
CREATE INDEX IF NOT EXISTS idx_compliance_calendar_status ON compliance_calendar(status);
CREATE INDEX IF NOT EXISTS idx_compliance_calendar_assigned_to ON compliance_calendar(assigned_to);

COMMENT ON TABLE compliance_calendar IS 'Compliance deadlines and regulatory milestones tracking';

-- Comprehensive Programs - Privacy/compliance program management
CREATE TABLE IF NOT EXISTS comprehensive_programs (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  org_id INTEGER NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  status program_status DEFAULT 'draft',
  start_date TIMESTAMP,
  end_date TIMESTAMP,
  owner_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  objectives TEXT,
  progress INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_comprehensive_programs_org_id ON comprehensive_programs(org_id);
CREATE INDEX IF NOT EXISTS idx_comprehensive_programs_status ON comprehensive_programs(status);
CREATE INDEX IF NOT EXISTS idx_comprehensive_programs_owner_id ON comprehensive_programs(owner_id);

COMMENT ON TABLE comprehensive_programs IS 'Privacy and compliance program lifecycle management';

-- Vendor Management - Additional vendor tracking
CREATE TABLE IF NOT EXISTS vendor_management (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  org_id INTEGER NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  risk_score INTEGER DEFAULT 0,
  status vendor_status DEFAULT 'active',
  category TEXT,
  data_shared TEXT,
  contract_start_date TIMESTAMP,
  contract_end_date TIMESTAMP,
  annual_review_date TIMESTAMP,
  security_assessment_score INTEGER,
  privacy_assessment_score INTEGER,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vendor_management_org_id ON vendor_management(org_id);
CREATE INDEX IF NOT EXISTS idx_vendor_management_risk_score ON vendor_management(risk_score);
CREATE INDEX IF NOT EXISTS idx_vendor_management_status ON vendor_management(status);

COMMENT ON TABLE vendor_management IS 'Detailed vendor management with security and privacy assessments';

-- Note: notifications table already exists in schema. Skipping.

-- Policy Workspace - Collaborative policy drafting
CREATE TABLE IF NOT EXISTS policy_workspace (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT,
  status policy_workspace_status DEFAULT 'draft',
  org_id INTEGER NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  owner_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  version INTEGER DEFAULT 1,
  published_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_policy_workspace_org_id ON policy_workspace(org_id);
CREATE INDEX IF NOT EXISTS idx_policy_workspace_status ON policy_workspace(status);
CREATE INDEX IF NOT EXISTS idx_policy_workspace_owner_id ON policy_workspace(owner_id);

COMMENT ON TABLE policy_workspace IS 'Collaborative policy drafting and version management';

-- Vendors - Simplified vendor tracking
CREATE TABLE IF NOT EXISTS vendors (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT,
  risk_level vendor_risk_level DEFAULT 'medium',
  status vendor_status DEFAULT 'active',
  org_id INTEGER NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  contact_person TEXT,
  contact_email TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vendors_org_id ON vendors(org_id);
CREATE INDEX IF NOT EXISTS idx_vendors_risk_level ON vendors(risk_level);
CREATE INDEX IF NOT EXISTS idx_vendors_status ON vendors(status);

COMMENT ON TABLE vendors IS 'Simplified vendor tracking and contact management';

-- Migration complete
SELECT 'Service layer tables added successfully (6 new tables: evidenceLibrary, complianceCalendar, comprehensivePrograms, vendorManagement, policyWorkspace, vendors)' AS status;
