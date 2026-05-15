/**
 * HALOGATE V1 — Cross-Border Mesh Composite Index Migration (CORRECTED)
 * 
 * Target: Africa-EU-US Regulatory Mesh performance optimization
 * Focus: MiCA/DORA/CASP/VASP compliance query patterns
 * 
 * Design rationale:
 *   - All mesh queries are scoped by orgProfileId (multi-tenant RLS)
 *   - The most expensive queries join orgProfileId + jurisdiction/framework + status
 *   - Partial indexes on WHERE org_profile_id IS NOT NULL avoid indexing NULL platform rows
 *   - CONCURRENTLY creation ensures zero-downtime deployment
 */

-- ============================================================================
-- 1. ORG PROFILES — Jurisdiction mesh routing
-- ============================================================================

-- GIN index for the jurisdictions array (EU, US, MU, KE, ZA)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_org_profiles_jurisdictions_gin
  ON org_profiles USING GIN (jurisdictions);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_org_profiles_stage_industry
  ON org_profiles (current_stage, industry)
  WHERE current_stage IS NOT NULL;

-- ============================================================================
-- 2. DSAR REQUESTS — SLA-critical cross-border data subject rights
-- ============================================================================

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_dsar_requests_org_status_deadline
  ON dsar_requests (org_profile_id, status, deadline_date)
  WHERE org_profile_id IS NOT NULL;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_dsar_requests_type_status
  ON dsar_requests (type, status, created_at DESC)
  WHERE org_profile_id IS NOT NULL;

-- ============================================================================
-- 3. POLICIES — Cross-border policy management (MiCA/DORA frameworks)
-- ============================================================================

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_policies_org_status_review
  ON policies (org_profile_id, status, next_review_date)
  WHERE org_profile_id IS NOT NULL;

-- ============================================================================
-- 4. MiCA OBLIGATIONS — CASP/VASP regulatory mesh core
-- ============================================================================

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_mica_obligations_org_reg_status
  ON mica_obligations (org_profile_id, regulation, status, due_date)
  WHERE org_profile_id IS NOT NULL;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_mica_obligations_overdue
  ON mica_obligations (org_profile_id, due_date)
  WHERE status NOT IN ('completed', 'waived') AND org_profile_id IS NOT NULL;

-- ============================================================================
-- 5. COMPLIANCE CONTROLS — Framework coverage gap analysis
-- ============================================================================

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_compliance_controls_org_framework_status
  ON compliance_controls (org_profile_id, framework, implementation_status)
  WHERE org_profile_id IS NOT NULL;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_compliance_controls_domain_status
  ON compliance_controls (domain, implementation_status)
  WHERE org_profile_id IS NOT NULL;

-- ============================================================================
-- 6. AUDIT LOGS — Sovereignty-aware immutable audit trail
-- ============================================================================

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_logs_org_region_created
  ON audit_logs (org_profile_id, sovereign_region, created_at DESC)
  WHERE org_profile_id IS NOT NULL;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_logs_resource_action
  ON audit_logs (resource_type, action, created_at DESC);

-- ============================================================================
-- 7. INCIDENTS — Cross-border breach notification mesh
-- ============================================================================

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_incidents_org_severity_status
  ON incidents (org_profile_id, severity, status, created_at DESC)
  WHERE org_profile_id IS NOT NULL;

-- ============================================================================
-- 8. CARF REPORTS — Cross-border tax reporting (OECD/US IRS)
-- ============================================================================

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_carf_reports_org_jurisdiction_status
  ON carf_reports (org_profile_id, jurisdiction, status, reporting_period)
  WHERE org_profile_id IS NOT NULL;

-- ============================================================================
-- 9. PRIVACY RISK REGISTER — GDPR adequacy & cross-border transfer tracking
-- ============================================================================

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_privacy_risk_register_org_severity
  ON privacy_risk_register (org_profile_id, risk_severity, residual_risk_level)
  WHERE org_profile_id IS NOT NULL;

-- ============================================================================
-- 10. REGULATORY ALERTS — Real-time mesh alert routing
-- ============================================================================

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_regulatory_alerts_org_read_impact
  ON regulatory_alerts (org_profile_id, is_read, impact_level, created_at DESC)
  WHERE org_profile_id IS NOT NULL;

-- ============================================================================
-- 11. DATA FLOW CONNECTIONS — GDPR Article 30 ROPA cross-border flows
-- ============================================================================

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_data_flow_connections_org_active
  ON data_flow_connections (org_profile_id, is_active, flow_type)
  WHERE org_profile_id IS NOT NULL;

-- ============================================================================
-- 12. WORKFLOW INSTANCES — Agentic AI compliance automation
-- ============================================================================

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_workflow_instances_org_status
  ON workflow_instances (org_profile_id, status, created_at DESC)
  WHERE org_profile_id IS NOT NULL;
