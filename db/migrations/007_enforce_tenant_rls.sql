-- Migration: 007_enforce_tenant_rls
-- Description: Automatically enables Row Layer Security on all multi-tenant tables.
-- Generated at: 2026-04-03T16:13:37.406Z

ALTER TABLE "access_review_campaigns" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "access_review_campaigns";
CREATE POLICY tenant_isolation_policy ON "access_review_campaigns"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "activity_feed_events" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "activity_feed_events";
CREATE POLICY tenant_isolation_policy ON "activity_feed_events"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "agent_alerts" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "agent_alerts";
CREATE POLICY tenant_isolation_policy ON "agent_alerts"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "agent_workload" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "agent_workload";
CREATE POLICY tenant_isolation_policy ON "agent_workload"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "aggregated_wallet_scores" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "aggregated_wallet_scores";
CREATE POLICY tenant_isolation_policy ON "aggregated_wallet_scores"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "ai_agent_audit_events" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "ai_agent_audit_events";
CREATE POLICY tenant_isolation_policy ON "ai_agent_audit_events"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "ai_agent_control_mappings" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "ai_agent_control_mappings";
CREATE POLICY tenant_isolation_policy ON "ai_agent_control_mappings"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "ai_agents" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "ai_agents";
CREATE POLICY tenant_isolation_policy ON "ai_agents"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "ai_content_feedback" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "ai_content_feedback";
CREATE POLICY tenant_isolation_policy ON "ai_content_feedback"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "ai_conversations" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "ai_conversations";
CREATE POLICY tenant_isolation_policy ON "ai_conversations"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "ai_generation_history" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "ai_generation_history";
CREATE POLICY tenant_isolation_policy ON "ai_generation_history"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "ai_governance_policies" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "ai_governance_policies";
CREATE POLICY tenant_isolation_policy ON "ai_governance_policies"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "ai_output_validations" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "ai_output_validations";
CREATE POLICY tenant_isolation_policy ON "ai_output_validations"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "ai_systems" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "ai_systems";
CREATE POLICY tenant_isolation_policy ON "ai_systems"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "analytics_providers" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "analytics_providers";
CREATE POLICY tenant_isolation_policy ON "analytics_providers"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "api_keys" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "api_keys";
CREATE POLICY tenant_isolation_policy ON "api_keys"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "asset_register" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "asset_register";
CREATE POLICY tenant_isolation_policy ON "asset_register"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "audit_reports" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "audit_reports";
CREATE POLICY tenant_isolation_policy ON "audit_reports"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "audit_export_requests" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "audit_export_requests";
CREATE POLICY tenant_isolation_policy ON "audit_export_requests"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "audit_findings" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "audit_findings";
CREATE POLICY tenant_isolation_policy ON "audit_findings"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "audit_logs" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "audit_logs";
CREATE POLICY tenant_isolation_policy ON "audit_logs"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "audit_readiness_checks" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "audit_readiness_checks";
CREATE POLICY tenant_isolation_policy ON "audit_readiness_checks"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "audit_report_control_assessments" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "audit_report_control_assessments";
CREATE POLICY tenant_isolation_policy ON "audit_report_control_assessments"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "audit_report_findings" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "audit_report_findings";
CREATE POLICY tenant_isolation_policy ON "audit_report_findings"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "audit_report_sections" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "audit_report_sections";
CREATE POLICY tenant_isolation_policy ON "audit_report_sections"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "auditor_evidence_requests" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "auditor_evidence_requests";
CREATE POLICY tenant_isolation_policy ON "auditor_evidence_requests"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "auditor_evidence_responses" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "auditor_evidence_responses";
CREATE POLICY tenant_isolation_policy ON "auditor_evidence_responses"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "auditor_export_jobs" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "auditor_export_jobs";
CREATE POLICY tenant_isolation_policy ON "auditor_export_jobs"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "automated_evidence" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "automated_evidence";
CREATE POLICY tenant_isolation_policy ON "automated_evidence"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "automation_audit_logs" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "automation_audit_logs";
CREATE POLICY tenant_isolation_policy ON "automation_audit_logs"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "automation_logs" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "automation_logs";
CREATE POLICY tenant_isolation_policy ON "automation_logs"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "autonomous_agent_runs" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "autonomous_agent_runs";
CREATE POLICY tenant_isolation_policy ON "autonomous_agent_runs"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "autonomous_agents" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "autonomous_agents";
CREATE POLICY tenant_isolation_policy ON "autonomous_agents"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "background_checks" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "background_checks";
CREATE POLICY tenant_isolation_policy ON "background_checks"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "backup_verifications" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "backup_verifications";
CREATE POLICY tenant_isolation_policy ON "backup_verifications"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "bcdr_plans" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "bcdr_plans";
CREATE POLICY tenant_isolation_policy ON "bcdr_plans"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "bcdr_tests" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "bcdr_tests";
CREATE POLICY tenant_isolation_policy ON "bcdr_tests"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "benchmark_scores" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "benchmark_scores";
CREATE POLICY tenant_isolation_policy ON "benchmark_scores"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "billing_accounts" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "billing_accounts";
CREATE POLICY tenant_isolation_policy ON "billing_accounts"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "billing_cycles" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "billing_cycles";
CREATE POLICY tenant_isolation_policy ON "billing_cycles"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "blockchain_attestations" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "blockchain_attestations";
CREATE POLICY tenant_isolation_policy ON "blockchain_attestations"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "blockchain_compliance_content" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "blockchain_compliance_content";
CREATE POLICY tenant_isolation_policy ON "blockchain_compliance_content"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "organization_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "blockchain_customer_connections" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "blockchain_customer_connections";
CREATE POLICY tenant_isolation_policy ON "blockchain_customer_connections"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "blockchain_integrations" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "blockchain_integrations";
CREATE POLICY tenant_isolation_policy ON "blockchain_integrations"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "blockchain_risk_events" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "blockchain_risk_events";
CREATE POLICY tenant_isolation_policy ON "blockchain_risk_events"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "breach_incidents" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "breach_incidents";
CREATE POLICY tenant_isolation_policy ON "breach_incidents"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "breach_notifications" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "breach_notifications";
CREATE POLICY tenant_isolation_policy ON "breach_notifications"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "business_continuity_targets" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "business_continuity_targets";
CREATE POLICY tenant_isolation_policy ON "business_continuity_targets"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "byok_client_keys" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "byok_client_keys";
CREATE POLICY tenant_isolation_policy ON "byok_client_keys"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "organization_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "cab_meetings" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "cab_meetings";
CREATE POLICY tenant_isolation_policy ON "cab_meetings"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "capa_register" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "capa_register";
CREATE POLICY tenant_isolation_policy ON "capa_register"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "carf_reports" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "carf_reports";
CREATE POLICY tenant_isolation_policy ON "carf_reports"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "organization_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "cascade_workflow_executions" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "cascade_workflow_executions";
CREATE POLICY tenant_isolation_policy ON "cascade_workflow_executions"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "casp_fit_proper" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "casp_fit_proper";
CREATE POLICY tenant_isolation_policy ON "casp_fit_proper"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "casp_licenses" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "casp_licenses";
CREATE POLICY tenant_isolation_policy ON "casp_licenses"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "ce_credits" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "ce_credits";
CREATE POLICY tenant_isolation_policy ON "ce_credits"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "certifications" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "certifications";
CREATE POLICY tenant_isolation_policy ON "certifications"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "chain_connectors" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "chain_connectors";
CREATE POLICY tenant_isolation_policy ON "chain_connectors"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "chain_evidence" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "chain_evidence";
CREATE POLICY tenant_isolation_policy ON "chain_evidence"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "change_requests" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "change_requests";
CREATE POLICY tenant_isolation_policy ON "change_requests"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "churn_risk_scores" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "churn_risk_scores";
CREATE POLICY tenant_isolation_policy ON "churn_risk_scores"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "client_invitations" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "client_invitations";
CREATE POLICY tenant_isolation_policy ON "client_invitations"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "client_onboarding_checklists" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "client_onboarding_checklists";
CREATE POLICY tenant_isolation_policy ON "client_onboarding_checklists"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "cms_banner_configurations" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "cms_banner_configurations";
CREATE POLICY tenant_isolation_policy ON "cms_banner_configurations"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "cms_consent_policies" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "cms_consent_policies";
CREATE POLICY tenant_isolation_policy ON "cms_consent_policies"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "cms_consent_records" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "cms_consent_records";
CREATE POLICY tenant_isolation_policy ON "cms_consent_records"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "cms_cookie_categories" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "cms_cookie_categories";
CREATE POLICY tenant_isolation_policy ON "cms_cookie_categories"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "communication_register" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "communication_register";
CREATE POLICY tenant_isolation_policy ON "communication_register"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "competence_matrix" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "competence_matrix";
CREATE POLICY tenant_isolation_policy ON "competence_matrix"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "compliance_artifacts" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "compliance_artifacts";
CREATE POLICY tenant_isolation_policy ON "compliance_artifacts"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "compliance_checklists" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "compliance_checklists";
CREATE POLICY tenant_isolation_policy ON "compliance_checklists"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "compliance_events" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "compliance_events";
CREATE POLICY tenant_isolation_policy ON "compliance_events"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "compliance_health_snapshots" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "compliance_health_snapshots";
CREATE POLICY tenant_isolation_policy ON "compliance_health_snapshots"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "compliance_scores" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "compliance_scores";
CREATE POLICY tenant_isolation_policy ON "compliance_scores"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "compliance_workbook_progress" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "compliance_workbook_progress";
CREATE POLICY tenant_isolation_policy ON "compliance_workbook_progress"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "organization_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "concentration_risk_assessments" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "concentration_risk_assessments";
CREATE POLICY tenant_isolation_policy ON "concentration_risk_assessments"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "connector_jobs" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "connector_jobs";
CREATE POLICY tenant_isolation_policy ON "connector_jobs"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "consent_activity_log" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "consent_activity_log";
CREATE POLICY tenant_isolation_policy ON "consent_activity_log"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "consent_integrations" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "consent_integrations";
CREATE POLICY tenant_isolation_policy ON "consent_integrations"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "consent_preferences" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "consent_preferences";
CREATE POLICY tenant_isolation_policy ON "consent_preferences"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "consent_records" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "consent_records";
CREATE POLICY tenant_isolation_policy ON "consent_records"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "consortium_membership" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "consortium_membership";
CREATE POLICY tenant_isolation_policy ON "consortium_membership"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "continual_improvement_register" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "continual_improvement_register";
CREATE POLICY tenant_isolation_policy ON "continual_improvement_register"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "contract_templates" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "contract_templates";
CREATE POLICY tenant_isolation_policy ON "contract_templates"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "control_clause_links" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "control_clause_links";
CREATE POLICY tenant_isolation_policy ON "control_clause_links"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "control_effectiveness_rollups" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "control_effectiveness_rollups";
CREATE POLICY tenant_isolation_policy ON "control_effectiveness_rollups"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "control_effectiveness_tests" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "control_effectiveness_tests";
CREATE POLICY tenant_isolation_policy ON "control_effectiveness_tests"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "control_evidence" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "control_evidence";
CREATE POLICY tenant_isolation_policy ON "control_evidence"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "control_mappings" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "control_mappings";
CREATE POLICY tenant_isolation_policy ON "control_mappings"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "control_monitoring_records" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "control_monitoring_records";
CREATE POLICY tenant_isolation_policy ON "control_monitoring_records"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "control_recommendations" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "control_recommendations";
CREATE POLICY tenant_isolation_policy ON "control_recommendations"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "control_test_schedules" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "control_test_schedules";
CREATE POLICY tenant_isolation_policy ON "control_test_schedules"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "controlled_substances" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "controlled_substances";
CREATE POLICY tenant_isolation_policy ON "controlled_substances"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "cookie_scanners" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "cookie_scanners";
CREATE POLICY tenant_isolation_policy ON "cookie_scanners"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "cookie_scans" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "cookie_scans";
CREATE POLICY tenant_isolation_policy ON "cookie_scans"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "copilot_conversations" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "copilot_conversations";
CREATE POLICY tenant_isolation_policy ON "copilot_conversations"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "copilot_recommendations" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "copilot_recommendations";
CREATE POLICY tenant_isolation_policy ON "copilot_recommendations"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "covered_entity_onboarding" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "covered_entity_onboarding";
CREATE POLICY tenant_isolation_policy ON "covered_entity_onboarding"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "cross_portal_activity_feed" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "cross_portal_activity_feed";
CREATE POLICY tenant_isolation_policy ON "cross_portal_activity_feed"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "cross_portal_notifications" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "cross_portal_notifications";
CREATE POLICY tenant_isolation_policy ON "cross_portal_notifications"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "crypto_tax_reports" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "crypto_tax_reports";
CREATE POLICY tenant_isolation_policy ON "crypto_tax_reports"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "custody_arrangements" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "custody_arrangements";
CREATE POLICY tenant_isolation_policy ON "custody_arrangements"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "customer_activity_events" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "customer_activity_events";
CREATE POLICY tenant_isolation_policy ON "customer_activity_events"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "customer_alerts" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "customer_alerts";
CREATE POLICY tenant_isolation_policy ON "customer_alerts"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "customer_feedback" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "customer_feedback";
CREATE POLICY tenant_isolation_policy ON "customer_feedback"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "customer_health_scores" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "customer_health_scores";
CREATE POLICY tenant_isolation_policy ON "customer_health_scores"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "customer_policy_deployments" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "customer_policy_deployments";
CREATE POLICY tenant_isolation_policy ON "customer_policy_deployments"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "dao_governance_tracked" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "dao_governance_tracked";
CREATE POLICY tenant_isolation_policy ON "dao_governance_tracked"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "dashboard_exports" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "dashboard_exports";
CREATE POLICY tenant_isolation_policy ON "dashboard_exports"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "dashboard_metrics" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "dashboard_metrics";
CREATE POLICY tenant_isolation_policy ON "dashboard_metrics"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "data_correction_propagations" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "data_correction_propagations";
CREATE POLICY tenant_isolation_policy ON "data_correction_propagations"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "data_discovery_findings" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "data_discovery_findings";
CREATE POLICY tenant_isolation_policy ON "data_discovery_findings"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "data_discovery_scans" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "data_discovery_scans";
CREATE POLICY tenant_isolation_policy ON "data_discovery_scans"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "data_inventory" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "data_inventory";
CREATE POLICY tenant_isolation_policy ON "data_inventory"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "data_processing_agreements" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "data_processing_agreements";
CREATE POLICY tenant_isolation_policy ON "data_processing_agreements"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "data_protection_impact_assessments" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "data_protection_impact_assessments";
CREATE POLICY tenant_isolation_policy ON "data_protection_impact_assessments"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "data_redaction_logs" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "data_redaction_logs";
CREATE POLICY tenant_isolation_policy ON "data_redaction_logs"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "data_redaction_profiles" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "data_redaction_profiles";
CREATE POLICY tenant_isolation_policy ON "data_redaction_profiles"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "data_sources" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "data_sources";
CREATE POLICY tenant_isolation_policy ON "data_sources"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "dataset_tracking" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "dataset_tracking";
CREATE POLICY tenant_isolation_policy ON "dataset_tracking"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "dea_authorized_personnel" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "dea_authorized_personnel";
CREATE POLICY tenant_isolation_policy ON "dea_authorized_personnel"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "dea_inventory_counts" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "dea_inventory_counts";
CREATE POLICY tenant_isolation_policy ON "dea_inventory_counts"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "dea_inventory_snapshots" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "dea_inventory_snapshots";
CREATE POLICY tenant_isolation_policy ON "dea_inventory_snapshots"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "dea_reconciliations" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "dea_reconciliations";
CREATE POLICY tenant_isolation_policy ON "dea_reconciliations"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "dea_usage_logs" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "dea_usage_logs";
CREATE POLICY tenant_isolation_policy ON "dea_usage_logs"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "dea_variance_alerts" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "dea_variance_alerts";
CREATE POLICY tenant_isolation_policy ON "dea_variance_alerts"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "dea_waste_logs" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "dea_waste_logs";
CREATE POLICY tenant_isolation_policy ON "dea_waste_logs"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "defi_protocols_monitored" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "defi_protocols_monitored";
CREATE POLICY tenant_isolation_policy ON "defi_protocols_monitored"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "defi_transactions" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "defi_transactions";
CREATE POLICY tenant_isolation_policy ON "defi_transactions"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "demo_access_links" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "demo_access_links";
CREATE POLICY tenant_isolation_policy ON "demo_access_links"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "demo_environments" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "demo_environments";
CREATE POLICY tenant_isolation_policy ON "demo_environments"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "dependency_inventory" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "dependency_inventory";
CREATE POLICY tenant_isolation_policy ON "dependency_inventory"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "destruction_certificates" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "destruction_certificates";
CREATE POLICY tenant_isolation_policy ON "destruction_certificates"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "diagrams" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "diagrams";
CREATE POLICY tenant_isolation_policy ON "diagrams"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "dismissed_recommendations" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "dismissed_recommendations";
CREATE POLICY tenant_isolation_policy ON "dismissed_recommendations"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "organization_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "document_acceptances" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "document_acceptances";
CREATE POLICY tenant_isolation_policy ON "document_acceptances"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "organization_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "dsar_requests" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "dsar_requests";
CREATE POLICY tenant_isolation_policy ON "dsar_requests"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "dsar_response_templates" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "dsar_response_templates";
CREATE POLICY tenant_isolation_policy ON "dsar_response_templates"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "encryption_keys" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "encryption_keys";
CREATE POLICY tenant_isolation_policy ON "encryption_keys"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "enterprise_controls" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "enterprise_controls";
CREATE POLICY tenant_isolation_policy ON "enterprise_controls"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "ephi_systems" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "ephi_systems";
CREATE POLICY tenant_isolation_policy ON "ephi_systems"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "esign_requests" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "esign_requests";
CREATE POLICY tenant_isolation_policy ON "esign_requests"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "esma_taxonomy_mappings" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "esma_taxonomy_mappings";
CREATE POLICY tenant_isolation_policy ON "esma_taxonomy_mappings"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "organization_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "event_subscriptions" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "event_subscriptions";
CREATE POLICY tenant_isolation_policy ON "event_subscriptions"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "evidence_chain_entries" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "evidence_chain_entries";
CREATE POLICY tenant_isolation_policy ON "evidence_chain_entries"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "evidence_collection_jobs" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "evidence_collection_jobs";
CREATE POLICY tenant_isolation_policy ON "evidence_collection_jobs"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "evidence_collectors" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "evidence_collectors";
CREATE POLICY tenant_isolation_policy ON "evidence_collectors"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "evidence_integrity_verifications" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "evidence_integrity_verifications";
CREATE POLICY tenant_isolation_policy ON "evidence_integrity_verifications"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "evidence_items" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "evidence_items";
CREATE POLICY tenant_isolation_policy ON "evidence_items"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "evidence_packages" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "evidence_packages";
CREATE POLICY tenant_isolation_policy ON "evidence_packages"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "evidence_requirements" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "evidence_requirements";
CREATE POLICY tenant_isolation_policy ON "evidence_requirements"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "evidence_snapshots" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "evidence_snapshots";
CREATE POLICY tenant_isolation_policy ON "evidence_snapshots"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "executive_liability_profiles" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "executive_liability_profiles";
CREATE POLICY tenant_isolation_policy ON "executive_liability_profiles"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "organization_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "executive_profiles" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "executive_profiles";
CREATE POLICY tenant_isolation_policy ON "executive_profiles"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "organization_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "feature_usage_summary" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "feature_usage_summary";
CREATE POLICY tenant_isolation_policy ON "feature_usage_summary"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "file_uploads" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "file_uploads";
CREATE POLICY tenant_isolation_policy ON "file_uploads"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "first_30_days_playbook_tasks" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "first_30_days_playbook_tasks";
CREATE POLICY tenant_isolation_policy ON "first_30_days_playbook_tasks"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "framework_assessments" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "framework_assessments";
CREATE POLICY tenant_isolation_policy ON "framework_assessments"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "gap_closure_actions" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "gap_closure_actions";
CREATE POLICY tenant_isolation_policy ON "gap_closure_actions"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "geo_consent_rules" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "geo_consent_rules";
CREATE POLICY tenant_isolation_policy ON "geo_consent_rules"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "glossary_terms" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "glossary_terms";
CREATE POLICY tenant_isolation_policy ON "glossary_terms"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "governance_signoffs" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "governance_signoffs";
CREATE POLICY tenant_isolation_policy ON "governance_signoffs"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "ict_controls" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "ict_controls";
CREATE POLICY tenant_isolation_policy ON "ict_controls"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "incident_records" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "incident_records";
CREATE POLICY tenant_isolation_policy ON "incident_records"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "incidents" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "incidents";
CREATE POLICY tenant_isolation_policy ON "incidents"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "insider_lists" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "insider_lists";
CREATE POLICY tenant_isolation_policy ON "insider_lists"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "insurance_policies" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "insurance_policies";
CREATE POLICY tenant_isolation_policy ON "insurance_policies"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "integrations" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "integrations";
CREATE POLICY tenant_isolation_policy ON "integrations"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "internal_audit_plans" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "internal_audit_plans";
CREATE POLICY tenant_isolation_policy ON "internal_audit_plans"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "internal_audits" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "internal_audits";
CREATE POLICY tenant_isolation_policy ON "internal_audits"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "invoices" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "invoices";
CREATE POLICY tenant_isolation_policy ON "invoices"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "isms_role_descriptions" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "isms_role_descriptions";
CREATE POLICY tenant_isolation_policy ON "isms_role_descriptions"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "ixbrl_white_papers" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "ixbrl_white_papers";
CREATE POLICY tenant_isolation_policy ON "ixbrl_white_papers"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "organization_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "journey_progress" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "journey_progress";
CREATE POLICY tenant_isolation_policy ON "journey_progress"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "journey_step_completions" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "journey_step_completions";
CREATE POLICY tenant_isolation_policy ON "journey_step_completions"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "kms_audit_events" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "kms_audit_events";
CREATE POLICY tenant_isolation_policy ON "kms_audit_events"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "organizationId" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "kms_emergencies" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "kms_emergencies";
CREATE POLICY tenant_isolation_policy ON "kms_emergencies"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "organizationId" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "knowledge_base_articles" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "knowledge_base_articles";
CREATE POLICY tenant_isolation_policy ON "knowledge_base_articles"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "legal_basis_justifications" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "legal_basis_justifications";
CREATE POLICY tenant_isolation_policy ON "legal_basis_justifications"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "legitimate_interest_assessments" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "legitimate_interest_assessments";
CREATE POLICY tenant_isolation_policy ON "legitimate_interest_assessments"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "license_renewal_reminders" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "license_renewal_reminders";
CREATE POLICY tenant_isolation_policy ON "license_renewal_reminders"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "lifecycle_checkpoints" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "lifecycle_checkpoints";
CREATE POLICY tenant_isolation_policy ON "lifecycle_checkpoints"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "lifecycle_state_transitions" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "lifecycle_state_transitions";
CREATE POLICY tenant_isolation_policy ON "lifecycle_state_transitions"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "lifecycle_tasks" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "lifecycle_tasks";
CREATE POLICY tenant_isolation_policy ON "lifecycle_tasks"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "management_reviews" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "management_reviews";
CREATE POLICY tenant_isolation_policy ON "management_reviews"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "mapping_validation_config" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "mapping_validation_config";
CREATE POLICY tenant_isolation_policy ON "mapping_validation_config"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "market_abuse_alerts" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "market_abuse_alerts";
CREATE POLICY tenant_isolation_policy ON "market_abuse_alerts"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "market_abuse_patterns" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "market_abuse_patterns";
CREATE POLICY tenant_isolation_policy ON "market_abuse_patterns"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "organization_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "maturity_assessments" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "maturity_assessments";
CREATE POLICY tenant_isolation_policy ON "maturity_assessments"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "mica_assessment_sessions" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "mica_assessment_sessions";
CREATE POLICY tenant_isolation_policy ON "mica_assessment_sessions"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "mica_client_funds" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "mica_client_funds";
CREATE POLICY tenant_isolation_policy ON "mica_client_funds"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "mica_dora_incidents" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "mica_dora_incidents";
CREATE POLICY tenant_isolation_policy ON "mica_dora_incidents"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "mica_market_abuse_monitoring" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "mica_market_abuse_monitoring";
CREATE POLICY tenant_isolation_policy ON "mica_market_abuse_monitoring"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "mica_marketing_reviews" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "mica_marketing_reviews";
CREATE POLICY tenant_isolation_policy ON "mica_marketing_reviews"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "mica_obligations" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "mica_obligations";
CREATE POLICY tenant_isolation_policy ON "mica_obligations"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "mica_reserve_assets" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "mica_reserve_assets";
CREATE POLICY tenant_isolation_policy ON "mica_reserve_assets"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "mica_white_papers" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "mica_white_papers";
CREATE POLICY tenant_isolation_policy ON "mica_white_papers"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "mica_whitepaper_records" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "mica_whitepaper_records";
CREATE POLICY tenant_isolation_policy ON "mica_whitepaper_records"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "module_vendors" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "module_vendors";
CREATE POLICY tenant_isolation_policy ON "module_vendors"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "multi_chain_networks" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "multi_chain_networks";
CREATE POLICY tenant_isolation_policy ON "multi_chain_networks"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "navigation_events" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "navigation_events";
CREATE POLICY tenant_isolation_policy ON "navigation_events"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "nca_notifications" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "nca_notifications";
CREATE POLICY tenant_isolation_policy ON "nca_notifications"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "nca_passport_applications" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "nca_passport_applications";
CREATE POLICY tenant_isolation_policy ON "nca_passport_applications"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "organization_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "nft_collections_monitored" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "nft_collections_monitored";
CREATE POLICY tenant_isolation_policy ON "nft_collections_monitored"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "nft_high_value_transactions" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "nft_high_value_transactions";
CREATE POLICY tenant_isolation_policy ON "nft_high_value_transactions"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "notifications" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "notifications";
CREATE POLICY tenant_isolation_policy ON "notifications"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "oam_submissions" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "oam_submissions";
CREATE POLICY tenant_isolation_policy ON "oam_submissions"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "organization_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "ocr_audit_findings" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "ocr_audit_findings";
CREATE POLICY tenant_isolation_policy ON "ocr_audit_findings"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "onboarding_progress" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "onboarding_progress";
CREATE POLICY tenant_isolation_policy ON "onboarding_progress"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "org_chart_artifacts" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "org_chart_artifacts";
CREATE POLICY tenant_isolation_policy ON "org_chart_artifacts"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "org_readiness_paths" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "org_readiness_paths";
CREATE POLICY tenant_isolation_policy ON "org_readiness_paths"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "org_regulatory_alerts" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "org_regulatory_alerts";
CREATE POLICY tenant_isolation_policy ON "org_regulatory_alerts"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "org_subscriptions" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "org_subscriptions";
CREATE POLICY tenant_isolation_policy ON "org_subscriptions"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "organization_rcsa_controls" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "organization_rcsa_controls";
CREATE POLICY tenant_isolation_policy ON "organization_rcsa_controls"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "osha_annual_summaries" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "osha_annual_summaries";
CREATE POLICY tenant_isolation_policy ON "osha_annual_summaries"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "osha_chemicals" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "osha_chemicals";
CREATE POLICY tenant_isolation_policy ON "osha_chemicals"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "osha_incident_reports" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "osha_incident_reports";
CREATE POLICY tenant_isolation_policy ON "osha_incident_reports"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "osha_injury_logs" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "osha_injury_logs";
CREATE POLICY tenant_isolation_policy ON "osha_injury_logs"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "osha_ppe_assessments" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "osha_ppe_assessments";
CREATE POLICY tenant_isolation_policy ON "osha_ppe_assessments"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "osha_radiation_exposure" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "osha_radiation_exposure";
CREATE POLICY tenant_isolation_policy ON "osha_radiation_exposure"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "osha_safety_programs" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "osha_safety_programs";
CREATE POLICY tenant_isolation_policy ON "osha_safety_programs"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "outsourcing_register" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "outsourcing_register";
CREATE POLICY tenant_isolation_policy ON "outsourcing_register"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "pentest_campaigns" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "pentest_campaigns";
CREATE POLICY tenant_isolation_policy ON "pentest_campaigns"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "phi_token_vault" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "phi_token_vault";
CREATE POLICY tenant_isolation_policy ON "phi_token_vault"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "phishing_simulations" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "phishing_simulations";
CREATE POLICY tenant_isolation_policy ON "phishing_simulations"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "physical_access_logs" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "physical_access_logs";
CREATE POLICY tenant_isolation_policy ON "physical_access_logs"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "physical_security_controls" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "physical_security_controls";
CREATE POLICY tenant_isolation_policy ON "physical_security_controls"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "policies" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "policies";
CREATE POLICY tenant_isolation_policy ON "policies"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "policy_acknowledgments" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "policy_acknowledgments";
CREATE POLICY tenant_isolation_policy ON "policy_acknowledgments"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "policy_control_mappings" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "policy_control_mappings";
CREATE POLICY tenant_isolation_policy ON "policy_control_mappings"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "policy_drafts" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "policy_drafts";
CREATE POLICY tenant_isolation_policy ON "policy_drafts"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "portal_activity_logs" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "portal_activity_logs";
CREATE POLICY tenant_isolation_policy ON "portal_activity_logs"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "privacy_complaints" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "privacy_complaints";
CREATE POLICY tenant_isolation_policy ON "privacy_complaints"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "privacy_controls" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "privacy_controls";
CREATE POLICY tenant_isolation_policy ON "privacy_controls"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "privacy_design_checklists" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "privacy_design_checklists";
CREATE POLICY tenant_isolation_policy ON "privacy_design_checklists"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "privacy_design_projects" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "privacy_design_projects";
CREATE POLICY tenant_isolation_policy ON "privacy_design_projects"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "privacy_impact_assessments" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "privacy_impact_assessments";
CREATE POLICY tenant_isolation_policy ON "privacy_impact_assessments"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "privacy_portal_config" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "privacy_portal_config";
CREATE POLICY tenant_isolation_policy ON "privacy_portal_config"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "privacy_risk_register" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "privacy_risk_register";
CREATE POLICY tenant_isolation_policy ON "privacy_risk_register"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "privileged_access_requests" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "privileged_access_requests";
CREATE POLICY tenant_isolation_policy ON "privileged_access_requests"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "professional_service_clients" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "professional_service_clients";
CREATE POLICY tenant_isolation_policy ON "professional_service_clients"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "public_dsar_requests" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "public_dsar_requests";
CREATE POLICY tenant_isolation_policy ON "public_dsar_requests"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "rcsa_exports" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "rcsa_exports";
CREATE POLICY tenant_isolation_policy ON "rcsa_exports"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "redaction_logs" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "redaction_logs";
CREATE POLICY tenant_isolation_policy ON "redaction_logs"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "redaction_profiles" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "redaction_profiles";
CREATE POLICY tenant_isolation_policy ON "redaction_profiles"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "regulator_submission_jobs" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "regulator_submission_jobs";
CREATE POLICY tenant_isolation_policy ON "regulator_submission_jobs"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "regulatory_engagements" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "regulatory_engagements";
CREATE POLICY tenant_isolation_policy ON "regulatory_engagements"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "regulatory_hierarchy" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "regulatory_hierarchy";
CREATE POLICY tenant_isolation_policy ON "regulatory_hierarchy"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "regulatory_impact_analysis" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "regulatory_impact_analysis";
CREATE POLICY tenant_isolation_policy ON "regulatory_impact_analysis"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "regulatory_liaisons" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "regulatory_liaisons";
CREATE POLICY tenant_isolation_policy ON "regulatory_liaisons"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "regulatory_predictions" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "regulatory_predictions";
CREATE POLICY tenant_isolation_policy ON "regulatory_predictions"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "regulatory_subscriptions" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "regulatory_subscriptions";
CREATE POLICY tenant_isolation_policy ON "regulatory_subscriptions"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "regulatory_update_acknowledgements" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "regulatory_update_acknowledgements";
CREATE POLICY tenant_isolation_policy ON "regulatory_update_acknowledgements"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "release_note_reads" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "release_note_reads";
CREATE POLICY tenant_isolation_policy ON "release_note_reads"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "reports" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "reports";
CREATE POLICY tenant_isolation_policy ON "reports"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "responsibility_matrices" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "responsibility_matrices";
CREATE POLICY tenant_isolation_policy ON "responsibility_matrices"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "responsibility_matrix_entries" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "responsibility_matrix_entries";
CREATE POLICY tenant_isolation_policy ON "responsibility_matrix_entries"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "retention_schedules" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "retention_schedules";
CREATE POLICY tenant_isolation_policy ON "retention_schedules"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "risk_register" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "risk_register";
CREATE POLICY tenant_isolation_policy ON "risk_register"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "risk_treatment_plans" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "risk_treatment_plans";
CREATE POLICY tenant_isolation_policy ON "risk_treatment_plans"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "roadmap_tasks" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "roadmap_tasks";
CREATE POLICY tenant_isolation_policy ON "roadmap_tasks"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "ropa_records" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "ropa_records";
CREATE POLICY tenant_isolation_policy ON "ropa_records"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "saml_connections" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "saml_connections";
CREATE POLICY tenant_isolation_policy ON "saml_connections"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "sandbox_applications" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "sandbox_applications";
CREATE POLICY tenant_isolation_policy ON "sandbox_applications"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "sar_filings" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "sar_filings";
CREATE POLICY tenant_isolation_policy ON "sar_filings"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "scheduled_reminders" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "scheduled_reminders";
CREATE POLICY tenant_isolation_policy ON "scheduled_reminders"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "scheduled_reports" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "scheduled_reports";
CREATE POLICY tenant_isolation_policy ON "scheduled_reports"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "security_assessments" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "security_assessments";
CREATE POLICY tenant_isolation_policy ON "security_assessments"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "smart_recommendations" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "smart_recommendations";
CREATE POLICY tenant_isolation_policy ON "smart_recommendations"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "soa_control_entries" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "soa_control_entries";
CREATE POLICY tenant_isolation_policy ON "soa_control_entries"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "sod_conflicts" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "sod_conflicts";
CREATE POLICY tenant_isolation_policy ON "sod_conflicts"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "sovereign_reports" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "sovereign_reports";
CREATE POLICY tenant_isolation_policy ON "sovereign_reports"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "organization_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "sox_controls" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "sox_controls";
CREATE POLICY tenant_isolation_policy ON "sox_controls"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "stablecoin_alerts" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "stablecoin_alerts";
CREATE POLICY tenant_isolation_policy ON "stablecoin_alerts"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "stablecoin_reserve_sessions" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "stablecoin_reserve_sessions";
CREATE POLICY tenant_isolation_policy ON "stablecoin_reserve_sessions"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "stablecoin_reserves" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "stablecoin_reserves";
CREATE POLICY tenant_isolation_policy ON "stablecoin_reserves"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "state_licenses" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "state_licenses";
CREATE POLICY tenant_isolation_policy ON "state_licenses"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "statement_of_applicability" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "statement_of_applicability";
CREATE POLICY tenant_isolation_policy ON "statement_of_applicability"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "subscription_history" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "subscription_history";
CREATE POLICY tenant_isolation_policy ON "subscription_history"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "support_tickets" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "support_tickets";
CREATE POLICY tenant_isolation_policy ON "support_tickets"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "template_deployments" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "template_deployments";
CREATE POLICY tenant_isolation_policy ON "template_deployments"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "template_export_audit" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "template_export_audit";
CREATE POLICY tenant_isolation_policy ON "template_export_audit"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "tenant_anomalies" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "tenant_anomalies";
CREATE POLICY tenant_isolation_policy ON "tenant_anomalies"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "tenant_data_exports" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "tenant_data_exports";
CREATE POLICY tenant_isolation_policy ON "tenant_data_exports"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "tenant_kms_keys" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "tenant_kms_keys";
CREATE POLICY tenant_isolation_policy ON "tenant_kms_keys"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "organizationId" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "tenant_telemetry" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "tenant_telemetry";
CREATE POLICY tenant_isolation_policy ON "tenant_telemetry"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "tenant_throttle_policies" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "tenant_throttle_policies";
CREATE POLICY tenant_isolation_policy ON "tenant_throttle_policies"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "tenant_usage_ledger" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "tenant_usage_ledger";
CREATE POLICY tenant_isolation_policy ON "tenant_usage_ledger"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "third_party_vendors" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "third_party_vendors";
CREATE POLICY tenant_isolation_policy ON "third_party_vendors"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "training_assignments" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "training_assignments";
CREATE POLICY tenant_isolation_policy ON "training_assignments"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "training_completions" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "training_completions";
CREATE POLICY tenant_isolation_policy ON "training_completions"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "training_programs" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "training_programs";
CREATE POLICY tenant_isolation_policy ON "training_programs"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "transaction_monitoring" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "transaction_monitoring";
CREATE POLICY tenant_isolation_policy ON "transaction_monitoring"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "transfer_impact_assessments" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "transfer_impact_assessments";
CREATE POLICY tenant_isolation_policy ON "transfer_impact_assessments"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "travel_rule_protocol_stats" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "travel_rule_protocol_stats";
CREATE POLICY tenant_isolation_policy ON "travel_rule_protocol_stats"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "travel_rule_sessions" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "travel_rule_sessions";
CREATE POLICY tenant_isolation_policy ON "travel_rule_sessions"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "travel_rule_transfers" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "travel_rule_transfers";
CREATE POLICY tenant_isolation_policy ON "travel_rule_transfers"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "travel_rule_transmissions" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "travel_rule_transmissions";
CREATE POLICY tenant_isolation_policy ON "travel_rule_transmissions"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "travel_rule_vasp_connections" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "travel_rule_vasp_connections";
CREATE POLICY tenant_isolation_policy ON "travel_rule_vasp_connections"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "trust_center_certifications" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "trust_center_certifications";
CREATE POLICY tenant_isolation_policy ON "trust_center_certifications"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "trust_center_configs" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "trust_center_configs";
CREATE POLICY tenant_isolation_policy ON "trust_center_configs"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "trust_center_documents" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "trust_center_documents";
CREATE POLICY tenant_isolation_policy ON "trust_center_documents"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "trust_center_faqs" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "trust_center_faqs";
CREATE POLICY tenant_isolation_policy ON "trust_center_faqs"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "trust_center_publications" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "trust_center_publications";
CREATE POLICY tenant_isolation_policy ON "trust_center_publications"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "trust_center_sections" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "trust_center_sections";
CREATE POLICY tenant_isolation_policy ON "trust_center_sections"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "user_milestones" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "user_milestones";
CREATE POLICY tenant_isolation_policy ON "user_milestones"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "user_tax_records" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "user_tax_records";
CREATE POLICY tenant_isolation_policy ON "user_tax_records"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "users";
CREATE POLICY tenant_isolation_policy ON "users"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "vendor_registry" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "vendor_registry";
CREATE POLICY tenant_isolation_policy ON "vendor_registry"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "vulnerabilities" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "vulnerabilities";
CREATE POLICY tenant_isolation_policy ON "vulnerabilities"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "wallet_profiles" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "wallet_profiles";
CREATE POLICY tenant_isolation_policy ON "wallet_profiles"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "webhooks" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "webhooks";
CREATE POLICY tenant_isolation_policy ON "webhooks"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "workflow_analytics" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "workflow_analytics";
CREATE POLICY tenant_isolation_policy ON "workflow_analytics"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "workflow_definitions" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "workflow_definitions";
CREATE POLICY tenant_isolation_policy ON "workflow_definitions"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "workflow_instances" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "workflow_instances";
CREATE POLICY tenant_isolation_policy ON "workflow_instances"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

ALTER TABLE "workflow_orchestration_runs" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "workflow_orchestration_runs";
CREATE POLICY tenant_isolation_policy ON "workflow_orchestration_runs"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "org_profile_id" = current_setting('app.current_tenant', true)
    )
  );

