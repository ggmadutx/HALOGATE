-- Phase 4: High-Performance Database Indexing
-- These indexes are created CONCURRENTLY to avoid blocking active transactions in the multi-tenant database.

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_compliance_controls_tenant_lookup
ON compliance_controls (org_profile_id, framework, implementation_status);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_logs_tenant_resource 
ON audit_logs (org_profile_id, resource_type, created_at);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_roadmap_tasks_phase_lookup 
ON roadmap_tasks (org_profile_id, phase, is_completed);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_incidents_tenant_severity 
ON incidents (org_profile_id, severity, status);
