-- Migration 006: Add SAML Federation for Enterprise SSO
-- Created: 2026-01-24
-- Purpose: Add SAML 2.0 authentication support for Okta, Azure AD, Google Workspace

-- ============================================================================
-- IdP Type Enum
-- ============================================================================
-- Supported identity provider types
DO $$ BEGIN
  CREATE TYPE idp_type AS ENUM (
    'okta',
    'azure_ad',
    'google_workspace',
    'custom'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- ============================================================================
-- SAML Connections Table
-- ============================================================================
-- Stores SAML configuration for each organization's identity provider
CREATE TABLE IF NOT EXISTS saml_connections (
  -- Primary Key
  id VARCHAR(255) PRIMARY KEY,

  -- Organization Reference
  org_profile_id VARCHAR(255) NOT NULL,

  -- Connection Status
  enabled BOOLEAN NOT NULL DEFAULT true,

  -- Identity Provider Configuration
  idp_type idp_type NOT NULL,
  idp_entity_id TEXT NOT NULL,
  idp_sso_url TEXT NOT NULL,
  idp_certificate TEXT NOT NULL,
  idp_logout_url TEXT,

  -- Service Provider Configuration (Halogate)
  sp_entity_id TEXT NOT NULL,
  sp_acs_url TEXT NOT NULL,
  sp_metadata_url TEXT NOT NULL,

  -- Attribute Mapping (JSONB for flexibility)
  -- Example: {"email": "email", "firstName": "given_name", "lastName": "family_name"}
  attribute_mapping JSONB NOT NULL DEFAULT '{"email": "email"}'::jsonb,

  -- Just-In-Time Provisioning Settings
  jit_provisioning_enabled BOOLEAN NOT NULL DEFAULT true,
  default_role VARCHAR(50),
  allowed_domains JSONB,

  -- Timestamps
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- Indexes
-- ============================================================================
-- Optimize lookups by organization
CREATE INDEX IF NOT EXISTS idx_saml_connections_org_id
  ON saml_connections(org_profile_id);

-- Optimize filtering by enabled status
CREATE INDEX IF NOT EXISTS idx_saml_connections_enabled
  ON saml_connections(enabled);

-- Composite index for common query pattern
CREATE INDEX IF NOT EXISTS idx_saml_connections_org_enabled
  ON saml_connections(org_profile_id, enabled);

-- ============================================================================
-- Comments
-- ============================================================================
COMMENT ON TABLE saml_connections IS 'SAML 2.0 federation configuration for enterprise SSO';
COMMENT ON COLUMN saml_connections.id IS 'Unique connection identifier (nanoid)';
COMMENT ON COLUMN saml_connections.org_profile_id IS 'Organization this SSO configuration belongs to';
COMMENT ON COLUMN saml_connections.enabled IS 'Whether SSO is currently enabled';
COMMENT ON COLUMN saml_connections.idp_type IS 'Identity provider type (okta, azure_ad, google_workspace, custom)';
COMMENT ON COLUMN saml_connections.idp_entity_id IS 'Identity provider entity ID from metadata';
COMMENT ON COLUMN saml_connections.idp_sso_url IS 'Identity provider SSO endpoint URL';
COMMENT ON COLUMN saml_connections.idp_certificate IS 'X.509 certificate for signature verification';
COMMENT ON COLUMN saml_connections.idp_logout_url IS 'Optional identity provider logout URL';
COMMENT ON COLUMN saml_connections.sp_entity_id IS 'Service provider (Halogate) entity ID';
COMMENT ON COLUMN saml_connections.sp_acs_url IS 'Assertion Consumer Service URL for SAML callbacks';
COMMENT ON COLUMN saml_connections.sp_metadata_url IS 'Service provider metadata URL for IdP configuration';
COMMENT ON COLUMN saml_connections.attribute_mapping IS 'Maps IdP attributes to Halogate user fields';
COMMENT ON COLUMN saml_connections.jit_provisioning_enabled IS 'Auto-create users on first SSO login';
COMMENT ON COLUMN saml_connections.default_role IS 'Default role assigned to JIT-provisioned users';
COMMENT ON COLUMN saml_connections.allowed_domains IS 'Whitelist of email domains allowed to SSO';

-- ============================================================================
-- Sample Data (Development/Testing Only)
-- ============================================================================
-- Uncomment for development environments only
-- DO $$
-- BEGIN
--   IF current_database() LIKE '%dev%' OR current_database() LIKE '%test%' THEN
--     INSERT INTO saml_connections (
--       id,
--       org_profile_id,
--       enabled,
--       idp_type,
--       idp_entity_id,
--       idp_sso_url,
--       idp_certificate,
--       sp_entity_id,
--       sp_acs_url,
--       sp_metadata_url,
--       attribute_mapping,
--       jit_provisioning_enabled,
--       default_role,
--       allowed_domains
--     ) VALUES (
--       'test_saml_connection_1',
--       'test_org_profile_id',
--       false, -- Disabled by default for testing
--       'okta',
--       'http://www.okta.com/exk1234567890',
--       'https://dev-123456.okta.com/app/dev-123456_halogate_1/exk1234567890/sso/saml',
--       '-----BEGIN CERTIFICATE-----\nMIIDpDCCAoygAwIBAgIGAXYZ...(truncated for brevity)\n-----END CERTIFICATE-----',
--       'halogate:test_org_profile_id',
--       'https://app.halogate.io/api/auth/sso/callback',
--       'https://app.halogate.io/api/auth/sso/metadata/test_org_profile_id',
--       '{"email": "email", "firstName": "firstName", "lastName": "lastName"}'::jsonb,
--       true,
--       'user',
--       '["example.com", "test.com"]'::jsonb
--     ) ON CONFLICT (id) DO NOTHING;
--   END IF;
-- END $$;

-- ============================================================================
-- Verification
-- ============================================================================
-- Verify table was created successfully
DO $$
DECLARE
  table_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO table_count
  FROM information_schema.tables
  WHERE table_schema = 'public'
    AND table_name = 'saml_connections';

  IF table_count = 1 THEN
    RAISE NOTICE '✅ Migration 006 completed successfully: saml_connections table created';
  ELSE
    RAISE EXCEPTION '❌ Migration 006 failed: saml_connections table not found';
  END IF;
END $$;
