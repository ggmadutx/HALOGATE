-- Migration 006 Rollback: Remove SAML Federation
-- Created: 2026-01-24
-- Purpose: Rollback SAML 2.0 authentication tables and types

-- ============================================================================
-- WARNING
-- ============================================================================
-- This rollback will DELETE all SAML configuration data
-- Ensure you have backups before running this migration

-- ============================================================================
-- Drop Indexes
-- ============================================================================
DROP INDEX IF EXISTS idx_saml_connections_org_enabled;
DROP INDEX IF EXISTS idx_saml_connections_enabled;
DROP INDEX IF EXISTS idx_saml_connections_org_id;

-- ============================================================================
-- Drop Table
-- ============================================================================
DROP TABLE IF EXISTS saml_connections;

-- ============================================================================
-- Drop Enum Type
-- ============================================================================
-- Note: Only drop if no other tables use this type
DROP TYPE IF EXISTS idp_type;

-- ============================================================================
-- Verification
-- ============================================================================
DO $$
DECLARE
  table_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO table_count
  FROM information_schema.tables
  WHERE table_schema = 'public'
    AND table_name = 'saml_connections';

  IF table_count = 0 THEN
    RAISE NOTICE '✅ Migration 006 rollback completed successfully: saml_connections table removed';
  ELSE
    RAISE EXCEPTION '❌ Migration 006 rollback failed: saml_connections table still exists';
  END IF;
END $$;
