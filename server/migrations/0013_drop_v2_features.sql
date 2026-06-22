-- UP
-- Partner Vault
DROP TABLE IF EXISTS "mdf_requests" CASCADE;
DROP TABLE IF EXISTS "partner_commissions" CASCADE;
DROP TABLE IF EXISTS "partner_deals" CASCADE;
DROP TABLE IF EXISTS "partner_mdf_budgets" CASCADE;
DROP TABLE IF EXISTS "partner_performance_snapshots" CASCADE;
DROP TABLE IF EXISTS "partner_specializations" CASCADE;
DROP TABLE IF EXISTS "partner_tier_history" CASCADE;
DROP TABLE IF EXISTS "qbr_sessions" CASCADE;
DROP TABLE IF EXISTS "reseller_client_submissions" CASCADE;
DROP TABLE IF EXISTS "reseller_escalations" CASCADE;
DROP TABLE IF EXISTS "reseller_partners" CASCADE;
DROP TABLE IF EXISTS "demo_access_shares" CASCADE;
DROP TABLE IF EXISTS "demo_environments" CASCADE;
DROP TABLE IF EXISTS "partner_email_log" CASCADE;
DROP TABLE IF EXISTS "partner_onboarding_status" CASCADE;
DROP TABLE IF EXISTS "partner_onboarding_tasks" CASCADE;
DROP TABLE IF EXISTS "content_downloads" CASCADE;
DROP TABLE IF EXISTS "leads" CASCADE;
DROP TABLE IF EXISTS "newsletter_subscriptions" CASCADE;
DROP TABLE IF EXISTS "scorecard_assessments" CASCADE;
DROP TABLE IF EXISTS "reseller_governance_configs" CASCADE;
DROP TABLE IF EXISTS "reseller_managed_clients" CASCADE;
DROP TABLE IF EXISTS "reseller_onboarding_progress" CASCADE;
DROP TABLE IF EXISTS "reseller_client_health_snapshots" CASCADE;
DROP TABLE IF EXISTS "reseller_auditor_access" CASCADE;
DROP TABLE IF EXISTS "reseller_auditor_activity" CASCADE;
DROP TABLE IF EXISTS "connector_jobs" CASCADE;
DROP TABLE IF EXISTS "workflow_escalations" CASCADE;
DROP TABLE IF EXISTS "automation_audit_logs" CASCADE;
DROP TABLE IF EXISTS "scheduled_reminders" CASCADE;
DROP TABLE IF EXISTS "journey_progress" CASCADE;
DROP TABLE IF EXISTS "journey_step_completions" CASCADE;
DROP TABLE IF EXISTS "ecosystem_sync_runs" CASCADE;
DROP TABLE IF EXISTS "sync_findings" CASCADE;
DROP TABLE IF EXISTS "ixbrl_white_papers" CASCADE;
DROP TABLE IF EXISTS "ixbrl_validation_results" CASCADE;
DROP TABLE IF EXISTS "ixbrl_validation_runs" CASCADE;
DROP TABLE IF EXISTS "partner_coach_sessions" CASCADE;
DROP TABLE IF EXISTS "partner_branding_configs" CASCADE;
DROP TABLE IF EXISTS "partner_qbr_templates" CASCADE;
DROP TABLE IF EXISTS "partner_qbr_reports" CASCADE;

-- Training Vault
DROP TABLE IF EXISTS "training_modules" CASCADE;
DROP TABLE IF EXISTS "training_questions" CASCADE;
DROP TABLE IF EXISTS "training_progress" CASCADE;
DROP TABLE IF EXISTS "training_assignments" CASCADE;
DROP TABLE IF EXISTS "training_quiz_attempts" CASCADE;
DROP TABLE IF EXISTS "phishing_simulations" CASCADE;

-- Marketplace Vault
DROP TABLE IF EXISTS "marketplace_subscriptions" CASCADE;

-- Dora-ROI Vault
DROP TABLE IF EXISTS "registers_of_information" CASCADE;
DROP TABLE IF EXISTS "roi_entities" CASCADE;
DROP TABLE IF EXISTS "roi_contracts" CASCADE;
DROP TABLE IF EXISTS "roi_ict_providers" CASCADE;
DROP TABLE IF EXISTS "roi_services" CASCADE;
DROP TABLE IF EXISTS "roi_pending_corrections" CASCADE;

-- Old regulatory_alerts table (replaced by org_regulatory_alerts)
DROP TABLE IF EXISTS "regulatory_alerts" CASCADE;

-- Enums from partner-extensions
DROP TYPE IF EXISTS "mdf_activity_category" CASCADE;
DROP TYPE IF EXISTS "mdf_request_status" CASCADE;
DROP TYPE IF EXISTS "partner_onboarding_status_enum" CASCADE;
DROP TYPE IF EXISTS "demo_scenario" CASCADE;
DROP TYPE IF EXISTS "onboarding_task_status" CASCADE;

-- DOWN
-- We don't restore dropped tables in rollback to avoid accidental data loss.
