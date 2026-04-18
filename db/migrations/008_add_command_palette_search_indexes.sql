-- Command Palette Search Indexes
-- Created: 2026-04-18
-- Purpose: Speed up staff/partner ⌘K record search across many tenants by
--          backing the SQL ILIKE queries with trigram (pg_trgm) GIN indexes.
-- Related: Task #20 (Speed up ⌘K record search across large fleets)
--
-- Tables already covered by 004_add_text_search_indexes.sql:
--   policies (title, description, content), vendor_registry (name, description)
--
-- This migration fills in the remaining record types that ⌘K searches:
--   dsar_requests, incidents, privacy_controls

CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ============================================
-- DSAR REQUESTS
-- ============================================

CREATE INDEX IF NOT EXISTS idx_dsar_requests_ticket_number_trgm
  ON dsar_requests USING gin (ticket_number gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_dsar_requests_requester_name_trgm
  ON dsar_requests USING gin (requester_name gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_dsar_requests_requester_email_trgm
  ON dsar_requests USING gin (requester_email gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_dsar_requests_description_trgm
  ON dsar_requests USING gin (description gin_trgm_ops)
  WHERE description IS NOT NULL;

-- ============================================
-- INCIDENTS
-- ============================================

CREATE INDEX IF NOT EXISTS idx_incidents_title_trgm
  ON incidents USING gin (title gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_incidents_description_trgm
  ON incidents USING gin (description gin_trgm_ops)
  WHERE description IS NOT NULL;

-- ============================================
-- PRIVACY CONTROLS
-- ============================================

CREATE INDEX IF NOT EXISTS idx_privacy_controls_title_trgm
  ON privacy_controls USING gin (title gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_privacy_controls_control_id_trgm
  ON privacy_controls USING gin (control_id gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_privacy_controls_description_trgm
  ON privacy_controls USING gin (description gin_trgm_ops);

-- ============================================
-- VENDOR REGISTRY (vendor_type was missing from 004)
-- ============================================

CREATE INDEX IF NOT EXISTS idx_vendor_registry_vendor_type_trgm
  ON vendor_registry USING gin (vendor_type gin_trgm_ops);

-- ============================================
-- POLICY TYPE (was missing from 004; ⌘K searches by type too)
-- ============================================

CREATE INDEX IF NOT EXISTS idx_policies_type_trgm
  ON policies USING gin (type gin_trgm_ops);

-- ============================================
-- ANALYZE for planner statistics
-- ============================================

ANALYZE dsar_requests;
ANALYZE incidents;
ANALYZE privacy_controls;
ANALYZE vendor_registry;
ANALYZE policies;
