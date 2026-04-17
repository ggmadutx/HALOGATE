-- Performance Optimization Migration: Add Missing Indexes
-- Created: 2026-01-17
-- Purpose: Improve query performance for tenant isolation and common query patterns

-- ============================================
-- TENANT ISOLATION INDEXES (orgProfileId)
-- ============================================

-- Add orgProfileId indexes for tables that don't have them
CREATE INDEX IF NOT EXISTS idx_breach_incidents_org_profile ON breach_incidents(org_profile_id);
CREATE INDEX IF NOT EXISTS idx_incidents_org_profile ON incidents(org_profile_id);
CREATE INDEX IF NOT EXISTS idx_consent_records_org_profile ON consent_records(org_profile_id);
CREATE INDEX IF NOT EXISTS idx_risk_assessments_org_profile ON risk_assessments(org_profile_id);
CREATE INDEX IF NOT EXISTS idx_vendor_registry_org_profile ON vendor_registry(org_profile_id);
CREATE INDEX IF NOT EXISTS idx_data_inventory_org_profile ON data_inventory(org_profile_id);
CREATE INDEX IF NOT EXISTS idx_evidence_items_org_profile ON evidence_items(org_profile_id);
CREATE INDEX IF NOT EXISTS idx_compliance_controls_org_profile ON org_compliance_controls(org_profile_id);
CREATE INDEX IF NOT EXISTS idx_audit_findings_org_profile ON audit_findings(org_profile_id);
CREATE INDEX IF NOT EXISTS idx_compliance_programs_org_profile ON compliance_programs(org_profile_id);
CREATE INDEX IF NOT EXISTS idx_api_keys_org_profile ON api_keys(org_profile_id);
CREATE INDEX IF NOT EXISTS idx_webhooks_org_profile ON webhooks(org_profile_id);
CREATE INDEX IF NOT EXISTS idx_phishing_simulations_org_profile ON phishing_simulations(org_profile_id);
CREATE INDEX IF NOT EXISTS idx_ict_controls_org_profile ON ict_controls(org_profile_id);
CREATE INDEX IF NOT EXISTS idx_compliance_events_org_profile ON compliance_events(org_profile_id);

-- ============================================
-- COMPOSITE INDEXES (orgProfileId + commonly queried columns)
-- ============================================

-- Policies: org + status queries
CREATE INDEX IF NOT EXISTS idx_policies_org_status ON policies(org_profile_id, status) WHERE org_profile_id IS NOT NULL;

-- Incidents: org + status + severity queries
CREATE INDEX IF NOT EXISTS idx_incidents_org_status ON incidents(org_profile_id, status) WHERE org_profile_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_incidents_org_severity ON incidents(org_profile_id, severity) WHERE org_profile_id IS NOT NULL;

-- Breach Incidents: org + status queries
CREATE INDEX IF NOT EXISTS idx_breach_incidents_org_status ON breach_incidents(org_profile_id, status) WHERE org_profile_id IS NOT NULL;

-- Vendor Registry: org + risk_level queries
CREATE INDEX IF NOT EXISTS idx_vendor_registry_org_risk ON vendor_registry(org_profile_id, risk_level) WHERE org_profile_id IS NOT NULL;

-- Evidence Items: org + status queries
CREATE INDEX IF NOT EXISTS idx_evidence_items_org_status ON evidence_items(org_profile_id, status) WHERE org_profile_id IS NOT NULL;

-- Audit Findings: org + status queries
CREATE INDEX IF NOT EXISTS idx_audit_findings_org_status ON audit_findings(org_profile_id, status) WHERE org_profile_id IS NOT NULL;

-- Compliance Programs: org + framework queries
CREATE INDEX IF NOT EXISTS idx_compliance_programs_org_framework ON compliance_programs(org_profile_id, framework) WHERE org_profile_id IS NOT NULL;

-- API Keys: org + is_active queries
CREATE INDEX IF NOT EXISTS idx_api_keys_org_active ON api_keys(org_profile_id, is_active) WHERE org_profile_id IS NOT NULL;

-- Phishing Simulations: org + status queries
CREATE INDEX IF NOT EXISTS idx_phishing_simulations_org_status ON phishing_simulations(org_profile_id, status) WHERE org_profile_id IS NOT NULL;

-- ICT Controls: org + implementation_status queries
CREATE INDEX IF NOT EXISTS idx_ict_controls_org_status ON ict_controls(org_profile_id, implementation_status) WHERE org_profile_id IS NOT NULL;

-- Compliance Events: org + status queries
CREATE INDEX IF NOT EXISTS idx_compliance_events_org_status ON compliance_events(org_profile_id, status) WHERE org_profile_id IS NOT NULL;

-- ============================================
-- TIMESTAMP INDEXES (for sorting and range queries)
-- ============================================

-- Policies: created_at for sorting
CREATE INDEX IF NOT EXISTS idx_policies_created_desc ON policies(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_policies_org_created ON policies(org_profile_id, created_at DESC) WHERE org_profile_id IS NOT NULL;

-- Incidents: created_at for sorting
CREATE INDEX IF NOT EXISTS idx_incidents_created_desc ON incidents(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_incidents_org_created ON incidents(org_profile_id, created_at DESC) WHERE org_profile_id IS NOT NULL;

-- Breach Incidents: detected_at for sorting
CREATE INDEX IF NOT EXISTS idx_breach_incidents_detected_desc ON breach_incidents(detected_at DESC) WHERE detected_at IS NOT NULL;

-- Evidence Items: uploaded_at for sorting
CREATE INDEX IF NOT EXISTS idx_evidence_items_uploaded_desc ON evidence_items(uploaded_at DESC) WHERE uploaded_at IS NOT NULL;

-- Audit Findings: created_at for sorting
CREATE INDEX IF NOT EXISTS idx_audit_findings_created_desc ON audit_findings(created_at DESC);

-- Training Progress: updated_at for recent activity
CREATE INDEX IF NOT EXISTS idx_training_progress_updated_desc ON training_progress(updated_at DESC) WHERE updated_at IS NOT NULL;

-- ============================================
-- FOREIGN KEY INDEXES (for JOIN performance)
-- ============================================

-- Users
CREATE INDEX IF NOT EXISTS idx_users_org_profile ON users(org_profile_id) WHERE org_profile_id IS NOT NULL;

-- Training Assignments: user_id for JOIN queries
CREATE INDEX IF NOT EXISTS idx_training_assignments_user ON training_assignments(user_id) WHERE user_id IS NOT NULL;

-- Policy Revisions: policy_id for history queries
CREATE INDEX IF NOT EXISTS idx_policy_revisions_policy ON policy_revisions(policy_id) WHERE policy_id IS NOT NULL;

-- Policy Version History: policy_id for version queries
CREATE INDEX IF NOT EXISTS idx_policy_version_history_policy ON policy_version_history(policy_id) WHERE policy_id IS NOT NULL;

-- Evidence Control Links: evidence_id and control_id for JOINs
CREATE INDEX IF NOT EXISTS idx_evidence_control_links_evidence ON evidence_control_links(evidence_id) WHERE evidence_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_evidence_control_links_control ON evidence_control_links(control_id) WHERE control_id IS NOT NULL;

-- Compliance Reminders: event_id for reminder queries
CREATE INDEX IF NOT EXISTS idx_compliance_reminders_event ON compliance_reminders(event_id) WHERE event_id IS NOT NULL;

-- DPA Tracking: vendor_id for vendor queries
CREATE INDEX IF NOT EXISTS idx_dpa_tracking_vendor ON dpa_tracking(vendor_id) WHERE vendor_id IS NOT NULL;

-- ============================================
-- STATUS FIELD INDEXES (for filtering)
-- ============================================

-- Policies: status for active policy queries
CREATE INDEX IF NOT EXISTS idx_policies_status_active ON policies(status) WHERE status = 'active';

-- Incidents: status for open incidents
CREATE INDEX IF NOT EXISTS idx_incidents_status_open ON incidents(status) WHERE status IN ('open', 'in_progress');

-- DSAR Requests: status for active requests (already indexed, verifying)
-- CREATE INDEX IF NOT EXISTS idx_dsar_requests_status_active ON dsar_requests(status) WHERE status IN ('pending', 'in_progress');

-- Training Progress: status for incomplete training
CREATE INDEX IF NOT EXISTS idx_training_progress_status_incomplete ON training_progress(status) WHERE status IN ('not_started', 'in_progress');

-- ============================================
-- SEARCH/LOOKUP INDEXES (for common searches)
-- ============================================

-- Vendor Registry: name for search
CREATE INDEX IF NOT EXISTS idx_vendor_registry_name ON vendor_registry(name);

-- Policies: title for search
CREATE INDEX IF NOT EXISTS idx_policies_title ON policies(title);

-- Data Inventory: data_element_name for search
CREATE INDEX IF NOT EXISTS idx_data_inventory_element_name ON data_inventory(data_element_name) WHERE data_element_name IS NOT NULL;

-- Evidence Items: title for search
CREATE INDEX IF NOT EXISTS idx_evidence_items_title ON evidence_items(title) WHERE title IS NOT NULL;

-- Users: email for lookup (if not already indexed)
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- ============================================
-- BLOCKCHAIN INDEXES (for Web3 features)
-- ============================================

-- Wallet Profiles: org_profile_id + wallet_address
CREATE INDEX IF NOT EXISTS idx_wallet_profiles_org_wallet ON wallet_profiles(org_profile_id, wallet_address) WHERE org_profile_id IS NOT NULL;

-- Travel Rule Transmissions: org + status
CREATE INDEX IF NOT EXISTS idx_travel_rule_transmissions_org_status ON travel_rule_transmissions(org_profile_id, status) WHERE org_profile_id IS NOT NULL;

-- Chain Evidence: org_profile_id
CREATE INDEX IF NOT EXISTS idx_chain_evidence_org_profile ON chain_evidence(org_profile_id) WHERE org_profile_id IS NOT NULL;

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON INDEX idx_breach_incidents_org_profile IS 'Performance: Tenant isolation for breach incidents';
COMMENT ON INDEX idx_incidents_org_profile IS 'Performance: Tenant isolation for incidents';
COMMENT ON INDEX idx_evidence_items_org_profile IS 'Performance: Tenant isolation for evidence library';
COMMENT ON INDEX idx_policies_org_status IS 'Performance: Common query pattern - policies by org and status';
COMMENT ON INDEX idx_incidents_org_status IS 'Performance: Common query pattern - incidents by org and status';
COMMENT ON INDEX idx_vendor_registry_org_risk IS 'Performance: Common query pattern - vendors by org and risk level';
COMMENT ON INDEX idx_policies_org_created IS 'Performance: Policies by org sorted by creation date (DESC)';
COMMENT ON INDEX idx_users_email IS 'Performance: User lookup by email';

-- ============================================
-- MAINTENANCE NOTES
-- ============================================

-- Run ANALYZE after creating indexes to update statistics
-- ANALYZE policies;
-- ANALYZE incidents;
-- ANALYZE breach_incidents;
-- ANALYZE vendor_registry;
-- ANALYZE evidence_items;
-- ANALYZE audit_findings;
-- ANALYZE training_progress;
-- ANALYZE users;

-- Monitor index usage with:
-- SELECT schemaname, tablename, indexname, idx_scan, idx_tup_read, idx_tup_fetch
-- FROM pg_stat_user_indexes
-- WHERE schemaname = 'public'
-- ORDER BY idx_scan ASC;

-- Check index sizes:
-- SELECT schemaname, tablename, indexname, pg_size_pretty(pg_relation_size(indexrelid)) AS index_size
-- FROM pg_stat_user_indexes
-- WHERE schemaname = 'public'
-- ORDER BY pg_relation_size(indexrelid) DESC;
