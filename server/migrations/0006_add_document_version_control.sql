-- Migration: Add Document Version Control Tables
-- Date: 2026-01-07
-- Description: Adds tables for legal document versioning, acceptances, and change tracking

-- Create enums
CREATE TYPE document_version_status AS ENUM ('draft', 'published', 'archived', 'superseded');
CREATE TYPE document_change_type AS ENUM ('major', 'minor', 'patch');
CREATE TYPE document_acceptance_method AS ENUM ('click_through', 'electronic_signature', 'implicit', 'api');

-- Document Versions Table
CREATE TABLE IF NOT EXISTS document_versions (
  id SERIAL PRIMARY KEY,
  document_id VARCHAR(255) NOT NULL,
  document_name VARCHAR(255) NOT NULL,
  version VARCHAR(50) NOT NULL,
  effective_date TIMESTAMP NOT NULL,
  created_date TIMESTAMP DEFAULT NOW() NOT NULL,
  created_by VARCHAR(255) NOT NULL,
  status document_version_status DEFAULT 'draft' NOT NULL,
  change_type document_change_type NOT NULL,
  change_description TEXT NOT NULL,
  previous_version_id VARCHAR(255),
  requires_reacceptance BOOLEAN DEFAULT FALSE NOT NULL,
  notification_sent BOOLEAN DEFAULT FALSE NOT NULL,
  notification_date TIMESTAMP,
  content TEXT NOT NULL,
  checksum VARCHAR(64) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for document_versions
CREATE INDEX idx_document_versions_document_id ON document_versions(document_id);
CREATE INDEX idx_document_versions_version ON document_versions(version);
CREATE INDEX idx_document_versions_status ON document_versions(status);
CREATE INDEX idx_document_versions_effective_date ON document_versions(effective_date);
CREATE INDEX idx_document_versions_document_version ON document_versions(document_id, version);

-- Document Acceptances Table
CREATE TABLE IF NOT EXISTS document_acceptances (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  organization_id VARCHAR(255),
  document_version_id VARCHAR(255) NOT NULL,
  document_id VARCHAR(255) NOT NULL,
  document_name VARCHAR(255) NOT NULL,
  version VARCHAR(50) NOT NULL,
  acceptance_date TIMESTAMP DEFAULT NOW() NOT NULL,
  acceptance_method document_acceptance_method NOT NULL,
  ip_address VARCHAR(45) NOT NULL,
  user_agent TEXT NOT NULL,
  acceptance_context VARCHAR(255),
  signature_data TEXT,
  verified BOOLEAN DEFAULT TRUE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for document_acceptances
CREATE INDEX idx_document_acceptances_user_id ON document_acceptances(user_id);
CREATE INDEX idx_document_acceptances_organization_id ON document_acceptances(organization_id);
CREATE INDEX idx_document_acceptances_document_version_id ON document_acceptances(document_version_id);
CREATE INDEX idx_document_acceptances_document_id ON document_acceptances(document_id);
CREATE INDEX idx_document_acceptances_acceptance_date ON document_acceptances(acceptance_date);
CREATE INDEX idx_document_acceptances_user_document ON document_acceptances(user_id, document_id);

-- Document Change Logs Table
CREATE TABLE IF NOT EXISTS document_change_logs (
  id SERIAL PRIMARY KEY,
  document_id VARCHAR(255) NOT NULL,
  from_version VARCHAR(50) NOT NULL,
  to_version VARCHAR(50) NOT NULL,
  change_date TIMESTAMP DEFAULT NOW() NOT NULL,
  change_type document_change_type NOT NULL,
  changed_sections TEXT[],
  added_sections TEXT[],
  removed_sections TEXT[],
  modified_sections TEXT[],
  summary TEXT NOT NULL,
  detailed_changes TEXT,
  author VARCHAR(255) NOT NULL,
  reviewed_by VARCHAR(255),
  approved_by VARCHAR(255),
  approval_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for document_change_logs
CREATE INDEX idx_document_change_logs_document_id ON document_change_logs(document_id);
CREATE INDEX idx_document_change_logs_change_date ON document_change_logs(change_date);
CREATE INDEX idx_document_change_logs_version ON document_change_logs(from_version, to_version);

-- Insert initial audit disclaimer document version
INSERT INTO document_versions (
  document_id,
  document_name,
  version,
  effective_date,
  created_date,
  created_by,
  status,
  change_type,
  change_description,
  requires_reacceptance,
  content,
  checksum
) VALUES (
  'audit-disclaimer',
  'Audit Disclaimer',
  '1.0',
  NOW(),
  NOW(),
  'system',
  'published',
  'major',
  'Initial version of audit disclaimer',
  TRUE,
  'NO AUDIT GUARANTEE: The platform does not guarantee that you will pass any audit. Audit success depends on your actual implementation of controls, not just documentation.',
  'a8f5f167f44f4964e6c998dee827110c284e2dd6' -- placeholder checksum
);

-- Comments
COMMENT ON TABLE document_versions IS 'Tracks all versions of legal documents with SHA-256 checksums for integrity';
COMMENT ON TABLE document_acceptances IS 'Audit trail of user acceptances of legal documents with IP/user agent tracking';
COMMENT ON TABLE document_change_logs IS 'Detailed change history between document versions';

COMMENT ON COLUMN document_versions.checksum IS 'SHA-256 hash of content for integrity verification';
COMMENT ON COLUMN document_acceptances.acceptance_method IS 'Method used to accept: click_through, electronic_signature, implicit, or api';
COMMENT ON COLUMN document_acceptances.acceptance_context IS 'Context of acceptance: account_creation, annual_reacceptance, document_update, feature_access';
