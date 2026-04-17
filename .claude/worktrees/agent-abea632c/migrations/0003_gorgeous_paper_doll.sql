CREATE TYPE "public"."demo_scenario" AS ENUM('crypto_exchange', 'defi_protocol', 'stablecoin_issuer', 'nft_marketplace', 'dao_treasury', 'crypto_custodian');--> statement-breakpoint
CREATE TYPE "public"."mdf_activity_category" AS ENUM('event_sponsorship', 'digital_campaigns', 'content_marketing', 'sales_enablement', 'partner_certification', 'other');--> statement-breakpoint
CREATE TYPE "public"."onboarding_task_status" AS ENUM('pending', 'in_progress', 'completed', 'skipped');--> statement-breakpoint
CREATE TYPE "public"."partner_onboarding_status_enum" AS ENUM('not_started', 'in_progress', 'completed', 'stalled');--> statement-breakpoint
CREATE TYPE "public"."ai_agent_access_scope" AS ENUM('full_system', 'department', 'function_specific', 'read_only', 'sandbox');--> statement-breakpoint
CREATE TYPE "public"."ai_agent_risk_level" AS ENUM('critical', 'high', 'medium', 'low', 'minimal');--> statement-breakpoint
CREATE TYPE "public"."ai_agent_status" AS ENUM('active', 'inactive', 'under_review', 'deprecated', 'quarantined');--> statement-breakpoint
CREATE TYPE "public"."ai_agent_type" AS ENUM('autonomous', 'semi_autonomous', 'copilot', 'rule_based', 'multi_agent');--> statement-breakpoint
CREATE TYPE "public"."ai_validation_status" AS ENUM('passed', 'warning', 'failed', 'remediated');--> statement-breakpoint
CREATE TYPE "public"."controlled_substance_schedule" AS ENUM('II', 'III', 'IV', 'V');--> statement-breakpoint
CREATE TYPE "public"."diagram_type" AS ENUM('data_flow', 'workflow', 'risk_assessment', 'compliance_architecture', 'incident_response', 'org_chart', 'infrastructure', 'process_map');--> statement-breakpoint
CREATE TYPE "public"."idp_type" AS ENUM('okta', 'azure_ad', 'google_workspace', 'custom');--> statement-breakpoint
CREATE TYPE "public"."license_status_type" AS ENUM('active', 'expiring_soon', 'expired', 'pending_renewal', 'suspended');--> statement-breakpoint
CREATE TYPE "public"."license_type" AS ENUM('DVM', 'RVT', 'VACSP', 'CVT', 'LVT', 'Business', 'DEA', 'State Controlled Substance', 'Facility');--> statement-breakpoint
CREATE TYPE "public"."substance_container_status" AS ENUM('active', 'depleted', 'expired', 'quarantined');--> statement-breakpoint
CREATE TYPE "public"."tenant_data_export_status" AS ENUM('requested', 'aggregating', 'packaging', 'ready', 'downloaded', 'expired', 'failed');--> statement-breakpoint
CREATE TYPE "public"."waste_method" AS ENUM('render_unrecoverable', 'reverse_distribution', 'dea_surrender', 'incineration', 'witnessed_disposal');--> statement-breakpoint
CREATE TYPE "public"."activity_feed_portal" AS ENUM('admin', 'partner', 'tenant', 'public', 'system');--> statement-breakpoint
CREATE TYPE "public"."activity_feed_severity" AS ENUM('critical', 'high', 'medium', 'low', 'info');--> statement-breakpoint
CREATE TYPE "public"."assignment_strategy" AS ENUM('round_robin', 'least_loaded', 'skill_match', 'sla_priority', 'manual');--> statement-breakpoint
CREATE TYPE "public"."cascade_step_status" AS ENUM('pending', 'running', 'completed', 'failed', 'skipped');--> statement-breakpoint
CREATE TYPE "public"."integration_category" AS ENUM('cloud', 'ai', 'blockchain', 'payments', 'identity', 'monitoring', 'email', 'database');--> statement-breakpoint
CREATE TYPE "public"."integration_health_status" AS ENUM('healthy', 'degraded', 'down', 'unknown');--> statement-breakpoint
CREATE TYPE "public"."orchestration_run_status" AS ENUM('pending', 'running', 'completed', 'failed', 'cancelled', 'paused');--> statement-breakpoint
CREATE TYPE "public"."orchestration_step_type" AS ENUM('action', 'condition', 'delay', 'parallel', 'cross_portal_event', 'notification');--> statement-breakpoint
ALTER TYPE "public"."blockchain_business_type" ADD VALUE 'national_bank_custody' BEFORE 'other';--> statement-breakpoint
ALTER TYPE "public"."blockchain_business_type" ADD VALUE 'traditional_bank_blockchain' BEFORE 'other';--> statement-breakpoint
ALTER TYPE "public"."chain_network" ADD VALUE 'vtrs-testnet';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'operations_lead';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'support_agent';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'partner_manager';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'partner_coordinator';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'compliance_admin';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'compliance_analyst';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'privacy_officer';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'privacy_analyst';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'infosec';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'security_analyst';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'engineering';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'engineering_support';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'finance';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'finance_analyst';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'hr_manager';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'hr_coordinator';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'auditor';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'blockchain_lead';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'blockchain_support';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'advisory_compliance_lead';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'advisory_compliance_support';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'advisory_legal_lead';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'advisory_legal_support';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'advisory_security_lead';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'advisory_security_support';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'advisory_board_lead';--> statement-breakpoint
ALTER TYPE "public"."platform_staff_role" ADD VALUE 'advisory_board_support';--> statement-breakpoint
ALTER TYPE "public"."policy_status" ADD VALUE 'approved' BEFORE 'published';--> statement-breakpoint
ALTER TYPE "public"."policy_status" ADD VALUE 'retired';--> statement-breakpoint
CREATE TABLE "demo_access_shares" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"demo_environment_id" varchar(255) NOT NULL,
	"partner_id" varchar(255) NOT NULL,
	"prospect_name" varchar(255) NOT NULL,
	"prospect_email" varchar(255) NOT NULL,
	"prospect_company" varchar(255),
	"access_token" varchar(255) NOT NULL,
	"expires_at" timestamp NOT NULL,
	"accessed_at" timestamp,
	"last_accessed_at" timestamp,
	"page_views" integer DEFAULT 0,
	"time_spent_seconds" integer DEFAULT 0,
	"features_viewed" jsonb DEFAULT '[]',
	"custom_message" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "demo_access_shares_access_token_unique" UNIQUE("access_token")
);
--> statement-breakpoint
CREATE TABLE "demo_environments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar(255) NOT NULL,
	"partner_id" varchar(255) NOT NULL,
	"partner_code" varchar(50) NOT NULL,
	"demo_name" varchar(255) NOT NULL,
	"scenario" "demo_scenario" NOT NULL,
	"expires_at" timestamp NOT NULL,
	"last_accessed_at" timestamp,
	"reset_count" integer DEFAULT 0,
	"last_reset_at" timestamp,
	"view_count" integer DEFAULT 0,
	"total_time_spent_seconds" integer DEFAULT 0,
	"features_accessed" jsonb DEFAULT '[]',
	"shared_with_emails" jsonb DEFAULT '[]',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "demo_environments_org_profile_id_unique" UNIQUE("org_profile_id")
);
--> statement-breakpoint
CREATE TABLE "partner_email_log" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"partner_id" varchar(255) NOT NULL,
	"email_type" varchar(100) NOT NULL,
	"recipient_email" varchar(255) NOT NULL,
	"subject" varchar(500) NOT NULL,
	"sent_at" timestamp DEFAULT now(),
	"opened_at" timestamp,
	"clicked_at" timestamp,
	"failed_at" timestamp,
	"error_message" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "partner_onboarding_status" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"partner_id" varchar(255) NOT NULL,
	"partner_code_generated" boolean DEFAULT false,
	"portal_access_provisioned" boolean DEFAULT false,
	"demo_environment_created" boolean DEFAULT false,
	"welcome_email_sent" boolean DEFAULT false,
	"onboarding_checklist_created" boolean DEFAULT false,
	"onboarding_call_scheduled" boolean DEFAULT false,
	"password_set" boolean DEFAULT false,
	"profile_completed" boolean DEFAULT false,
	"training_started" boolean DEFAULT false,
	"training_completed" boolean DEFAULT false,
	"first_client_submitted" boolean DEFAULT false,
	"first_demo_delivered" boolean DEFAULT false,
	"onboarding_status" "partner_onboarding_status_enum" DEFAULT 'not_started',
	"onboarding_started_at" timestamp,
	"onboarding_completed_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "partner_onboarding_status_partner_id_unique" UNIQUE("partner_id")
);
--> statement-breakpoint
CREATE TABLE "partner_onboarding_tasks" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"partner_id" varchar(255) NOT NULL,
	"task_title" varchar(255) NOT NULL,
	"task_description" text NOT NULL,
	"status" "onboarding_task_status" DEFAULT 'pending' NOT NULL,
	"priority" varchar(20) NOT NULL,
	"category" varchar(50) NOT NULL,
	"due_date" date,
	"completed_at" timestamp,
	"sort_order" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "demo_access_links" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"token" varchar NOT NULL,
	"label" varchar NOT NULL,
	"prospect_name" varchar NOT NULL,
	"prospect_email" varchar,
	"created_by_user_id" varchar NOT NULL,
	"org_profile_id" varchar,
	"demo_org_profile_id" varchar,
	"scenario" varchar,
	"expires_at" timestamp NOT NULL,
	"revoked_at" timestamp,
	"last_accessed_at" timestamp,
	"access_count" integer DEFAULT 0,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "demo_access_links_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "email_nurture_subscriptions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar NOT NULL,
	"first_name" varchar,
	"company" varchar,
	"lead_magnet" varchar NOT NULL,
	"current_sequence_number" integer DEFAULT 0 NOT NULL,
	"subscribed_at" timestamp DEFAULT now() NOT NULL,
	"last_email_sent_at" timestamp,
	"unsubscribed_at" timestamp,
	"completed_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "unique_email_lead_magnet" UNIQUE("email","lead_magnet")
);
--> statement-breakpoint
CREATE TABLE "marketplace_subscriptions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"aws_customer_identifier" varchar NOT NULL,
	"aws_account_id" varchar NOT NULL,
	"product_code" varchar NOT NULL,
	"subscription_status" varchar DEFAULT 'active' NOT NULL,
	"subscribed_at" timestamp DEFAULT now() NOT NULL,
	"unsubscribed_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "marketplace_subscriptions_aws_customer_identifier_unique" UNIQUE("aws_customer_identifier")
);
--> statement-breakpoint
CREATE TABLE "cookie_scanner_results" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"scanner_id" varchar NOT NULL,
	"scanned_at" timestamp DEFAULT now(),
	"cookies" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"summary" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "data_redaction_logs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"profile_id" varchar,
	"action" varchar NOT NULL,
	"resource_type" varchar,
	"resource_id" varchar,
	"redacted_count" integer DEFAULT 0,
	"details" jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "data_redaction_profiles" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"name" varchar NOT NULL,
	"rules" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "policy_acknowledgments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"policy_id" varchar NOT NULL,
	"user_id" varchar NOT NULL,
	"org_profile_id" varchar,
	"policy_version" varchar DEFAULT '1.0' NOT NULL,
	"acknowledged_at" timestamp DEFAULT now() NOT NULL,
	"ip_address" varchar,
	"user_agent" text,
	CONSTRAINT "policy_ack_user_version_unique" UNIQUE("policy_id","user_id","policy_version")
);
--> statement-breakpoint
CREATE TABLE "ce_credits" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"staff_id" varchar NOT NULL,
	"staff_name" varchar NOT NULL,
	"course_name" varchar NOT NULL,
	"provider" varchar NOT NULL,
	"completed_date" timestamp NOT NULL,
	"credits" integer NOT NULL,
	"category" varchar NOT NULL,
	"certificate_url" text,
	"expires_for" varchar,
	"approved" boolean DEFAULT true,
	"verification_number" varchar,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "compliance_checklists" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"checklist_date" timestamp NOT NULL,
	"checklist_type" varchar NOT NULL,
	"completed_tasks" jsonb DEFAULT '{}'::jsonb,
	"total_tasks" integer NOT NULL,
	"completed_count" integer DEFAULT 0,
	"completed_by" varchar,
	"supervisor_review" boolean DEFAULT false,
	"supervisor_signature" varchar,
	"notes" text,
	"status" varchar DEFAULT 'pending',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "controlled_substances" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"drug_name" varchar NOT NULL,
	"schedule" "controlled_substance_schedule" NOT NULL,
	"ndc" varchar NOT NULL,
	"strength" varchar NOT NULL,
	"formulation" varchar NOT NULL,
	"manufacturer" varchar NOT NULL,
	"container_id" varchar NOT NULL,
	"container_type" varchar NOT NULL,
	"quantity_received" integer NOT NULL,
	"current_balance" integer NOT NULL,
	"unit" varchar NOT NULL,
	"lot_number" varchar NOT NULL,
	"expiration_date" timestamp NOT NULL,
	"received_date" timestamp NOT NULL,
	"opened_date" timestamp,
	"supplier_name" varchar NOT NULL,
	"supplier_dea" varchar NOT NULL,
	"invoice_number" varchar NOT NULL,
	"location" varchar NOT NULL,
	"status" "substance_container_status" DEFAULT 'active',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "dea_authorized_personnel" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"name" varchar NOT NULL,
	"title" varchar NOT NULL,
	"dea_number" varchar,
	"state_controlled_substance_license" varchar,
	"access_level" varchar NOT NULL,
	"access_schedules" text[],
	"training_completed" boolean DEFAULT false,
	"training_expiration_date" timestamp,
	"background_check_date" timestamp,
	"status" varchar DEFAULT 'active',
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "dea_inventory_counts" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"snapshot_id" varchar NOT NULL,
	"substance_id" varchar NOT NULL,
	"drug_name" varchar NOT NULL,
	"schedule" varchar NOT NULL,
	"ndc" varchar,
	"container_id" varchar,
	"lot_number" varchar,
	"expected_quantity" integer NOT NULL,
	"actual_quantity" integer NOT NULL,
	"unit" varchar NOT NULL,
	"variance" integer DEFAULT 0,
	"variance_percentage" integer DEFAULT 0,
	"variance_explained" boolean DEFAULT false,
	"variance_reason" text,
	"counted_by" varchar NOT NULL,
	"verified_by" varchar,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "dea_inventory_snapshots" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"snapshot_date" timestamp NOT NULL,
	"snapshot_type" varchar NOT NULL,
	"registration_number" varchar,
	"performed_by" varchar NOT NULL,
	"witnessed_by" varchar,
	"total_substances" integer DEFAULT 0,
	"total_schedule_ii" integer DEFAULT 0,
	"total_schedule_iii" integer DEFAULT 0,
	"total_schedule_iv" integer DEFAULT 0,
	"total_schedule_v" integer DEFAULT 0,
	"discrepancies_found" integer DEFAULT 0,
	"status" varchar DEFAULT 'pending',
	"notes" text,
	"signed_off_by" varchar,
	"signed_off_date" timestamp,
	"next_due_date" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "dea_reconciliations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"reconciliation_date" timestamp NOT NULL,
	"reconciliation_type" varchar NOT NULL,
	"substance_id" varchar,
	"container_id" varchar,
	"expected_balance" integer NOT NULL,
	"actual_balance" integer NOT NULL,
	"discrepancy" integer NOT NULL,
	"discrepancy_explanation" text,
	"performed_by" varchar NOT NULL,
	"supervisor_signature" varchar,
	"status" varchar DEFAULT 'completed',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "dea_usage_logs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"substance_id" varchar NOT NULL,
	"container_id" varchar NOT NULL,
	"timestamp" timestamp DEFAULT now() NOT NULL,
	"patient_name" varchar NOT NULL,
	"owner_name" varchar NOT NULL,
	"amount_withdrawn" integer NOT NULL,
	"amount_used" integer NOT NULL,
	"amount_wasted" integer DEFAULT 0,
	"running_balance" integer NOT NULL,
	"unit" varchar NOT NULL,
	"route" varchar NOT NULL,
	"procedure" varchar,
	"veterinarian" varchar NOT NULL,
	"veterinarian_dea" varchar,
	"witness" varchar,
	"notes" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "dea_variance_alerts" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"count_id" varchar,
	"snapshot_id" varchar,
	"substance_id" varchar NOT NULL,
	"drug_name" varchar NOT NULL,
	"schedule" varchar NOT NULL,
	"alert_type" varchar NOT NULL,
	"severity" varchar NOT NULL,
	"expected_quantity" integer,
	"actual_quantity" integer,
	"variance_amount" integer,
	"message" text NOT NULL,
	"acknowledged" boolean DEFAULT false,
	"acknowledged_by" varchar,
	"acknowledged_date" timestamp,
	"resolution" text,
	"resolved" boolean DEFAULT false,
	"resolved_by" varchar,
	"resolved_date" timestamp,
	"reported_to_dea" boolean DEFAULT false,
	"dea_form_number" varchar,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "dea_waste_logs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"substance_id" varchar NOT NULL,
	"container_id" varchar NOT NULL,
	"timestamp" timestamp DEFAULT now() NOT NULL,
	"drug_name" varchar NOT NULL,
	"schedule" "controlled_substance_schedule" NOT NULL,
	"amount_wasted" integer NOT NULL,
	"unit" varchar NOT NULL,
	"waste_reason" varchar NOT NULL,
	"waste_method" "waste_method" NOT NULL,
	"related_patient" varchar,
	"performed_by" varchar NOT NULL,
	"witness" varchar NOT NULL,
	"witness_credential" varchar,
	"disposal_location" varchar,
	"dea_form_number" varchar,
	"notes" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "license_renewal_reminders" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"license_id" varchar NOT NULL,
	"reminder_date" timestamp NOT NULL,
	"reminder_type" varchar NOT NULL,
	"sent" boolean DEFAULT false,
	"sent_date" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "osha_annual_summaries" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"year" integer NOT NULL,
	"establishment_name" varchar NOT NULL,
	"street_address" varchar NOT NULL,
	"city" varchar NOT NULL,
	"state" varchar NOT NULL,
	"zip" varchar NOT NULL,
	"industry_description" varchar,
	"naics_code" varchar,
	"annual_average_employees" integer NOT NULL,
	"total_hours_worked" integer NOT NULL,
	"total_deaths" integer DEFAULT 0,
	"total_days_away_from_work" integer DEFAULT 0,
	"total_job_transfer_cases" integer DEFAULT 0,
	"total_other_recordable_cases" integer DEFAULT 0,
	"total_injuries" integer DEFAULT 0,
	"total_skin_disorders" integer DEFAULT 0,
	"total_respiratory_conditions" integer DEFAULT 0,
	"total_poisonings" integer DEFAULT 0,
	"total_hearing_loss" integer DEFAULT 0,
	"total_other_illnesses" integer DEFAULT 0,
	"total_days_away_count" integer DEFAULT 0,
	"total_days_transfer_count" integer DEFAULT 0,
	"certifying_official_name" varchar NOT NULL,
	"certifying_official_title" varchar NOT NULL,
	"certifying_official_phone" varchar,
	"certification_date" timestamp NOT NULL,
	"posting_start_date" timestamp,
	"posting_end_date" timestamp,
	"posted" boolean DEFAULT false,
	"status" varchar DEFAULT 'draft',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "osha_chemicals" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"product_name" varchar NOT NULL,
	"manufacturer" varchar NOT NULL,
	"cas_number" varchar,
	"hazard_classification" varchar,
	"signal_word" varchar,
	"hazard_statements" text,
	"precautionary_statements" text,
	"storage_location" varchar NOT NULL,
	"quantity_on_hand" integer DEFAULT 0,
	"unit" varchar NOT NULL,
	"sds_document_url" text,
	"sds_revision_date" timestamp,
	"sds_expiration_date" timestamp,
	"pictograms" text[],
	"ppe_required" text[],
	"first_aid_measures" text,
	"spill_procedure" text,
	"disposal_method" varchar,
	"emergency_contact" varchar,
	"last_reviewed_date" timestamp,
	"last_reviewed_by" varchar,
	"status" varchar DEFAULT 'active',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "osha_incident_reports" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"injury_log_id" varchar,
	"case_number" varchar NOT NULL,
	"employee_info" jsonb,
	"physician_info" jsonb,
	"incident_details" jsonb,
	"root_cause_analysis" text,
	"corrective_actions" text,
	"preventive_measures" text,
	"witness_names" text[],
	"witness_statements" text,
	"photos_attached" boolean DEFAULT false,
	"investigated_by" varchar,
	"investigation_date" timestamp,
	"completed_by" varchar NOT NULL,
	"completed_date" timestamp NOT NULL,
	"reviewed_by" varchar,
	"reviewed_date" timestamp,
	"status" varchar DEFAULT 'draft',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "osha_injury_logs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"case_number" varchar NOT NULL,
	"employee_name" varchar NOT NULL,
	"job_title" varchar NOT NULL,
	"date_of_injury" timestamp NOT NULL,
	"where_occurred" varchar NOT NULL,
	"description_of_injury" text NOT NULL,
	"injury_type" varchar NOT NULL,
	"body_part_affected" varchar NOT NULL,
	"object_or_substance" varchar,
	"death_resulted" boolean DEFAULT false,
	"days_away_from_work" integer DEFAULT 0,
	"days_job_transfer" integer DEFAULT 0,
	"remained_at_work" boolean DEFAULT true,
	"treatment_type" varchar,
	"physician_name" varchar,
	"hospital_name" varchar,
	"osha_recordable" boolean DEFAULT false,
	"privacy_case" boolean DEFAULT false,
	"reported_by" varchar NOT NULL,
	"reported_date" timestamp NOT NULL,
	"supervisor_name" varchar,
	"supervisor_notified_date" timestamp,
	"status" varchar DEFAULT 'open',
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "professional_service_clients" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"client_type" varchar NOT NULL,
	"name" varchar NOT NULL,
	"species" varchar,
	"breed" varchar,
	"date_of_birth" timestamp,
	"microchip_id" varchar,
	"owner_name" varchar,
	"owner_email" varchar,
	"owner_phone" varchar,
	"address" text,
	"vcpr_established_date" timestamp,
	"vcpr_expiration_date" timestamp,
	"retention_period_years" integer DEFAULT 7,
	"retention_expiration_date" timestamp,
	"consent_status" varchar DEFAULT 'active',
	"last_visit_date" timestamp,
	"status" varchar DEFAULT 'active',
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "saml_connections" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"org_profile_id" varchar(255) NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"idp_type" "idp_type" NOT NULL,
	"idp_entity_id" text NOT NULL,
	"idp_sso_url" text NOT NULL,
	"idp_certificate" text NOT NULL,
	"idp_logout_url" text,
	"sp_entity_id" text NOT NULL,
	"sp_acs_url" text NOT NULL,
	"sp_metadata_url" text NOT NULL,
	"attribute_mapping" jsonb NOT NULL,
	"jit_provisioning_enabled" boolean DEFAULT true NOT NULL,
	"default_role" varchar(50),
	"allowed_domains" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "security_scan_results" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"scan_type" varchar(50) NOT NULL,
	"status" varchar(20) NOT NULL,
	"triggered_by" varchar(50) NOT NULL,
	"summary" jsonb NOT NULL,
	"details" jsonb,
	"report_path" varchar(500),
	"duration" integer,
	"scheduled_for" varchar(100),
	"next_scheduled_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "security_scan_schedules" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"scan_type" varchar(50) NOT NULL,
	"frequency" varchar(50) NOT NULL,
	"day_of_week" integer,
	"hour_utc" integer DEFAULT 2 NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"last_run_at" timestamp,
	"next_run_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "security_scan_schedules_scan_type_unique" UNIQUE("scan_type")
);
--> statement-breakpoint
CREATE TABLE "state_licenses" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"staff_id" varchar NOT NULL,
	"staff_name" varchar NOT NULL,
	"license_type" "license_type" NOT NULL,
	"license_number" varchar NOT NULL,
	"issuing_state" varchar NOT NULL,
	"issuing_authority" varchar NOT NULL,
	"issue_date" timestamp NOT NULL,
	"expiration_date" timestamp NOT NULL,
	"renewal_fee" integer,
	"status" "license_status_type" DEFAULT 'active',
	"ce_credits_required" integer DEFAULT 0,
	"ce_credits_completed" integer DEFAULT 0,
	"last_renewal_date" timestamp,
	"notes" text,
	"auto_renewal" boolean DEFAULT false,
	"renewal_url" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "osha_ppe_assessments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"assessment_date" timestamp NOT NULL,
	"work_area" varchar NOT NULL,
	"task_description" varchar NOT NULL,
	"hazards_identified" text[],
	"ppe_required" jsonb,
	"assessed_by" varchar NOT NULL,
	"certified_by" varchar,
	"certification_date" timestamp,
	"review_date" timestamp,
	"next_review_date" timestamp,
	"training_required" boolean DEFAULT true,
	"training_completed" boolean DEFAULT false,
	"employees_trained_count" integer DEFAULT 0,
	"notes" text,
	"status" varchar DEFAULT 'draft',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "osha_radiation_exposure" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"employee_id" varchar NOT NULL,
	"employee_name" varchar NOT NULL,
	"badge_number" varchar NOT NULL,
	"monitoring_period" varchar NOT NULL,
	"period_start_date" timestamp NOT NULL,
	"period_end_date" timestamp NOT NULL,
	"deep_dose_equivalent" integer DEFAULT 0,
	"eye_dose_equivalent" integer DEFAULT 0,
	"shallow_dose_equivalent" integer DEFAULT 0,
	"extremity_dose" integer DEFAULT 0,
	"unit" varchar DEFAULT 'mrem',
	"annual_limit_deep" integer DEFAULT 5000,
	"annual_limit_eye" integer DEFAULT 15000,
	"annual_limit_shallow" integer DEFAULT 50000,
	"ytd_deep_dose" integer DEFAULT 0,
	"ytd_eye_dose" integer DEFAULT 0,
	"ytd_shallow_dose" integer DEFAULT 0,
	"percent_of_limit" integer DEFAULT 0,
	"alert_level" varchar DEFAULT 'normal',
	"notes" text,
	"reviewed_by" varchar,
	"reviewed_date" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "osha_safety_programs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"program_type" varchar NOT NULL,
	"program_name" varchar NOT NULL,
	"version" varchar DEFAULT '1.0',
	"effective_date" timestamp NOT NULL,
	"review_date" timestamp,
	"next_review_date" timestamp,
	"responsible_person" varchar NOT NULL,
	"responsible_person_title" varchar,
	"content" text,
	"sections" jsonb,
	"document_url" text,
	"training_required" boolean DEFAULT true,
	"training_frequency" varchar,
	"last_training_date" timestamp,
	"employees_acknowledged" integer DEFAULT 0,
	"total_employees" integer DEFAULT 0,
	"status" varchar DEFAULT 'draft',
	"approved_by" varchar,
	"approved_date" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "demo_request_follow_ups" (
	"id" serial PRIMARY KEY NOT NULL,
	"demo_request_id" varchar NOT NULL,
	"action" varchar(100) NOT NULL,
	"notes" text,
	"performed_by" varchar(255),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "magic_link_tokens" (
	"id" serial PRIMARY KEY NOT NULL,
	"token_hash" varchar(64) NOT NULL,
	"email" varchar(255) NOT NULL,
	"return_to" varchar(500) DEFAULT '/dashboard',
	"created_at" timestamp DEFAULT now() NOT NULL,
	"expires_at" timestamp NOT NULL,
	"consumed_at" timestamp,
	"ip_address" varchar(45),
	CONSTRAINT "magic_link_tokens_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "ai_output_validations" (
	"id" serial PRIMARY KEY NOT NULL,
	"generation_id" integer,
	"ai_service" varchar NOT NULL,
	"content_type" varchar NOT NULL,
	"content_id" varchar,
	"org_profile_id" varchar,
	"validation_status" "ai_validation_status" NOT NULL,
	"overall_score" integer NOT NULL,
	"structure_valid" boolean NOT NULL,
	"structure_errors" text[],
	"citations_checked" integer DEFAULT 0,
	"citations_valid" integer DEFAULT 0,
	"citations_invalid" integer DEFAULT 0,
	"invalid_citations" text[],
	"content_quality_score" integer NOT NULL,
	"quality_issues" text[],
	"word_count" integer DEFAULT 0,
	"min_word_count_met" boolean DEFAULT true,
	"completeness_score" integer NOT NULL,
	"missing_elements" text[],
	"hallucination_flags" text[],
	"hallucination_risk" varchar DEFAULT 'low',
	"model_name" varchar,
	"prompt_version" varchar,
	"input_hash" varchar,
	"output_sample" text,
	"was_remediated" boolean DEFAULT false,
	"remediation_actions" text[],
	"validated_at" timestamp DEFAULT now() NOT NULL,
	"validated_by" varchar DEFAULT 'system',
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "paddle_webhook_events" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"paddle_event_id" varchar(255) NOT NULL,
	"event_type" varchar(100) NOT NULL,
	"payload" jsonb NOT NULL,
	"processed_at" timestamp DEFAULT now() NOT NULL,
	"status" varchar(20) DEFAULT 'processed' NOT NULL,
	CONSTRAINT "paddle_webhook_events_paddle_event_id_unique" UNIQUE("paddle_event_id")
);
--> statement-breakpoint
CREATE TABLE "stablecoin_alerts" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"token_symbol" varchar(20) NOT NULL,
	"type" varchar(100) NOT NULL,
	"severity" varchar(20) DEFAULT 'medium' NOT NULL,
	"message" text NOT NULL,
	"value" varchar(100),
	"threshold" varchar(100),
	"resolved_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "bridge_incidents" (
	"id" serial PRIMARY KEY NOT NULL,
	"bridge_id" integer,
	"incident_type" varchar NOT NULL,
	"severity" varchar NOT NULL,
	"description" text,
	"affected_chains" text[] DEFAULT '{}'::text[],
	"funds_at_risk" numeric DEFAULT '0',
	"funds_lost" numeric DEFAULT '0',
	"root_cause" text,
	"remediation_status" varchar DEFAULT 'investigating',
	"incident_date" timestamp DEFAULT now(),
	"resolved_date" timestamp,
	"lessons_learned" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "bridge_protocols" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar NOT NULL,
	"protocol_type" varchar NOT NULL,
	"supported_chains" text[] DEFAULT '{}'::text[],
	"tvl_usd" numeric DEFAULT '0',
	"security_score" integer DEFAULT 50,
	"audit_status" varchar DEFAULT 'pending',
	"last_audit_date" timestamp,
	"known_vulnerabilities" integer DEFAULT 0,
	"incident_count" integer DEFAULT 0,
	"risk_level" varchar DEFAULT 'medium',
	"monitoring_enabled" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "bridge_risk_assessments" (
	"id" serial PRIMARY KEY NOT NULL,
	"bridge_id" integer,
	"assessment_type" varchar NOT NULL,
	"risk_category" varchar NOT NULL,
	"risk_score" integer DEFAULT 50,
	"likelihood" varchar DEFAULT 'medium',
	"impact" varchar DEFAULT 'medium',
	"mitigations" text[] DEFAULT '{}'::text[],
	"residual_risk" integer DEFAULT 25,
	"assessor" varchar,
	"assessment_date" timestamp DEFAULT now(),
	"next_review_date" timestamp,
	"status" varchar DEFAULT 'active'
);
--> statement-breakpoint
CREATE TABLE "restaking_protocols" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar NOT NULL,
	"protocol_type" varchar NOT NULL,
	"underlying_asset" varchar,
	"base_chain" varchar,
	"tvl_usd" numeric DEFAULT '0',
	"apy_current" numeric DEFAULT '0',
	"validator_count" integer DEFAULT 0,
	"slashing_risk_score" integer DEFAULT 50,
	"regulatory_status" varchar DEFAULT 'unclassified',
	"securities_risk" varchar DEFAULT 'medium',
	"howey_test_score" integer DEFAULT 50,
	"compliance_status" varchar DEFAULT 'pending_review',
	"monitoring_enabled" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "restaking_validators" (
	"id" serial PRIMARY KEY NOT NULL,
	"protocol_id" integer,
	"validator_address" varchar NOT NULL,
	"operator_name" varchar,
	"stake_amount" numeric DEFAULT '0',
	"performance_score" integer DEFAULT 100,
	"uptime_percentage" numeric DEFAULT '100',
	"slashing_events" integer DEFAULT 0,
	"last_slashing_date" timestamp,
	"compliance_verified" boolean DEFAULT false,
	"kyc_status" varchar DEFAULT 'pending',
	"jurisdiction" varchar,
	"risk_level" varchar DEFAULT 'low',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "staking_compliance_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"protocol_id" integer,
	"event_type" varchar NOT NULL,
	"severity" varchar DEFAULT 'info',
	"description" text,
	"regulatory_impact" text,
	"action_required" boolean DEFAULT false,
	"action_taken" text,
	"event_date" timestamp DEFAULT now(),
	"resolved_date" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "asset_register" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"asset_id" varchar NOT NULL,
	"name" varchar NOT NULL,
	"description" text,
	"asset_type" varchar NOT NULL,
	"classification" varchar DEFAULT 'internal',
	"handling_requirements" text,
	"owner_id" varchar,
	"owner_department" varchar,
	"custodian" varchar,
	"location" varchar,
	"environment" varchar,
	"acquisition_date" timestamp,
	"end_of_life_date" timestamp,
	"lifecycle_status" varchar DEFAULT 'active',
	"disposal_method" varchar,
	"disposal_date" timestamp,
	"disposal_evidence" text,
	"criticality_level" varchar DEFAULT 'medium',
	"business_processes" text[],
	"dependencies" text[],
	"acceptable_use_policy" text,
	"authorized_users" text[],
	"associated_risks" text[],
	"linked_controls" text[],
	"last_review_date" timestamp,
	"next_review_date" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "backup_verification_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"status" varchar(20) NOT NULL,
	"total_tables_checked" integer DEFAULT 0 NOT NULL,
	"total_rows_verified" integer DEFAULT 0 NOT NULL,
	"issues" jsonb,
	"table_details" jsonb,
	"duration_ms" integer,
	"triggered_by" varchar(50) DEFAULT 'scheduled',
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "capa_register" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"capa_number" varchar NOT NULL,
	"type" varchar NOT NULL,
	"source_type" varchar NOT NULL,
	"source_id" varchar,
	"source_description" text,
	"nonconformity_type" varchar,
	"nonconformity_description" text NOT NULL,
	"clause_reference" varchar,
	"affected_process" varchar,
	"affected_controls" text[],
	"root_cause_method" varchar,
	"root_cause_analysis" text,
	"root_cause_category" varchar,
	"action_plan" text NOT NULL,
	"action_steps" jsonb,
	"expected_outcome" text,
	"owner_id" varchar,
	"assigned_to" varchar,
	"identified_date" timestamp DEFAULT now(),
	"target_completion_date" timestamp,
	"actual_completion_date" timestamp,
	"verification_required" boolean DEFAULT true,
	"verified_by" varchar,
	"verification_date" timestamp,
	"verification_method" varchar,
	"verification_evidence" text,
	"effectiveness_confirmed" boolean,
	"effectiveness_notes" text,
	"status" varchar DEFAULT 'open',
	"priority" varchar DEFAULT 'medium',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "communication_register" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"communication_number" varchar NOT NULL,
	"subject" varchar NOT NULL,
	"content" text,
	"purpose" varchar,
	"scheduled_date" timestamp,
	"sent_date" timestamp,
	"sender_id" varchar,
	"sender_name" varchar,
	"audience" varchar NOT NULL,
	"recipients" text[],
	"channel" varchar NOT NULL,
	"response_required" boolean DEFAULT false,
	"response_deadline" timestamp,
	"acknowledged_by" text[],
	"classification" varchar DEFAULT 'internal',
	"related_document_ids" text[],
	"status" varchar DEFAULT 'draft',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "competence_matrix" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"role" varchar NOT NULL,
	"department" varchar,
	"user_id" varchar,
	"user_name" varchar,
	"required_training" text[],
	"required_certifications" text[],
	"required_skills" text[],
	"completed_training" text[],
	"active_certifications" text[],
	"demonstrated_skills" text[],
	"last_assessment_date" timestamp,
	"next_assessment_date" timestamp,
	"competence_level" varchar,
	"assessment_score" integer,
	"gaps" text[],
	"development_plan" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "continual_improvement_register" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"improvement_number" varchar NOT NULL,
	"title" varchar NOT NULL,
	"description" text NOT NULL,
	"source_type" varchar NOT NULL,
	"source_id" varchar,
	"source_reference" varchar,
	"category" varchar,
	"priority" varchar DEFAULT 'medium',
	"proposed_action" text,
	"expected_benefit" text,
	"owner_id" varchar,
	"target_date" timestamp,
	"completed_date" timestamp,
	"actual_outcome" text,
	"effectiveness_rating" varchar,
	"lessons_learned" text,
	"status" varchar DEFAULT 'proposed',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "control_clause_links" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"control_id" varchar NOT NULL,
	"clause_id" varchar NOT NULL,
	"standard" varchar NOT NULL,
	"evidence_ids" text[],
	"assessment_status" varchar DEFAULT 'not_assessed',
	"last_assessed_at" timestamp,
	"notes" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "control_effectiveness_tests" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"test_number" varchar NOT NULL,
	"control_id" varchar NOT NULL,
	"control_name" varchar,
	"test_type" varchar NOT NULL,
	"test_objective" text,
	"test_procedure" text,
	"test_date" timestamp NOT NULL,
	"test_period_start" timestamp,
	"test_period_end" timestamp,
	"tester_id" varchar,
	"tester_name" varchar,
	"sample_size" integer,
	"population_size" integer,
	"sampling_method" varchar,
	"result" varchar DEFAULT 'pending' NOT NULL,
	"exceptions_found" integer DEFAULT 0,
	"exception_details" text,
	"evidence_collected" text[],
	"findings" text,
	"recommendations" text,
	"reviewed_by" varchar,
	"reviewed_at" timestamp,
	"review_notes" text,
	"capa_required" boolean DEFAULT false,
	"capa_id" varchar,
	"next_test_date" timestamp,
	"status" varchar DEFAULT 'scheduled',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "control_monitoring_records" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"control_id" varchar,
	"control_name" varchar NOT NULL,
	"control_domain" varchar,
	"metric_name" varchar NOT NULL,
	"metric_category" varchar NOT NULL,
	"current_value" real NOT NULL,
	"target_value" real,
	"threshold_warning" real,
	"threshold_critical" real,
	"unit" varchar DEFAULT '%',
	"status" varchar DEFAULT 'healthy',
	"trend" varchar DEFAULT 'stable',
	"last_measured_at" timestamp DEFAULT now(),
	"measurement_frequency" varchar DEFAULT 'monthly',
	"evidence_link" varchar,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "evidence_snapshots" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"snapshot_date" timestamp NOT NULL,
	"snapshot_type" varchar NOT NULL,
	"control_id" varchar,
	"control_name" varchar,
	"effectiveness_rating" varchar,
	"evidence_hash" varchar,
	"evidence_data" jsonb,
	"merkle_proof_id" varchar,
	"captured_by" varchar,
	"notes" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "governance_signoffs" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"document_type" varchar NOT NULL,
	"document_category" varchar NOT NULL,
	"document_title" varchar NOT NULL,
	"document_version" varchar DEFAULT '1.0' NOT NULL,
	"document_source_id" varchar,
	"signer_user_id" varchar NOT NULL,
	"signer_name" varchar NOT NULL,
	"signer_role" varchar NOT NULL,
	"signed_at" timestamp DEFAULT now() NOT NULL,
	"signature_hash" text NOT NULL,
	"canonical_payload" text,
	"signature_algorithm" varchar DEFAULT 'HMAC-SHA256' NOT NULL,
	"signing_key_id" varchar DEFAULT 'FILE_ENCRYPTION_KEY' NOT NULL,
	"comments" text,
	"status" varchar DEFAULT 'signed' NOT NULL,
	"expires_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "internal_audit_plans" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"audit_plan_number" varchar NOT NULL,
	"title" varchar NOT NULL,
	"audit_year" integer NOT NULL,
	"audit_type" varchar NOT NULL,
	"scope" text NOT NULL,
	"objectives" text,
	"criteria" text,
	"clauses_in_scope" text[],
	"planned_start_date" timestamp,
	"planned_end_date" timestamp,
	"actual_start_date" timestamp,
	"actual_end_date" timestamp,
	"lead_auditor" varchar,
	"audit_team" jsonb,
	"auditor_independence_verified" boolean DEFAULT false,
	"findings_count" integer DEFAULT 0,
	"major_nonconformities" integer DEFAULT 0,
	"minor_nonconformities" integer DEFAULT 0,
	"observations_count" integer DEFAULT 0,
	"opportunities_count" integer DEFAULT 0,
	"audit_conclusion" text,
	"audit_report" text,
	"linked_capa_ids" text[],
	"linked_management_review_id" varchar,
	"status" varchar DEFAULT 'planned',
	"approved_by" varchar,
	"approved_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "iso_clause_mapping" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"standard" varchar NOT NULL,
	"clause_id" varchar NOT NULL,
	"clause_title" varchar NOT NULL,
	"clause_description" text,
	"parent_clause_id" varchar,
	"clause_type" varchar DEFAULT 'requirement',
	"theme" varchar,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "management_reviews" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"review_number" varchar NOT NULL,
	"title" varchar NOT NULL,
	"review_date" timestamp NOT NULL,
	"period_start" timestamp,
	"period_end" timestamp,
	"chairperson" varchar,
	"attendees" jsonb,
	"status_of_previous_actions" text,
	"changes_in_external_context" text,
	"changes_in_internal_context" text,
	"feedback_on_performance" jsonb,
	"feedback_from_interested_parties" text,
	"risk_assessment_results" text,
	"improvement_opportunities" text,
	"decisions" jsonb,
	"action_items" jsonb,
	"resource_requirements" text,
	"improvements_approved" text,
	"minutes" text,
	"attachments" text[],
	"status" varchar DEFAULT 'scheduled',
	"next_review_date" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "risk_treatment_plans" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"plan_number" varchar NOT NULL,
	"risk_id" varchar,
	"risk_title" varchar NOT NULL,
	"risk_description" text,
	"inherent_likelihood" integer,
	"inherent_impact" integer,
	"inherent_risk_level" varchar,
	"treatment_option" varchar NOT NULL,
	"treatment_justification" text,
	"selected_controls" text[],
	"control_objectives" text,
	"implementation_plan" text,
	"implementation_steps" jsonb,
	"resources_required" text,
	"budget" varchar,
	"residual_likelihood" integer,
	"residual_impact" integer,
	"residual_risk_level" varchar,
	"accepted_by" varchar,
	"acceptance_date" timestamp,
	"acceptance_signature" text,
	"acceptance_conditions" text,
	"review_frequency" varchar,
	"last_review_date" timestamp,
	"next_review_date" timestamp,
	"status" varchar DEFAULT 'draft',
	"owner_id" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "soa_control_entries" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"soa_id" varchar NOT NULL,
	"org_profile_id" varchar,
	"annex_ref" varchar NOT NULL,
	"control_title" varchar NOT NULL,
	"control_description" text,
	"theme" varchar,
	"applicable" boolean DEFAULT true,
	"exclusion_justification" text,
	"implementation_status" varchar DEFAULT 'not_started',
	"implementation_evidence" text,
	"linked_control_ids" text[],
	"linked_evidence_ids" text[],
	"responsible_party" varchar,
	"last_assessed_at" timestamp,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "statement_of_applicability" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"name" varchar NOT NULL,
	"version" varchar DEFAULT '1.0',
	"framework" varchar DEFAULT 'ISO 27001:2022' NOT NULL,
	"scope" text,
	"status" varchar DEFAULT 'draft',
	"approved_by" varchar,
	"approved_at" timestamp,
	"effective_date" timestamp,
	"next_review_date" timestamp,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "agent_workload" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"user_id" varchar(255) NOT NULL,
	"org_profile_id" varchar(255),
	"user_name" varchar(255),
	"user_role" varchar(100),
	"open_tasks" integer DEFAULT 0,
	"active_incidents" integer DEFAULT 0,
	"pending_dsars" integer DEFAULT 0,
	"pending_escalations" integer DEFAULT 0,
	"total_workload_score" integer DEFAULT 0,
	"last_assigned_at" timestamp,
	"is_available" boolean DEFAULT true,
	"skills" text[],
	"max_capacity" integer DEFAULT 20,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ai_agent_audit_events" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"agent_id" varchar,
	"event_type" varchar NOT NULL,
	"description" text NOT NULL,
	"input_data" jsonb,
	"output_data" jsonb,
	"data_accessed" text[],
	"risk_score" integer,
	"accountable_user" varchar,
	"review_status" varchar DEFAULT 'pending',
	"timestamp" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "ai_agent_control_mappings" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"agent_id" varchar,
	"framework" varchar NOT NULL,
	"control_id" varchar NOT NULL,
	"control_title" varchar NOT NULL,
	"traditional_requirement" text,
	"agent_implementation" text,
	"implementation_status" varchar DEFAULT 'not_started',
	"evidence_description" text,
	"gap" text,
	"priority" varchar DEFAULT 'medium',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "ai_agents" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"name" varchar NOT NULL,
	"description" text,
	"agent_type" "ai_agent_type" NOT NULL,
	"status" "ai_agent_status" DEFAULT 'active',
	"risk_level" "ai_agent_risk_level" DEFAULT 'medium',
	"access_scope" "ai_agent_access_scope" DEFAULT 'function_specific',
	"vendor" varchar,
	"version" varchar,
	"owner" varchar,
	"department" varchar,
	"data_access_description" text,
	"data_classification" varchar,
	"capabilities" text[],
	"frameworks_mapped" text[],
	"last_assessment_date" timestamp,
	"next_review_date" timestamp,
	"controls_implemented" integer DEFAULT 0,
	"controls_total" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "business_continuity_targets" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"system_name" varchar(255) NOT NULL,
	"system_category" varchar(100),
	"criticality" varchar(20) DEFAULT 'high',
	"rto_hours" integer NOT NULL,
	"rpo_hours" integer NOT NULL,
	"backup_frequency" varchar(50),
	"backup_method" varchar(100),
	"last_backup_at" timestamp,
	"last_restoration_test" timestamp,
	"next_drill_date" timestamp,
	"geographic_redundancy" boolean DEFAULT false,
	"redundancy_locations" text[],
	"status" varchar(20) DEFAULT 'active',
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "cascade_workflow_definitions" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" text,
	"trigger_event_type" varchar(255) NOT NULL,
	"trigger_conditions" jsonb,
	"steps" jsonb NOT NULL,
	"is_active" boolean DEFAULT true,
	"priority" integer DEFAULT 5,
	"created_by" varchar(255),
	"execution_count" integer DEFAULT 0,
	"last_executed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cascade_workflow_executions" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"definition_id" varchar(255) NOT NULL,
	"org_profile_id" varchar(255),
	"trigger_event_id" varchar(255),
	"trigger_event_type" varchar(255) NOT NULL,
	"trigger_payload" jsonb,
	"status" "orchestration_run_status" DEFAULT 'pending' NOT NULL,
	"steps_completed" integer DEFAULT 0,
	"total_steps" integer DEFAULT 0,
	"step_results" jsonb,
	"error_message" text,
	"started_at" timestamp DEFAULT now() NOT NULL,
	"completed_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "cross_portal_activity_feed" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"org_profile_id" varchar(255),
	"portal_source" "activity_feed_portal" NOT NULL,
	"event_type" varchar(255) NOT NULL,
	"severity" "activity_feed_severity" DEFAULT 'info' NOT NULL,
	"actor_id" varchar(255),
	"actor_name" varchar(255),
	"actor_role" varchar(100),
	"action" varchar(255) NOT NULL,
	"description" text NOT NULL,
	"target_entity_type" varchar(100),
	"target_entity_id" varchar(255),
	"target_entity_name" varchar(255),
	"target_portal" "activity_feed_portal",
	"metadata" jsonb,
	"is_read" boolean DEFAULT false,
	"correlation_id" varchar(255),
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "customer_feedback" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"user_id" varchar NOT NULL,
	"type" varchar DEFAULT 'general' NOT NULL,
	"rating" integer,
	"message" text,
	"category" varchar,
	"source" varchar DEFAULT 'general' NOT NULL,
	"reference_id" varchar,
	"status" varchar DEFAULT 'submitted' NOT NULL,
	"admin_response" text,
	"responded_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dependency_inventory" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"name" varchar(255) NOT NULL,
	"version" varchar(100),
	"type" varchar(50) NOT NULL,
	"category" varchar(100),
	"risk_level" varchar(20) DEFAULT 'medium',
	"data_access_level" varchar(20) DEFAULT 'none',
	"has_data_processing_agreement" boolean DEFAULT false,
	"dpa_expires_at" timestamp,
	"vendor_security_assessment" varchar(20),
	"last_security_review" timestamp,
	"next_review_due" timestamp,
	"compliance_certifications" text[],
	"fallback_plan" text,
	"notes" text,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "diagram_edges" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"diagram_id" varchar NOT NULL,
	"source_node_id" varchar NOT NULL,
	"target_node_id" varchar NOT NULL,
	"type" varchar DEFAULT 'default',
	"label" varchar,
	"data" jsonb DEFAULT '{}'::jsonb,
	"animated" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "diagram_nodes" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"diagram_id" varchar NOT NULL,
	"type" varchar NOT NULL,
	"position_x" integer DEFAULT 0 NOT NULL,
	"position_y" integer DEFAULT 0 NOT NULL,
	"width" integer,
	"height" integer,
	"data" jsonb DEFAULT '{}'::jsonb,
	"parent_id" varchar,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "diagrams" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"name" varchar NOT NULL,
	"type" "diagram_type" NOT NULL,
	"description" text,
	"thumbnail" text,
	"is_template" boolean DEFAULT false,
	"metadata" jsonb DEFAULT '{}'::jsonb,
	"created_by" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "integration_health_checks" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"service_name" varchar(255) NOT NULL,
	"service_category" "integration_category" NOT NULL,
	"display_name" varchar(255) NOT NULL,
	"status" "integration_health_status" DEFAULT 'unknown' NOT NULL,
	"latency_ms" integer,
	"last_checked_at" timestamp DEFAULT now() NOT NULL,
	"last_healthy_at" timestamp,
	"error_message" text,
	"error_count" integer DEFAULT 0,
	"consecutive_failures" integer DEFAULT 0,
	"metadata" jsonb,
	"is_enabled" boolean DEFAULT true,
	"check_interval_seconds" integer DEFAULT 300,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "navigation_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar,
	"org_profile_id" varchar,
	"event_type" varchar,
	"path" varchar NOT NULL,
	"duration_ms" integer,
	"metadata" jsonb,
	"occurred_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "page_views" (
	"id" serial PRIMARY KEY NOT NULL,
	"path" text NOT NULL,
	"referrer" text,
	"user_agent" text,
	"timestamp" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "platform_incidents" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar NOT NULL,
	"description" text NOT NULL,
	"status" varchar DEFAULT 'investigating' NOT NULL,
	"impact" varchar DEFAULT 'minor' NOT NULL,
	"affected_services" jsonb DEFAULT '[]'::jsonb,
	"updates" jsonb DEFAULT '[]'::jsonb,
	"started_at" timestamp DEFAULT now() NOT NULL,
	"resolved_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "platform_maintenance" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar NOT NULL,
	"description" text NOT NULL,
	"status" varchar DEFAULT 'scheduled' NOT NULL,
	"affected_services" jsonb DEFAULT '[]'::jsonb,
	"scheduled_start" timestamp NOT NULL,
	"scheduled_end" timestamp NOT NULL,
	"completed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "platform_settings" (
	"id" varchar(50) PRIMARY KEY DEFAULT 'global' NOT NULL,
	"maintenance_mode" boolean DEFAULT false NOT NULL,
	"maintenance_message" text DEFAULT 'The platform is currently undergoing scheduled maintenance. Please check back soon.' NOT NULL,
	"api_rate_limit" integer DEFAULT 1000 NOT NULL,
	"session_timeout" integer DEFAULT 30 NOT NULL,
	"max_concurrent_users" integer DEFAULT 500 NOT NULL,
	"debug_mode" boolean DEFAULT false NOT NULL,
	"log_level" varchar(20) DEFAULT 'info' NOT NULL,
	"backup_frequency" varchar(20) DEFAULT 'daily' NOT NULL,
	"data_retention_days" integer DEFAULT 90 NOT NULL,
	"updated_at" timestamp DEFAULT now(),
	"updated_by" varchar(255)
);
--> statement-breakpoint
CREATE TABLE "platform_status_services" (
	"id" serial PRIMARY KEY NOT NULL,
	"service_name" varchar NOT NULL,
	"service_group" varchar DEFAULT 'core' NOT NULL,
	"status" varchar DEFAULT 'operational' NOT NULL,
	"status_message" text,
	"latency_ms" integer,
	"uptime_percent" varchar DEFAULT '99.99',
	"last_checked_at" timestamp DEFAULT now() NOT NULL,
	"display_order" integer DEFAULT 0,
	"is_public" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pre_flight_check_results" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_id" varchar NOT NULL,
	"framework" varchar,
	"overall_readiness" integer NOT NULL,
	"status" varchar NOT NULL,
	"checks_passed" integer NOT NULL,
	"checks_total" integer NOT NULL,
	"summary" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"run_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "public_scan_results" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"scan_id" varchar NOT NULL,
	"ip_address" varchar,
	"company_domain" varchar,
	"contact_email" varchar,
	"file_name" varchar,
	"file_size" integer,
	"records_scanned" integer DEFAULT 0,
	"emails_found" integer DEFAULT 0,
	"ssn_found" integer DEFAULT 0,
	"credit_cards_found" integer DEFAULT 0,
	"phone_numbers_found" integer DEFAULT 0,
	"addresses_found" integer DEFAULT 0,
	"names_found" integer DEFAULT 0,
	"dob_found" integer DEFAULT 0,
	"ip_addresses_found" integer DEFAULT 0,
	"other_pii_found" integer DEFAULT 0,
	"total_pii_records" integer DEFAULT 0,
	"risk_score" integer,
	"risk_level" varchar,
	"toxic_data_found" boolean DEFAULT false,
	"converted_to_lead" boolean DEFAULT false,
	"demo_requested" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "public_scan_results_scan_id_unique" UNIQUE("scan_id")
);
--> statement-breakpoint
CREATE TABLE "release_note_reads" (
	"id" serial PRIMARY KEY NOT NULL,
	"note_id" integer NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"user_id" varchar NOT NULL,
	"read_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "release_notes" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar NOT NULL,
	"summary" text NOT NULL,
	"content" text NOT NULL,
	"category" varchar DEFAULT 'feature' NOT NULL,
	"version" varchar,
	"tags" jsonb DEFAULT '[]'::jsonb,
	"is_pinned" boolean DEFAULT false NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"released_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scanner_metrics" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"metric_date" date NOT NULL,
	"total_scans" integer DEFAULT 0,
	"unique_companies" integer DEFAULT 0,
	"total_data_scanned" numeric DEFAULT '0',
	"total_pii_found" integer DEFAULT 0,
	"toxic_data_instances" integer DEFAULT 0,
	"leads_generated" integer DEFAULT 0,
	"demos_requested" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "scanner_metrics_metric_date_unique" UNIQUE("metric_date")
);
--> statement-breakpoint
CREATE TABLE "smart_assignment_rules" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" text,
	"entity_type" varchar(100) NOT NULL,
	"strategy" "assignment_strategy" DEFAULT 'least_loaded' NOT NULL,
	"conditions" jsonb,
	"target_roles" text[],
	"priority" integer DEFAULT 5,
	"sla_hours" integer,
	"escalation_hours" integer,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "template_deployments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"user_id" varchar,
	"template_id" varchar NOT NULL,
	"template_name" varchar NOT NULL,
	"template_type" varchar NOT NULL,
	"deployed_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "tenant_data_exports" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"requested_by" varchar NOT NULL,
	"requested_by_role" varchar DEFAULT 'tenant',
	"partner_id" varchar,
	"service_type" varchar,
	"status" "tenant_data_export_status" DEFAULT 'requested' NOT NULL,
	"export_format" varchar DEFAULT 'zip' NOT NULL,
	"categories" jsonb DEFAULT '["policies","controls","evidence","risk_assessments","audit_findings","training_records","dsar_history","vendor_registry","data_inventory","consent_records","capa","bcdr","incidents","privacy_controls","assessments","documents"]'::jsonb,
	"total_records" integer,
	"file_size_bytes" integer,
	"file_checksum" varchar,
	"download_url" text,
	"download_count" integer DEFAULT 0,
	"expires_at" timestamp,
	"completed_at" timestamp,
	"downloaded_at" timestamp,
	"error_message" text,
	"manifest" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "workflow_orchestration_runs" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"orchestration_id" varchar(255) NOT NULL,
	"org_profile_id" varchar(255),
	"status" "orchestration_run_status" DEFAULT 'pending' NOT NULL,
	"current_step_order" integer DEFAULT 0,
	"total_steps" integer DEFAULT 0,
	"step_results" jsonb,
	"trigger_data" jsonb,
	"error_message" text,
	"started_at" timestamp DEFAULT now() NOT NULL,
	"completed_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "workflow_orchestration_steps" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"orchestration_id" varchar(255) NOT NULL,
	"step_order" integer NOT NULL,
	"name" varchar(255) NOT NULL,
	"step_type" "orchestration_step_type" NOT NULL,
	"target_portal" "activity_feed_portal",
	"action_type" varchar(255),
	"action_config" jsonb,
	"condition_expression" text,
	"delay_seconds" integer,
	"on_failure" varchar(50) DEFAULT 'stop',
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "workflow_orchestrations" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" text,
	"trigger_type" varchar(255),
	"trigger_conditions" jsonb,
	"is_active" boolean DEFAULT true,
	"is_template" boolean DEFAULT false,
	"version" integer DEFAULT 1,
	"created_by" varchar(255),
	"execution_count" integer DEFAULT 0,
	"last_executed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "content_downloads" (
	"id" varchar(255) PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lead_id" varchar(255),
	"email" varchar(255) NOT NULL,
	"name" varchar(255),
	"company" varchar(255),
	"content_type" varchar(100) NOT NULL,
	"content_slug" varchar(255) NOT NULL,
	"downloaded_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "leads" (
	"id" varchar(255) PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL,
	"company" varchar(255) NOT NULL,
	"role" varchar(255) NOT NULL,
	"source" varchar(100) NOT NULL,
	"status" varchar(50) DEFAULT 'new' NOT NULL,
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "newsletter_subscriptions" (
	"id" varchar(255) PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar(255) NOT NULL,
	"name" varchar(255),
	"company" varchar(255),
	"status" varchar(50) DEFAULT 'active' NOT NULL,
	"source" varchar(100),
	"subscribed_at" timestamp DEFAULT now() NOT NULL,
	"unsubscribed_at" timestamp,
	CONSTRAINT "newsletter_subscriptions_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "scorecard_assessments" (
	"id" varchar(255) PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lead_id" varchar(255) NOT NULL,
	"answers" jsonb NOT NULL,
	"overall_score" integer NOT NULL,
	"category_scores" jsonb NOT NULL,
	"critical_gaps" jsonb NOT NULL,
	"recommendations" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "webinar_registrations" (
	"id" varchar(255) PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lead_id" varchar(255),
	"email" varchar(255) NOT NULL,
	"name" varchar(255) NOT NULL,
	"company" varchar(255),
	"role" varchar(255),
	"webinar_id" varchar(255) NOT NULL,
	"webinar_title" varchar(500) NOT NULL,
	"webinar_date" timestamp NOT NULL,
	"registered_at" timestamp DEFAULT now() NOT NULL,
	"attended_at" timestamp,
	"questions" text
);
--> statement-breakpoint
CREATE TABLE "concentration_risk_assessments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"assessment_name" varchar NOT NULL,
	"assessment_date" timestamp,
	"assessment_scope" varchar,
	"overall_risk_score" integer,
	"overall_risk_level" varchar,
	"findings" jsonb,
	"vendor_concentration" jsonb,
	"geographic_concentration" jsonb,
	"single_points_of_failure" jsonb,
	"mitigation_actions" jsonb,
	"next_review_date" timestamp,
	"assessed_by" varchar,
	"approved_by" varchar,
	"status" varchar DEFAULT 'draft',
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contract_templates" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"template_name" varchar NOT NULL,
	"template_type" varchar,
	"framework" varchar,
	"description" text,
	"version" varchar,
	"clauses" jsonb,
	"responsibility_mapping" jsonb,
	"status" varchar DEFAULT 'draft',
	"created_by" varchar,
	"last_updated_by" varchar,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "custody_arrangements" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"vendor_id" varchar,
	"vendor_name" varchar,
	"asset_name" varchar NOT NULL,
	"asset_type" varchar,
	"description" text,
	"custody_model" varchar,
	"criticality" varchar,
	"data_classification" varchar,
	"key_management_model" varchar,
	"key_storage_location" varchar,
	"last_key_audit_date" timestamp,
	"next_key_audit_date" timestamp,
	"concentration_risk_score" integer,
	"concentration_risk_factors" jsonb,
	"exit_strategy_status" varchar,
	"exit_strategy_document" varchar,
	"exit_transition_timeline" varchar,
	"exit_last_tested_date" timestamp,
	"business_continuity_plan" text,
	"regulatory_framework" varchar,
	"regulatory_article" varchar,
	"regulatory_notes" text,
	"supervisory_authority" varchar,
	"notification_required" boolean DEFAULT false,
	"notification_deadline_days" integer,
	"status" varchar DEFAULT 'active',
	"owner_id" varchar,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "outsourcing_register" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"vendor_id" varchar,
	"vendor_name" varchar,
	"function_name" varchar NOT NULL,
	"function_description" text,
	"function_category" varchar,
	"criticality" varchar,
	"is_critical_or_important" boolean DEFAULT false,
	"regulatory_classification" varchar,
	"sub_outsourcing_allowed" boolean DEFAULT false,
	"sub_outsourcing_details" text,
	"performance_metrics" jsonb,
	"supervisory_notification_required" boolean DEFAULT false,
	"supervisory_notification_date" timestamp,
	"supervisory_authority" varchar,
	"exit_plan_status" varchar,
	"exit_plan_document" varchar,
	"exit_transition_days" integer,
	"business_continuity_plan" text,
	"last_audit_date" timestamp,
	"next_audit_date" timestamp,
	"audit_findings" text,
	"concentration_risk_score" integer,
	"regulatory_framework" varchar,
	"regulatory_article" varchar,
	"regulatory_notes" text,
	"contract_reference" varchar,
	"contract_start_date" timestamp,
	"contract_end_date" timestamp,
	"status" varchar DEFAULT 'active',
	"owner_id" varchar,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "responsibility_matrices" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"title" varchar NOT NULL,
	"description" text,
	"framework" varchar,
	"scope" varchar,
	"parties" jsonb,
	"version" varchar,
	"status" varchar DEFAULT 'draft',
	"approved_by" varchar,
	"approved_at" timestamp,
	"last_reviewed_at" timestamp,
	"next_review_date" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "responsibility_matrix_entries" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"matrix_id" varchar NOT NULL,
	"obligation_ref" varchar,
	"obligation_title" varchar NOT NULL,
	"obligation_description" text,
	"responsible_party" varchar,
	"accountable_party" varchar,
	"consulted_parties" text[],
	"informed_parties" text[],
	"supervisor_party" varchar,
	"evidence_required" text,
	"evidence_link" varchar,
	"implementation_status" varchar DEFAULT 'not_started',
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "incident_records" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"title" varchar(255) NOT NULL,
	"description" text,
	"severity" varchar(20) DEFAULT 'medium' NOT NULL,
	"status" varchar(30) DEFAULT 'detected' NOT NULL,
	"category" varchar(100),
	"affected_systems" text[],
	"detected_at" timestamp DEFAULT now(),
	"contained_at" timestamp,
	"eradicated_at" timestamp,
	"recovered_at" timestamp,
	"closed_at" timestamp,
	"sla_due_at" timestamp,
	"assigned_to" varchar(255),
	"escalation_level" integer DEFAULT 0,
	"is_data_breach" boolean DEFAULT false,
	"breach_notified_at" timestamp,
	"breach_notification_deadline" timestamp,
	"data_subjects_affected" integer,
	"regulatory_body_notified" varchar(255),
	"root_cause" text,
	"lessons_learned" text,
	"preventive_measures" text,
	"post_mortem_completed" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "internal_audits" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"title" varchar(255) NOT NULL,
	"audit_type" varchar(50) DEFAULT 'internal' NOT NULL,
	"scope" text,
	"criteria" text,
	"standard" varchar(100),
	"auditor_name" varchar(255),
	"auditor_role" varchar(100),
	"independence_verified" boolean DEFAULT false,
	"independence_notes" text,
	"planned_start_date" timestamp,
	"planned_end_date" timestamp,
	"actual_start_date" timestamp,
	"actual_end_date" timestamp,
	"status" varchar(30) DEFAULT 'planned',
	"total_findings" integer DEFAULT 0,
	"critical_findings" integer DEFAULT 0,
	"summary" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "physical_security_controls" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"provider" varchar(100) NOT NULL,
	"control_ref" varchar(50),
	"control_title" varchar(255) NOT NULL,
	"iso_control_mapping" varchar(50),
	"responsibility_model" varchar(20) DEFAULT 'provider',
	"evidence_type" varchar(100),
	"evidence_description" text,
	"certification_name" varchar(255),
	"certification_valid_until" timestamp,
	"last_verified_at" timestamp,
	"verification_method" varchar(100),
	"status" varchar(20) DEFAULT 'verified',
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "policy_control_mappings" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"policy_id" varchar(255) NOT NULL,
	"control_id" varchar(255) NOT NULL,
	"mapping_type" varchar(50) DEFAULT 'implements',
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"created_by" varchar(255)
);
--> statement-breakpoint
CREATE TABLE "risk_register" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"title" varchar(255) NOT NULL,
	"description" text,
	"asset_or_process" varchar(255),
	"threat_source" varchar(255),
	"vulnerability" varchar(255),
	"category" varchar(100),
	"likelihood" integer DEFAULT 3 NOT NULL,
	"impact" integer DEFAULT 3 NOT NULL,
	"inherent_risk_score" integer DEFAULT 9 NOT NULL,
	"treatment_option" varchar(20) DEFAULT 'mitigate',
	"treatment_plan" text,
	"treatment_owner" varchar(255),
	"treatment_due_date" timestamp,
	"treatment_status" varchar(30) DEFAULT 'planned',
	"residual_likelihood" integer,
	"residual_impact" integer,
	"residual_risk_score" integer,
	"risk_accepted" boolean DEFAULT false,
	"accepted_by" varchar(255),
	"accepted_at" timestamp,
	"acceptance_criteria" text,
	"iso_control_ref" varchar(50),
	"review_frequency" varchar(50) DEFAULT 'quarterly',
	"last_reviewed_at" timestamp,
	"status" varchar(20) DEFAULT 'open',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "training_completions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"program_id" varchar,
	"user_name" varchar(255) NOT NULL,
	"user_role" varchar(100),
	"user_email" varchar(255),
	"assigned_at" timestamp DEFAULT now(),
	"due_date" timestamp,
	"completed_at" timestamp,
	"score" integer,
	"passed" boolean,
	"certificate_ref" varchar(255),
	"status" varchar(20) DEFAULT 'assigned',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "training_programs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"title" varchar(255) NOT NULL,
	"description" text,
	"category" varchar(100),
	"target_roles" text[],
	"regulatory_requirement" varchar(100),
	"frequency" varchar(50) DEFAULT 'annual',
	"duration_minutes" integer,
	"passing_score" integer,
	"is_required" boolean DEFAULT true,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "anchoring_certificates" (
	"id" serial PRIMARY KEY NOT NULL,
	"certificate_id" varchar(128) NOT NULL,
	"tree_id" integer NOT NULL,
	"proof_id" integer NOT NULL,
	"org_id" varchar(255),
	"document_hash" varchar(128) NOT NULL,
	"document_title" varchar(512),
	"merkle_root" varchar(128) NOT NULL,
	"proof_path" jsonb NOT NULL,
	"chain" varchar(64) NOT NULL,
	"transaction_hash" varchar(128) NOT NULL,
	"block_number" varchar(32) NOT NULL,
	"explorer_url" text NOT NULL,
	"hash_algorithm" varchar(32) DEFAULT 'sha256' NOT NULL,
	"anchored_at" timestamp NOT NULL,
	"issued_at" timestamp DEFAULT now(),
	"verification_url" text,
	"signature" text,
	"signature_algorithm" varchar(32),
	"signing_key_id" varchar(128),
	"block_timestamp" timestamp,
	"timestamp_source" varchar(32) DEFAULT 'server',
	"status" varchar(32) DEFAULT 'confirmed',
	CONSTRAINT "anchoring_certificates_certificate_id_unique" UNIQUE("certificate_id")
);
--> statement-breakpoint
CREATE TABLE "bitcoin_anchors" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_id" varchar(255),
	"anchor_type" varchar(32) DEFAULT 'meta_root' NOT NULL,
	"merkle_root" varchar(128) NOT NULL,
	"meta_merkle_root" varchar(128),
	"meta_proof_path" jsonb,
	"bitcoin_tx_id" varchar(128),
	"bitcoin_block_height" integer,
	"bitcoin_block_hash" varchar(128),
	"bitcoin_block_timestamp" timestamp,
	"op_return_data" varchar(160),
	"anchor_cadence" varchar(32) DEFAULT 'monthly' NOT NULL,
	"leaf_count" integer DEFAULT 0 NOT NULL,
	"status" varchar(32) DEFAULT 'pending' NOT NULL,
	"confirmations" integer DEFAULT 0 NOT NULL,
	"fee_spent_sats" integer,
	"is_simulated" boolean DEFAULT false NOT NULL,
	"signing_mode" varchar(16) DEFAULT 'simulation' NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"confirmed_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "evidence_verification_packages" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_id" varchar(255) NOT NULL,
	"certificate_id" varchar(128) NOT NULL,
	"document_hash" varchar(128) NOT NULL,
	"document_title" varchar(512),
	"document_type" varchar(128),
	"tenant_merkle_root" varchar(128) NOT NULL,
	"tenant_proof_path" jsonb NOT NULL,
	"meta_merkle_root" varchar(128),
	"meta_proof_path" jsonb,
	"bitcoin_anchor_id" integer,
	"bitcoin_tx_id" varchar(128),
	"bitcoin_block_height" integer,
	"verification_status" varchar(32) DEFAULT 'unanchored' NOT NULL,
	"is_simulated" boolean DEFAULT false NOT NULL,
	"package_json" jsonb,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "evidence_verification_packages_certificate_id_unique" UNIQUE("certificate_id")
);
--> statement-breakpoint
CREATE TABLE "merkle_proofs" (
	"id" serial PRIMARY KEY NOT NULL,
	"tree_id" integer NOT NULL,
	"leaf_index" integer NOT NULL,
	"document_hash" varchar(128) NOT NULL,
	"document_title" varchar(512),
	"document_type" varchar(128),
	"proof_path" jsonb NOT NULL,
	"verified" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "merkle_trees" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_id" varchar(255),
	"anchor_id" integer,
	"tree_type" varchar(64) NOT NULL,
	"merkle_root" varchar(128) NOT NULL,
	"leaf_count" integer NOT NULL,
	"tree_depth" integer NOT NULL,
	"hash_algorithm" varchar(32) DEFAULT 'sha256' NOT NULL,
	"chain" varchar(64),
	"transaction_hash" varchar(128),
	"block_number" varchar(32),
	"explorer_url" text,
	"anchored_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "audit_readiness_checks" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar(255) NOT NULL,
	"check_id" varchar(255) NOT NULL,
	"check_name" varchar(500) NOT NULL,
	"check_date" timestamp DEFAULT now(),
	"overall_score" integer,
	"overall_status" varchar(30),
	"clause_scores" jsonb,
	"findings" jsonb,
	"gaps" jsonb,
	"recommendations" jsonb,
	"checked_by" varchar(255),
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "audit_readiness_checks_check_id_unique" UNIQUE("check_id")
);
--> statement-breakpoint
CREATE TABLE "auditor_export_jobs" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar(255) NOT NULL,
	"job_id" varchar(255) NOT NULL,
	"export_type" varchar(50) NOT NULL,
	"status" varchar(30) DEFAULT 'queued',
	"format" varchar(20) DEFAULT 'pdf',
	"included_modules" jsonb,
	"file_url" text,
	"file_size" integer,
	"generated_at" timestamp,
	"expires_at" timestamp,
	"requested_by" varchar(255),
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "auditor_export_jobs_job_id_unique" UNIQUE("job_id")
);
--> statement-breakpoint
CREATE TABLE "blockchain_attestations" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar(255) NOT NULL,
	"source_type" varchar(50) NOT NULL,
	"source_id" varchar(255) NOT NULL,
	"source_title" varchar(500),
	"content_hash" varchar(128) NOT NULL,
	"attestation_hash" varchar(128),
	"network" varchar(50) NOT NULL,
	"transaction_hash" varchar(128),
	"block_number" varchar(32),
	"explorer_url" text,
	"status" varchar(30) DEFAULT 'pending',
	"attested_by" varchar(255),
	"attested_at" timestamp,
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "control_test_schedules" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar(255) NOT NULL,
	"control_test_id" varchar(255),
	"control_name" varchar(500) NOT NULL,
	"frequency" varchar(50) NOT NULL,
	"last_run_at" timestamp,
	"next_run_at" timestamp,
	"is_active" boolean DEFAULT true,
	"automation_type" varchar(100),
	"test_procedure" text,
	"assigned_to" varchar(255),
	"notify_before" integer DEFAULT 7,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "gap_closure_actions" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar(255) NOT NULL,
	"gap_id" varchar(255) NOT NULL,
	"iso_clause" varchar(20) NOT NULL,
	"control_reference" varchar(50),
	"gap_description" text NOT NULL,
	"severity" varchar(20) NOT NULL,
	"status" varchar(30) DEFAULT 'identified',
	"remediation_plan" text,
	"assigned_to" varchar(255),
	"due_date" timestamp,
	"completed_at" timestamp,
	"evidence_ids" jsonb,
	"attestation_id" integer,
	"capa_id" varchar(255),
	"ai_recommendation" text,
	"verified_by" varchar(255),
	"verified_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "auditor_evidence_requests" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar(255) NOT NULL,
	"request_id" varchar(255) NOT NULL,
	"request_number" varchar(50) NOT NULL,
	"requested_by" varchar(255) NOT NULL,
	"iso_clause" varchar(20),
	"control_reference" varchar(50),
	"title" varchar(500) NOT NULL,
	"description" text NOT NULL,
	"priority" varchar(20) DEFAULT 'medium',
	"status" varchar(30) DEFAULT 'open',
	"due_date" timestamp NOT NULL,
	"assigned_to" varchar(255),
	"assigned_at" timestamp,
	"submitted_at" timestamp,
	"closed_at" timestamp,
	"closed_by" varchar(255),
	"rejection_reason" text,
	"sla_days" integer DEFAULT 5,
	"is_overdue" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "auditor_evidence_requests_request_id_unique" UNIQUE("request_id")
);
--> statement-breakpoint
CREATE TABLE "auditor_evidence_responses" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar(255) NOT NULL,
	"request_id" varchar(255) NOT NULL,
	"response_id" varchar(255) NOT NULL,
	"response_type" varchar(30) NOT NULL,
	"title" varchar(500) NOT NULL,
	"description" text,
	"evidence_hash" varchar(128),
	"file_url" text,
	"file_size" integer,
	"submitted_by" varchar(255) NOT NULL,
	"reviewed_by" varchar(255),
	"review_status" varchar(30) DEFAULT 'pending',
	"review_notes" text,
	"chain_entry_id" integer,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "auditor_evidence_responses_response_id_unique" UNIQUE("response_id")
);
--> statement-breakpoint
CREATE TABLE "control_effectiveness_rollups" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar(255) NOT NULL,
	"rollup_id" varchar(255) NOT NULL,
	"control_id" varchar(255) NOT NULL,
	"control_name" varchar(500) NOT NULL,
	"framework" varchar(100) NOT NULL,
	"period_start" timestamp NOT NULL,
	"period_end" timestamp NOT NULL,
	"total_tests" integer DEFAULT 0 NOT NULL,
	"passed_tests" integer DEFAULT 0 NOT NULL,
	"failed_tests" integer DEFAULT 0 NOT NULL,
	"effectiveness_percent" integer,
	"operating_status" varchar(30),
	"sample_size" integer,
	"sample_method" varchar(50),
	"exceptions" jsonb,
	"deviations" jsonb,
	"compensating_controls" jsonb,
	"auditor_notes" text,
	"locked_at" timestamp,
	"locked_by" varchar(255),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "control_effectiveness_rollups_rollup_id_unique" UNIQUE("rollup_id")
);
--> statement-breakpoint
CREATE TABLE "evidence_chain_entries" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar(255) NOT NULL,
	"chain_id" varchar(255) NOT NULL,
	"sequence_number" integer NOT NULL,
	"evidence_type" varchar(50) NOT NULL,
	"source_id" varchar(255) NOT NULL,
	"source_title" varchar(500),
	"content_hash" varchar(128) NOT NULL,
	"previous_hash" varchar(128),
	"chain_hash" varchar(128) NOT NULL,
	"signed_by" varchar(255),
	"signature_hash" varchar(256),
	"anchored_to_blockchain" boolean DEFAULT false,
	"blockchain_tx_hash" varchar(128),
	"anchored_at" timestamp,
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "evidence_integrity_verifications" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar(255) NOT NULL,
	"chain_id" varchar(255) NOT NULL,
	"verification_id" varchar(255) NOT NULL,
	"verified_at" timestamp DEFAULT now(),
	"entries_verified" integer NOT NULL,
	"chain_intact" boolean NOT NULL,
	"broken_at_sequence" integer,
	"verified_by" varchar(255),
	"verification_method" varchar(50),
	"report_hash" varchar(128),
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "evidence_integrity_verifications_verification_id_unique" UNIQUE("verification_id")
);
--> statement-breakpoint
CREATE TABLE "mica_client_funds" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar(255) NOT NULL,
	"fund_type" varchar(100) NOT NULL,
	"custodial_arrangement" varchar(100),
	"segregation_verified" boolean DEFAULT false,
	"last_reconciliation_date" timestamp,
	"reconciliation_frequency" varchar(50) DEFAULT 'daily',
	"insurance_coverage" varchar(255),
	"third_party_custodian" varchar(255),
	"compliance_status" varchar(50) DEFAULT 'compliant',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "mica_market_abuse_monitoring" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar(255) NOT NULL,
	"monitoring_type" varchar(100) NOT NULL,
	"detection_method" varchar(100),
	"alerts_generated" integer DEFAULT 0,
	"alerts_investigated" integer DEFAULT 0,
	"alerts_escalated" integer DEFAULT 0,
	"false_positive_rate" varchar(20),
	"reporting_to_nca" boolean DEFAULT false,
	"last_review_date" timestamp,
	"review_frequency" varchar(50) DEFAULT 'monthly',
	"status" varchar(50) DEFAULT 'active',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "mica_reserve_assets" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar(255) NOT NULL,
	"asset_class" varchar(100) NOT NULL,
	"custodian" varchar(255),
	"valuation_amount" varchar(50),
	"valuation_currency" varchar(10) DEFAULT 'EUR',
	"last_audit_date" timestamp,
	"segregation_status" varchar(50) DEFAULT 'segregated',
	"compliance_status" varchar(50) DEFAULT 'compliant',
	"reporting_frequency" varchar(50) DEFAULT 'quarterly',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "mica_whitepaper_records" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar(255) NOT NULL,
	"asset_name" varchar(255) NOT NULL,
	"asset_type" varchar(100),
	"version" varchar(50),
	"status" varchar(50) DEFAULT 'draft',
	"risk_disclosures" text,
	"technology_description" text,
	"rights_and_obligations" text,
	"issuer_information" text,
	"approved_by" varchar(255),
	"approved_at" timestamp,
	"published_at" timestamp,
	"next_review_date" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "client_onboarding_checklists" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" text NOT NULL,
	"step_id" text NOT NULL,
	"step_title" text NOT NULL,
	"step_description" text,
	"category" text NOT NULL,
	"order_index" integer NOT NULL,
	"status" text DEFAULT 'not_started' NOT NULL,
	"completed_at" timestamp,
	"completed_by" text,
	"automated_action" text,
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "background_checks" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"user_id" varchar,
	"user_name" varchar,
	"user_role" varchar,
	"check_type" varchar NOT NULL,
	"provider" varchar,
	"request_date" timestamp,
	"completion_date" timestamp,
	"status" varchar NOT NULL,
	"result" varchar NOT NULL,
	"components" text[],
	"expiry_date" timestamp,
	"notes" text,
	"verified_by" varchar,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "isms_role_descriptions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"role_title" varchar NOT NULL,
	"role_code" varchar NOT NULL,
	"department" varchar,
	"reports_to" varchar,
	"security_responsibilities" text[],
	"authorities" text[],
	"competence_requirements" text[],
	"accountabilities" text[],
	"iso_clause_refs" text[],
	"soc2_criteria" text[],
	"status" varchar DEFAULT 'active' NOT NULL,
	"approved_by" varchar,
	"approved_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "org_chart_artifacts" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"title" varchar NOT NULL,
	"chart_type" varchar NOT NULL,
	"version" varchar,
	"description" text,
	"chart_data" jsonb NOT NULL,
	"effective_date" timestamp,
	"approved_by" varchar,
	"approved_at" timestamp,
	"status" varchar DEFAULT 'current' NOT NULL,
	"superseded_by" varchar,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "ai_conversations" ADD COLUMN "status" varchar(20) DEFAULT 'active' NOT NULL;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD COLUMN "before_state" jsonb;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD COLUMN "after_state" jsonb;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD COLUMN "integrity_hash" varchar(64);--> statement-breakpoint
ALTER TABLE "audit_logs" ADD COLUMN "previous_hash" varchar(64);--> statement-breakpoint
ALTER TABLE "audit_logs" ADD COLUMN "severity" varchar(20) DEFAULT 'info';--> statement-breakpoint
ALTER TABLE "audit_logs" ADD COLUMN "retention_expires_at" timestamp;--> statement-breakpoint
ALTER TABLE "billing_accounts" ADD COLUMN "paddle_customer_id" varchar(255);--> statement-breakpoint
ALTER TABLE "billing_accounts" ADD COLUMN "paddle_subscription_id" varchar(255);--> statement-breakpoint
ALTER TABLE "billing_accounts" ADD COLUMN "paddle_subscription_status" varchar(50);--> statement-breakpoint
ALTER TABLE "billing_accounts" ADD COLUMN "payment_provider" varchar(50) DEFAULT 'paddle';--> statement-breakpoint
ALTER TABLE "chain_evidence" ADD COLUMN "previous_hash" varchar(128);--> statement-breakpoint
ALTER TABLE "data_inventory" ADD COLUMN "org_profile_id" varchar;--> statement-breakpoint
ALTER TABLE "encryption_keys" ADD COLUMN "org_profile_id" varchar;--> statement-breakpoint
ALTER TABLE "esign_requests" ADD COLUMN "provider" varchar DEFAULT 'internal';--> statement-breakpoint
ALTER TABLE "esign_requests" ADD COLUMN "signnow_document_id" varchar;--> statement-breakpoint
ALTER TABLE "esign_requests" ADD COLUMN "signnow_invite_id" varchar;--> statement-breakpoint
ALTER TABLE "esign_requests" ADD COLUMN "signnow_status" varchar;--> statement-breakpoint
ALTER TABLE "esign_requests" ADD COLUMN "signnow_signed_file_url" text;--> statement-breakpoint
ALTER TABLE "evidence_items" ADD COLUMN "content_hash" varchar(64);--> statement-breakpoint
ALTER TABLE "evidence_items" ADD COLUMN "hash_algorithm" varchar(16) DEFAULT 'sha256';--> statement-breakpoint
ALTER TABLE "evidence_items" ADD COLUMN "attestation_status" varchar(20) DEFAULT 'unattested';--> statement-breakpoint
ALTER TABLE "evidence_items" ADD COLUMN "attested_at" timestamp;--> statement-breakpoint
ALTER TABLE "evidence_items" ADD COLUMN "attestation_tx_hash" varchar(128);--> statement-breakpoint
ALTER TABLE "evidence_items" ADD COLUMN "attestation_network" varchar(50);--> statement-breakpoint
ALTER TABLE "evidence_items" ADD COLUMN "attestation_explorer_url" varchar(500);--> statement-breakpoint
ALTER TABLE "evidence_items" ADD COLUMN "merkle_root" varchar(64);--> statement-breakpoint
ALTER TABLE "evidence_items" ADD COLUMN "previous_hash" varchar(64);--> statement-breakpoint
ALTER TABLE "evidence_items" ADD COLUMN "chain_evidence_id" varchar;--> statement-breakpoint
ALTER TABLE "integrations" ADD COLUMN "org_profile_id" varchar;--> statement-breakpoint
ALTER TABLE "integrations" ADD COLUMN "connector_id" varchar(100);--> statement-breakpoint
ALTER TABLE "integrations" ADD COLUMN "category" varchar(100);--> statement-breakpoint
ALTER TABLE "policies" ADD COLUMN "approved_at" timestamp;--> statement-breakpoint
ALTER TABLE "policies" ADD COLUMN "rejection_reason" text;--> statement-breakpoint
ALTER TABLE "policies" ADD COLUMN "retired_at" timestamp;--> statement-breakpoint
ALTER TABLE "roadmap_tasks" ADD COLUMN "org_profile_id" varchar;--> statement-breakpoint
ALTER TABLE "training_modules" ADD COLUMN "linked_control_ids" text[];--> statement-breakpoint
ALTER TABLE "user_preferences" ADD COLUMN "onboarding_complete" boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE "user_preferences" ADD COLUMN "workflow_orchestrations" jsonb DEFAULT '{"activeWorkflows":[],"completedWorkflows":[]}'::jsonb;--> statement-breakpoint
ALTER TABLE "user_preferences" ADD COLUMN "app_storage_data" jsonb DEFAULT '{}'::jsonb;--> statement-breakpoint
ALTER TABLE "user_sessions" ADD COLUMN "session_token_hash" varchar(128);--> statement-breakpoint
ALTER TABLE "marketplace_subscriptions" ADD CONSTRAINT "marketplace_subscriptions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cookie_scanner_results" ADD CONSTRAINT "cookie_scanner_results_scanner_id_cookie_scanners_id_fk" FOREIGN KEY ("scanner_id") REFERENCES "public"."cookie_scanners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "policy_acknowledgments" ADD CONSTRAINT "policy_acknowledgments_policy_id_policies_id_fk" FOREIGN KEY ("policy_id") REFERENCES "public"."policies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "policy_acknowledgments" ADD CONSTRAINT "policy_acknowledgments_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "policy_acknowledgments" ADD CONSTRAINT "policy_acknowledgments_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ce_credits" ADD CONSTRAINT "ce_credits_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "compliance_checklists" ADD CONSTRAINT "compliance_checklists_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "controlled_substances" ADD CONSTRAINT "controlled_substances_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dea_authorized_personnel" ADD CONSTRAINT "dea_authorized_personnel_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dea_inventory_counts" ADD CONSTRAINT "dea_inventory_counts_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dea_inventory_counts" ADD CONSTRAINT "dea_inventory_counts_snapshot_id_dea_inventory_snapshots_id_fk" FOREIGN KEY ("snapshot_id") REFERENCES "public"."dea_inventory_snapshots"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dea_inventory_snapshots" ADD CONSTRAINT "dea_inventory_snapshots_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dea_reconciliations" ADD CONSTRAINT "dea_reconciliations_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dea_reconciliations" ADD CONSTRAINT "dea_reconciliations_substance_id_controlled_substances_id_fk" FOREIGN KEY ("substance_id") REFERENCES "public"."controlled_substances"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dea_usage_logs" ADD CONSTRAINT "dea_usage_logs_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dea_usage_logs" ADD CONSTRAINT "dea_usage_logs_substance_id_controlled_substances_id_fk" FOREIGN KEY ("substance_id") REFERENCES "public"."controlled_substances"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dea_variance_alerts" ADD CONSTRAINT "dea_variance_alerts_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dea_variance_alerts" ADD CONSTRAINT "dea_variance_alerts_count_id_dea_inventory_counts_id_fk" FOREIGN KEY ("count_id") REFERENCES "public"."dea_inventory_counts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dea_variance_alerts" ADD CONSTRAINT "dea_variance_alerts_snapshot_id_dea_inventory_snapshots_id_fk" FOREIGN KEY ("snapshot_id") REFERENCES "public"."dea_inventory_snapshots"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dea_waste_logs" ADD CONSTRAINT "dea_waste_logs_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dea_waste_logs" ADD CONSTRAINT "dea_waste_logs_substance_id_controlled_substances_id_fk" FOREIGN KEY ("substance_id") REFERENCES "public"."controlled_substances"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "license_renewal_reminders" ADD CONSTRAINT "license_renewal_reminders_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "license_renewal_reminders" ADD CONSTRAINT "license_renewal_reminders_license_id_state_licenses_id_fk" FOREIGN KEY ("license_id") REFERENCES "public"."state_licenses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "osha_annual_summaries" ADD CONSTRAINT "osha_annual_summaries_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "osha_chemicals" ADD CONSTRAINT "osha_chemicals_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "osha_incident_reports" ADD CONSTRAINT "osha_incident_reports_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "osha_incident_reports" ADD CONSTRAINT "osha_incident_reports_injury_log_id_osha_injury_logs_id_fk" FOREIGN KEY ("injury_log_id") REFERENCES "public"."osha_injury_logs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "osha_injury_logs" ADD CONSTRAINT "osha_injury_logs_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "professional_service_clients" ADD CONSTRAINT "professional_service_clients_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "state_licenses" ADD CONSTRAINT "state_licenses_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "osha_ppe_assessments" ADD CONSTRAINT "osha_ppe_assessments_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "osha_radiation_exposure" ADD CONSTRAINT "osha_radiation_exposure_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "osha_safety_programs" ADD CONSTRAINT "osha_safety_programs_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_output_validations" ADD CONSTRAINT "ai_output_validations_generation_id_ai_generation_history_id_fk" FOREIGN KEY ("generation_id") REFERENCES "public"."ai_generation_history"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "asset_register" ADD CONSTRAINT "asset_register_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "capa_register" ADD CONSTRAINT "capa_register_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "communication_register" ADD CONSTRAINT "communication_register_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "competence_matrix" ADD CONSTRAINT "competence_matrix_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "continual_improvement_register" ADD CONSTRAINT "continual_improvement_register_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "control_clause_links" ADD CONSTRAINT "control_clause_links_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "control_effectiveness_tests" ADD CONSTRAINT "control_effectiveness_tests_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "control_monitoring_records" ADD CONSTRAINT "control_monitoring_records_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evidence_snapshots" ADD CONSTRAINT "evidence_snapshots_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "internal_audit_plans" ADD CONSTRAINT "internal_audit_plans_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "management_reviews" ADD CONSTRAINT "management_reviews_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "risk_treatment_plans" ADD CONSTRAINT "risk_treatment_plans_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "soa_control_entries" ADD CONSTRAINT "soa_control_entries_soa_id_statement_of_applicability_id_fk" FOREIGN KEY ("soa_id") REFERENCES "public"."statement_of_applicability"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "soa_control_entries" ADD CONSTRAINT "soa_control_entries_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "statement_of_applicability" ADD CONSTRAINT "statement_of_applicability_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_agent_audit_events" ADD CONSTRAINT "ai_agent_audit_events_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_agent_audit_events" ADD CONSTRAINT "ai_agent_audit_events_agent_id_ai_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "public"."ai_agents"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_agent_control_mappings" ADD CONSTRAINT "ai_agent_control_mappings_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_agent_control_mappings" ADD CONSTRAINT "ai_agent_control_mappings_agent_id_ai_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "public"."ai_agents"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_agents" ADD CONSTRAINT "ai_agents_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "business_continuity_targets" ADD CONSTRAINT "business_continuity_targets_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dependency_inventory" ADD CONSTRAINT "dependency_inventory_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_downloads" ADD CONSTRAINT "content_downloads_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scorecard_assessments" ADD CONSTRAINT "scorecard_assessments_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "webinar_registrations" ADD CONSTRAINT "webinar_registrations_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "concentration_risk_assessments" ADD CONSTRAINT "concentration_risk_assessments_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contract_templates" ADD CONSTRAINT "contract_templates_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "custody_arrangements" ADD CONSTRAINT "custody_arrangements_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "outsourcing_register" ADD CONSTRAINT "outsourcing_register_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "responsibility_matrices" ADD CONSTRAINT "responsibility_matrices_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "responsibility_matrix_entries" ADD CONSTRAINT "responsibility_matrix_entries_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "responsibility_matrix_entries" ADD CONSTRAINT "responsibility_matrix_entries_matrix_id_responsibility_matrices_id_fk" FOREIGN KEY ("matrix_id") REFERENCES "public"."responsibility_matrices"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incident_records" ADD CONSTRAINT "incident_records_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "internal_audits" ADD CONSTRAINT "internal_audits_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "physical_security_controls" ADD CONSTRAINT "physical_security_controls_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "policy_control_mappings" ADD CONSTRAINT "policy_control_mappings_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "risk_register" ADD CONSTRAINT "risk_register_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "training_completions" ADD CONSTRAINT "training_completions_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "training_completions" ADD CONSTRAINT "training_completions_program_id_training_programs_id_fk" FOREIGN KEY ("program_id") REFERENCES "public"."training_programs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "training_programs" ADD CONSTRAINT "training_programs_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "background_checks" ADD CONSTRAINT "background_checks_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "isms_role_descriptions" ADD CONSTRAINT "isms_role_descriptions_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "org_chart_artifacts" ADD CONSTRAINT "org_chart_artifacts_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "demo_access_links_org_profile_id_idx" ON "demo_access_links" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "email_nurture_email_lead_magnet_idx" ON "email_nurture_subscriptions" USING btree ("email","lead_magnet");--> statement-breakpoint
CREATE INDEX "marketplace_subs_user_id_idx" ON "marketplace_subscriptions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "marketplace_subs_aws_customer_idx" ON "marketplace_subscriptions" USING btree ("aws_customer_identifier");--> statement-breakpoint
CREATE INDEX "cookie_scanner_results_scanner_idx" ON "cookie_scanner_results" USING btree ("scanner_id");--> statement-breakpoint
CREATE INDEX "data_redaction_logs_org_idx" ON "data_redaction_logs" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "data_redaction_profiles_org_idx" ON "data_redaction_profiles" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "policy_ack_policy_id_idx" ON "policy_acknowledgments" USING btree ("policy_id");--> statement-breakpoint
CREATE INDEX "policy_ack_user_id_idx" ON "policy_acknowledgments" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "policy_ack_org_id_idx" ON "policy_acknowledgments" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "ce_credits_org_profile_id_idx" ON "ce_credits" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "ce_credits_staff_id_idx" ON "ce_credits" USING btree ("staff_id");--> statement-breakpoint
CREATE INDEX "ce_credits_completed_date_idx" ON "ce_credits" USING btree ("completed_date");--> statement-breakpoint
CREATE INDEX "compliance_checklists_org_profile_id_idx" ON "compliance_checklists" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "compliance_checklists_date_idx" ON "compliance_checklists" USING btree ("checklist_date");--> statement-breakpoint
CREATE INDEX "compliance_checklists_status_idx" ON "compliance_checklists" USING btree ("status");--> statement-breakpoint
CREATE INDEX "controlled_substances_org_profile_id_idx" ON "controlled_substances" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "controlled_substances_schedule_idx" ON "controlled_substances" USING btree ("schedule");--> statement-breakpoint
CREATE INDEX "controlled_substances_status_idx" ON "controlled_substances" USING btree ("status");--> statement-breakpoint
CREATE INDEX "controlled_substances_container_id_idx" ON "controlled_substances" USING btree ("container_id");--> statement-breakpoint
CREATE INDEX "dea_authorized_personnel_org_profile_id_idx" ON "dea_authorized_personnel" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "dea_authorized_personnel_status_idx" ON "dea_authorized_personnel" USING btree ("status");--> statement-breakpoint
CREATE INDEX "dea_inventory_counts_org_profile_id_idx" ON "dea_inventory_counts" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "dea_inventory_counts_snapshot_id_idx" ON "dea_inventory_counts" USING btree ("snapshot_id");--> statement-breakpoint
CREATE INDEX "dea_inventory_counts_substance_id_idx" ON "dea_inventory_counts" USING btree ("substance_id");--> statement-breakpoint
CREATE INDEX "dea_inventory_snapshots_org_profile_id_idx" ON "dea_inventory_snapshots" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "dea_inventory_snapshots_date_idx" ON "dea_inventory_snapshots" USING btree ("snapshot_date");--> statement-breakpoint
CREATE INDEX "dea_inventory_snapshots_status_idx" ON "dea_inventory_snapshots" USING btree ("status");--> statement-breakpoint
CREATE INDEX "dea_reconciliations_org_profile_id_idx" ON "dea_reconciliations" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "dea_reconciliations_date_idx" ON "dea_reconciliations" USING btree ("reconciliation_date");--> statement-breakpoint
CREATE INDEX "dea_reconciliations_status_idx" ON "dea_reconciliations" USING btree ("status");--> statement-breakpoint
CREATE INDEX "dea_usage_logs_org_profile_id_idx" ON "dea_usage_logs" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "dea_usage_logs_substance_id_idx" ON "dea_usage_logs" USING btree ("substance_id");--> statement-breakpoint
CREATE INDEX "dea_usage_logs_timestamp_idx" ON "dea_usage_logs" USING btree ("timestamp");--> statement-breakpoint
CREATE INDEX "dea_usage_logs_veterinarian_idx" ON "dea_usage_logs" USING btree ("veterinarian");--> statement-breakpoint
CREATE INDEX "dea_variance_alerts_org_profile_id_idx" ON "dea_variance_alerts" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "dea_variance_alerts_severity_idx" ON "dea_variance_alerts" USING btree ("severity");--> statement-breakpoint
CREATE INDEX "dea_variance_alerts_resolved_idx" ON "dea_variance_alerts" USING btree ("resolved");--> statement-breakpoint
CREATE INDEX "dea_waste_logs_org_profile_id_idx" ON "dea_waste_logs" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "dea_waste_logs_substance_id_idx" ON "dea_waste_logs" USING btree ("substance_id");--> statement-breakpoint
CREATE INDEX "dea_waste_logs_timestamp_idx" ON "dea_waste_logs" USING btree ("timestamp");--> statement-breakpoint
CREATE INDEX "license_renewal_reminders_org_profile_id_idx" ON "license_renewal_reminders" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "license_renewal_reminders_license_id_idx" ON "license_renewal_reminders" USING btree ("license_id");--> statement-breakpoint
CREATE INDEX "license_renewal_reminders_date_idx" ON "license_renewal_reminders" USING btree ("reminder_date");--> statement-breakpoint
CREATE INDEX "osha_annual_summaries_org_profile_id_idx" ON "osha_annual_summaries" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "osha_annual_summaries_year_idx" ON "osha_annual_summaries" USING btree ("year");--> statement-breakpoint
CREATE INDEX "osha_chemicals_org_profile_id_idx" ON "osha_chemicals" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "osha_chemicals_product_name_idx" ON "osha_chemicals" USING btree ("product_name");--> statement-breakpoint
CREATE INDEX "osha_chemicals_status_idx" ON "osha_chemicals" USING btree ("status");--> statement-breakpoint
CREATE INDEX "osha_incident_reports_org_profile_id_idx" ON "osha_incident_reports" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "osha_incident_reports_injury_log_id_idx" ON "osha_incident_reports" USING btree ("injury_log_id");--> statement-breakpoint
CREATE INDEX "osha_incident_reports_case_number_idx" ON "osha_incident_reports" USING btree ("case_number");--> statement-breakpoint
CREATE INDEX "osha_injury_logs_org_profile_id_idx" ON "osha_injury_logs" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "osha_injury_logs_date_idx" ON "osha_injury_logs" USING btree ("date_of_injury");--> statement-breakpoint
CREATE INDEX "osha_injury_logs_case_number_idx" ON "osha_injury_logs" USING btree ("case_number");--> statement-breakpoint
CREATE INDEX "professional_service_clients_org_profile_id_idx" ON "professional_service_clients" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "professional_service_clients_status_idx" ON "professional_service_clients" USING btree ("status");--> statement-breakpoint
CREATE INDEX "professional_service_clients_vcpr_expiration_idx" ON "professional_service_clients" USING btree ("vcpr_expiration_date");--> statement-breakpoint
CREATE INDEX "idx_saml_connections_org_id" ON "saml_connections" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_saml_connections_enabled" ON "saml_connections" USING btree ("enabled");--> statement-breakpoint
CREATE INDEX "security_scan_results_type_idx" ON "security_scan_results" USING btree ("scan_type");--> statement-breakpoint
CREATE INDEX "security_scan_results_status_idx" ON "security_scan_results" USING btree ("status");--> statement-breakpoint
CREATE INDEX "security_scan_results_created_idx" ON "security_scan_results" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "state_licenses_org_profile_id_idx" ON "state_licenses" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "state_licenses_staff_id_idx" ON "state_licenses" USING btree ("staff_id");--> statement-breakpoint
CREATE INDEX "state_licenses_status_idx" ON "state_licenses" USING btree ("status");--> statement-breakpoint
CREATE INDEX "state_licenses_expiration_date_idx" ON "state_licenses" USING btree ("expiration_date");--> statement-breakpoint
CREATE INDEX "osha_ppe_assessments_org_profile_id_idx" ON "osha_ppe_assessments" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "osha_ppe_assessments_work_area_idx" ON "osha_ppe_assessments" USING btree ("work_area");--> statement-breakpoint
CREATE INDEX "osha_ppe_assessments_status_idx" ON "osha_ppe_assessments" USING btree ("status");--> statement-breakpoint
CREATE INDEX "osha_radiation_exposure_org_profile_id_idx" ON "osha_radiation_exposure" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "osha_radiation_exposure_employee_id_idx" ON "osha_radiation_exposure" USING btree ("employee_id");--> statement-breakpoint
CREATE INDEX "osha_radiation_exposure_period_end_idx" ON "osha_radiation_exposure" USING btree ("period_end_date");--> statement-breakpoint
CREATE INDEX "osha_safety_programs_org_profile_id_idx" ON "osha_safety_programs" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "osha_safety_programs_type_idx" ON "osha_safety_programs" USING btree ("program_type");--> statement-breakpoint
CREATE INDEX "osha_safety_programs_status_idx" ON "osha_safety_programs" USING btree ("status");--> statement-breakpoint
CREATE INDEX "magic_link_tokens_hash_idx" ON "magic_link_tokens" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX "magic_link_tokens_email_idx" ON "magic_link_tokens" USING btree ("email");--> statement-breakpoint
CREATE INDEX "magic_link_tokens_expires_idx" ON "magic_link_tokens" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "ai_validation_service_idx" ON "ai_output_validations" USING btree ("ai_service");--> statement-breakpoint
CREATE INDEX "ai_validation_status_idx" ON "ai_output_validations" USING btree ("validation_status");--> statement-breakpoint
CREATE INDEX "ai_validation_org_idx" ON "ai_output_validations" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "ai_validation_created_idx" ON "ai_output_validations" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "ai_validation_generation_idx" ON "ai_output_validations" USING btree ("generation_id");--> statement-breakpoint
CREATE INDEX "paddle_webhook_events_paddle_event_id_idx" ON "paddle_webhook_events" USING btree ("paddle_event_id");--> statement-breakpoint
CREATE INDEX "paddle_webhook_events_event_type_idx" ON "paddle_webhook_events" USING btree ("event_type");--> statement-breakpoint
CREATE INDEX "asset_reg_org_profile_id_idx" ON "asset_register" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "asset_reg_type_idx" ON "asset_register" USING btree ("asset_type");--> statement-breakpoint
CREATE INDEX "asset_reg_classification_idx" ON "asset_register" USING btree ("classification");--> statement-breakpoint
CREATE INDEX "asset_reg_status_idx" ON "asset_register" USING btree ("lifecycle_status");--> statement-breakpoint
CREATE INDEX "capa_org_profile_id_idx" ON "capa_register" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "capa_status_idx" ON "capa_register" USING btree ("status");--> statement-breakpoint
CREATE INDEX "capa_type_idx" ON "capa_register" USING btree ("type");--> statement-breakpoint
CREATE INDEX "capa_priority_idx" ON "capa_register" USING btree ("priority");--> statement-breakpoint
CREATE INDEX "comreg_org_profile_id_idx" ON "communication_register" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "comreg_status_idx" ON "communication_register" USING btree ("status");--> statement-breakpoint
CREATE INDEX "comreg_purpose_idx" ON "communication_register" USING btree ("purpose");--> statement-breakpoint
CREATE INDEX "cm_org_profile_id_idx" ON "competence_matrix" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "cm_role_idx" ON "competence_matrix" USING btree ("role");--> statement-breakpoint
CREATE INDEX "ci_org_profile_id_idx" ON "continual_improvement_register" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "ci_status_idx" ON "continual_improvement_register" USING btree ("status");--> statement-breakpoint
CREATE INDEX "ci_source_type_idx" ON "continual_improvement_register" USING btree ("source_type");--> statement-breakpoint
CREATE INDEX "ccl_org_profile_id_idx" ON "control_clause_links" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "ccl_control_id_idx" ON "control_clause_links" USING btree ("control_id");--> statement-breakpoint
CREATE INDEX "ccl_clause_id_idx" ON "control_clause_links" USING btree ("clause_id");--> statement-breakpoint
CREATE INDEX "cet_org_profile_id_idx" ON "control_effectiveness_tests" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "cet_control_id_idx" ON "control_effectiveness_tests" USING btree ("control_id");--> statement-breakpoint
CREATE INDEX "cet_result_idx" ON "control_effectiveness_tests" USING btree ("result");--> statement-breakpoint
CREATE INDEX "cet_status_idx" ON "control_effectiveness_tests" USING btree ("status");--> statement-breakpoint
CREATE INDEX "cet_test_date_idx" ON "control_effectiveness_tests" USING btree ("test_date");--> statement-breakpoint
CREATE INDEX "cmr_org_profile_id_idx" ON "control_monitoring_records" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "cmr_control_id_idx" ON "control_monitoring_records" USING btree ("control_id");--> statement-breakpoint
CREATE INDEX "cmr_status_idx" ON "control_monitoring_records" USING btree ("status");--> statement-breakpoint
CREATE INDEX "cmr_category_idx" ON "control_monitoring_records" USING btree ("metric_category");--> statement-breakpoint
CREATE INDEX "es_org_profile_id_idx" ON "evidence_snapshots" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "es_snapshot_date_idx" ON "evidence_snapshots" USING btree ("snapshot_date");--> statement-breakpoint
CREATE INDEX "es_control_id_idx" ON "evidence_snapshots" USING btree ("control_id");--> statement-breakpoint
CREATE INDEX "iap_org_profile_id_idx" ON "internal_audit_plans" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "iap_status_idx" ON "internal_audit_plans" USING btree ("status");--> statement-breakpoint
CREATE INDEX "iap_year_idx" ON "internal_audit_plans" USING btree ("audit_year");--> statement-breakpoint
CREATE INDEX "iso_clause_standard_idx" ON "iso_clause_mapping" USING btree ("standard");--> statement-breakpoint
CREATE INDEX "iso_clause_clause_id_idx" ON "iso_clause_mapping" USING btree ("clause_id");--> statement-breakpoint
CREATE INDEX "mgmt_review_org_profile_id_idx" ON "management_reviews" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "mgmt_review_status_idx" ON "management_reviews" USING btree ("status");--> statement-breakpoint
CREATE INDEX "mgmt_review_date_idx" ON "management_reviews" USING btree ("review_date");--> statement-breakpoint
CREATE INDEX "rtp_org_profile_id_idx" ON "risk_treatment_plans" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "rtp_status_idx" ON "risk_treatment_plans" USING btree ("status");--> statement-breakpoint
CREATE INDEX "rtp_risk_id_idx" ON "risk_treatment_plans" USING btree ("risk_id");--> statement-breakpoint
CREATE INDEX "soa_entries_soa_id_idx" ON "soa_control_entries" USING btree ("soa_id");--> statement-breakpoint
CREATE INDEX "soa_entries_org_profile_id_idx" ON "soa_control_entries" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "soa_entries_annex_ref_idx" ON "soa_control_entries" USING btree ("annex_ref");--> statement-breakpoint
CREATE INDEX "soa_org_profile_id_idx" ON "statement_of_applicability" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "soa_status_idx" ON "statement_of_applicability" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_workload_user" ON "agent_workload" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_workload_org" ON "agent_workload" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_workload_score" ON "agent_workload" USING btree ("total_workload_score");--> statement-breakpoint
CREATE INDEX "idx_workload_available" ON "agent_workload" USING btree ("is_available");--> statement-breakpoint
CREATE INDEX "idx_ai_agent_audit_events_org_profile_id" ON "ai_agent_audit_events" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_ai_agent_audit_events_agent_id" ON "ai_agent_audit_events" USING btree ("agent_id");--> statement-breakpoint
CREATE INDEX "idx_ai_agent_audit_events_event_type" ON "ai_agent_audit_events" USING btree ("event_type");--> statement-breakpoint
CREATE INDEX "idx_ai_agent_control_mappings_org_profile_id" ON "ai_agent_control_mappings" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_ai_agent_control_mappings_agent_id" ON "ai_agent_control_mappings" USING btree ("agent_id");--> statement-breakpoint
CREATE INDEX "idx_ai_agent_control_mappings_framework" ON "ai_agent_control_mappings" USING btree ("framework");--> statement-breakpoint
CREATE INDEX "idx_ai_agents_org_profile_id" ON "ai_agents" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_ai_agents_status" ON "ai_agents" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_ai_agents_risk_level" ON "ai_agents" USING btree ("risk_level");--> statement-breakpoint
CREATE INDEX "bct_org_idx" ON "business_continuity_targets" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "bct_criticality_idx" ON "business_continuity_targets" USING btree ("criticality");--> statement-breakpoint
CREATE INDEX "idx_cascade_def_trigger" ON "cascade_workflow_definitions" USING btree ("trigger_event_type");--> statement-breakpoint
CREATE INDEX "idx_cascade_def_active" ON "cascade_workflow_definitions" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "idx_cascade_exec_def" ON "cascade_workflow_executions" USING btree ("definition_id");--> statement-breakpoint
CREATE INDEX "idx_cascade_exec_org" ON "cascade_workflow_executions" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_cascade_exec_status" ON "cascade_workflow_executions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_activity_feed_org" ON "cross_portal_activity_feed" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_activity_feed_portal" ON "cross_portal_activity_feed" USING btree ("portal_source");--> statement-breakpoint
CREATE INDEX "idx_activity_feed_severity" ON "cross_portal_activity_feed" USING btree ("severity");--> statement-breakpoint
CREATE INDEX "idx_activity_feed_created_at" ON "cross_portal_activity_feed" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "idx_activity_feed_org_portal" ON "cross_portal_activity_feed" USING btree ("org_profile_id","portal_source");--> statement-breakpoint
CREATE INDEX "idx_customer_feedback_org" ON "customer_feedback" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_customer_feedback_type" ON "customer_feedback" USING btree ("type");--> statement-breakpoint
CREATE INDEX "dep_inv_org_idx" ON "dependency_inventory" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "dep_inv_type_idx" ON "dependency_inventory" USING btree ("type");--> statement-breakpoint
CREATE INDEX "dep_inv_risk_idx" ON "dependency_inventory" USING btree ("risk_level");--> statement-breakpoint
CREATE INDEX "diagrams_org_profile_id_idx" ON "diagrams" USING btree ("org_profile_id");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_health_service_name" ON "integration_health_checks" USING btree ("service_name");--> statement-breakpoint
CREATE INDEX "idx_health_category" ON "integration_health_checks" USING btree ("service_category");--> statement-breakpoint
CREATE INDEX "idx_health_status" ON "integration_health_checks" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_navigation_events_org" ON "navigation_events" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_navigation_events_occurred" ON "navigation_events" USING btree ("occurred_at");--> statement-breakpoint
CREATE INDEX "idx_pre_flight_check_results_org_id" ON "pre_flight_check_results" USING btree ("org_id");--> statement-breakpoint
CREATE INDEX "idx_pre_flight_check_results_run_at" ON "pre_flight_check_results" USING btree ("run_at");--> statement-breakpoint
CREATE INDEX "public_scan_results_scan_id_idx" ON "public_scan_results" USING btree ("scan_id");--> statement-breakpoint
CREATE INDEX "public_scan_results_company_domain_idx" ON "public_scan_results" USING btree ("company_domain");--> statement-breakpoint
CREATE INDEX "public_scan_results_created_at_idx" ON "public_scan_results" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "idx_release_note_reads_note_user" ON "release_note_reads" USING btree ("note_id","user_id");--> statement-breakpoint
CREATE INDEX "idx_assignment_entity" ON "smart_assignment_rules" USING btree ("entity_type");--> statement-breakpoint
CREATE INDEX "idx_assignment_active" ON "smart_assignment_rules" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "template_deployments_org_idx" ON "template_deployments" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "template_deployments_template_idx" ON "template_deployments" USING btree ("template_id");--> statement-breakpoint
CREATE INDEX "tde_org_profile_id_idx" ON "tenant_data_exports" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "tde_status_idx" ON "tenant_data_exports" USING btree ("status");--> statement-breakpoint
CREATE INDEX "tde_requested_by_idx" ON "tenant_data_exports" USING btree ("requested_by");--> statement-breakpoint
CREATE INDEX "idx_orch_run_orchestration" ON "workflow_orchestration_runs" USING btree ("orchestration_id");--> statement-breakpoint
CREATE INDEX "idx_orch_run_org" ON "workflow_orchestration_runs" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_orch_run_status" ON "workflow_orchestration_runs" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_orch_step_orchestration" ON "workflow_orchestration_steps" USING btree ("orchestration_id");--> statement-breakpoint
CREATE INDEX "idx_orch_step_order" ON "workflow_orchestration_steps" USING btree ("orchestration_id","step_order");--> statement-breakpoint
CREATE INDEX "idx_orchestration_active" ON "workflow_orchestrations" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "idx_orchestration_template" ON "workflow_orchestrations" USING btree ("is_template");--> statement-breakpoint
CREATE INDEX "concentration_risk_assessments_org_profile_id_idx" ON "concentration_risk_assessments" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "concentration_risk_assessments_org_status_idx" ON "concentration_risk_assessments" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "concentration_risk_assessments_assessment_date_idx" ON "concentration_risk_assessments" USING btree ("assessment_date");--> statement-breakpoint
CREATE INDEX "contract_templates_org_profile_id_idx" ON "contract_templates" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "contract_templates_org_template_type_idx" ON "contract_templates" USING btree ("org_profile_id","template_type");--> statement-breakpoint
CREATE INDEX "contract_templates_framework_idx" ON "contract_templates" USING btree ("framework");--> statement-breakpoint
CREATE INDEX "contract_templates_status_idx" ON "contract_templates" USING btree ("status");--> statement-breakpoint
CREATE INDEX "custody_arrangements_org_profile_id_idx" ON "custody_arrangements" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "custody_arrangements_org_status_idx" ON "custody_arrangements" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "custody_arrangements_criticality_idx" ON "custody_arrangements" USING btree ("criticality");--> statement-breakpoint
CREATE INDEX "custody_arrangements_regulatory_framework_idx" ON "custody_arrangements" USING btree ("regulatory_framework");--> statement-breakpoint
CREATE INDEX "outsourcing_register_org_profile_id_idx" ON "outsourcing_register" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "outsourcing_register_org_status_idx" ON "outsourcing_register" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "outsourcing_register_criticality_idx" ON "outsourcing_register" USING btree ("criticality");--> statement-breakpoint
CREATE INDEX "outsourcing_register_regulatory_framework_idx" ON "outsourcing_register" USING btree ("regulatory_framework");--> statement-breakpoint
CREATE INDEX "responsibility_matrices_org_profile_id_idx" ON "responsibility_matrices" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "responsibility_matrices_org_framework_idx" ON "responsibility_matrices" USING btree ("org_profile_id","framework");--> statement-breakpoint
CREATE INDEX "responsibility_matrices_status_idx" ON "responsibility_matrices" USING btree ("status");--> statement-breakpoint
CREATE INDEX "responsibility_matrix_entries_org_profile_id_idx" ON "responsibility_matrix_entries" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "responsibility_matrix_entries_matrix_id_idx" ON "responsibility_matrix_entries" USING btree ("matrix_id");--> statement-breakpoint
CREATE INDEX "responsibility_matrix_entries_impl_status_idx" ON "responsibility_matrix_entries" USING btree ("implementation_status");--> statement-breakpoint
CREATE INDEX "ir_org_idx" ON "incident_records" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "ir_severity_idx" ON "incident_records" USING btree ("severity");--> statement-breakpoint
CREATE INDEX "ir_status_idx" ON "incident_records" USING btree ("status");--> statement-breakpoint
CREATE INDEX "ia_org_idx" ON "internal_audits" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "ia_status_idx" ON "internal_audits" USING btree ("status");--> statement-breakpoint
CREATE INDEX "psc_org_idx" ON "physical_security_controls" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "psc_provider_idx" ON "physical_security_controls" USING btree ("provider");--> statement-breakpoint
CREATE INDEX "pcm_org_idx" ON "policy_control_mappings" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "pcm_policy_idx" ON "policy_control_mappings" USING btree ("policy_id");--> statement-breakpoint
CREATE INDEX "pcm_control_idx" ON "policy_control_mappings" USING btree ("control_id");--> statement-breakpoint
CREATE UNIQUE INDEX "pcm_unique_idx" ON "policy_control_mappings" USING btree ("org_profile_id","policy_id","control_id");--> statement-breakpoint
CREATE INDEX "rr_org_idx" ON "risk_register" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "rr_score_idx" ON "risk_register" USING btree ("inherent_risk_score");--> statement-breakpoint
CREATE INDEX "rr_status_idx" ON "risk_register" USING btree ("status");--> statement-breakpoint
CREATE INDEX "tc_org_idx" ON "training_completions" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "tc_program_idx" ON "training_completions" USING btree ("program_id");--> statement-breakpoint
CREATE INDEX "tc_status_idx" ON "training_completions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "tp_org_idx" ON "training_programs" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "tp_category_idx" ON "training_programs" USING btree ("category");--> statement-breakpoint
CREATE INDEX "background_checks_org_profile_id_idx" ON "background_checks" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "isms_role_descriptions_org_profile_id_idx" ON "isms_role_descriptions" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "org_chart_artifacts_org_profile_id_idx" ON "org_chart_artifacts" USING btree ("org_profile_id");--> statement-breakpoint
ALTER TABLE "data_inventory" ADD CONSTRAINT "data_inventory_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "encryption_keys" ADD CONSTRAINT "encryption_keys_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "integrations" ADD CONSTRAINT "integrations_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "roadmap_tasks" ADD CONSTRAINT "roadmap_tasks_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "aggregated_wallet_scores_org_profile_id_idx" ON "aggregated_wallet_scores" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "ai_conversations_status_idx" ON "ai_conversations" USING btree ("status");--> statement-breakpoint
CREATE INDEX "analytics_providers_org_profile_id_idx" ON "analytics_providers" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "automated_evidence_org_profile_id_idx" ON "automated_evidence" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "automation_audit_logs_org_profile_id_idx" ON "automation_audit_logs" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "casp_fit_proper_org_profile_id_idx" ON "casp_fit_proper" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "casp_licenses_org_profile_id_idx" ON "casp_licenses" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "consortium_membership_org_profile_id_idx" ON "consortium_membership" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "copilot_conversations_org_profile_id_idx" ON "copilot_conversations" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "copilot_recommendations_org_profile_id_idx" ON "copilot_recommendations" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "crypto_tax_reports_org_profile_id_idx" ON "crypto_tax_reports" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "dao_governance_tracked_org_profile_id_idx" ON "dao_governance_tracked" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_data_inventory_org_profile_id" ON "data_inventory" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "defi_protocols_monitored_org_profile_id_idx" ON "defi_protocols_monitored" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "defi_transactions_org_profile_id_idx" ON "defi_transactions" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_encryption_keys_org_profile_id" ON "encryption_keys" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "esign_requests_signnow_doc_idx" ON "esign_requests" USING btree ("signnow_document_id");--> statement-breakpoint
CREATE INDEX "event_subscriptions_org_profile_id_idx" ON "event_subscriptions" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "evidence_collectors_org_profile_id_idx" ON "evidence_collectors" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "evidence_items_content_hash_idx" ON "evidence_items" USING btree ("content_hash");--> statement-breakpoint
CREATE INDEX "idx_incidents_status" ON "incidents" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_incidents_created_at" ON "incidents" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "insider_lists_org_profile_id_idx" ON "insider_lists" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "market_abuse_alerts_org_profile_id_idx" ON "market_abuse_alerts" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "mica_marketing_reviews_org_profile_id_idx" ON "mica_marketing_reviews" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "mica_white_papers_org_profile_id_idx" ON "mica_white_papers" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "multi_chain_networks_org_profile_id_idx" ON "multi_chain_networks" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "nft_collections_monitored_org_profile_id_idx" ON "nft_collections_monitored" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "nft_high_value_transactions_org_profile_id_idx" ON "nft_high_value_transactions" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_notifications_created_at" ON "notifications" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "phishing_simulations_org_profile_id_idx" ON "phishing_simulations" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "regulatory_engagements_org_profile_id_idx" ON "regulatory_engagements" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "regulatory_liaisons_org_profile_id_idx" ON "regulatory_liaisons" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "regulatory_predictions_org_profile_id_idx" ON "regulatory_predictions" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_roadmap_tasks_org_profile_id" ON "roadmap_tasks" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "sandbox_applications_org_profile_id_idx" ON "sandbox_applications" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "sar_filings_org_profile_id_idx" ON "sar_filings" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "stablecoin_reserves_org_profile_id_idx" ON "stablecoin_reserves" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_training_assignments_target_user_id" ON "training_assignments" USING btree ("target_user_id");--> statement-breakpoint
CREATE INDEX "travel_rule_protocol_stats_org_profile_id_idx" ON "travel_rule_protocol_stats" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "travel_rule_transfers_org_profile_id_idx" ON "travel_rule_transfers" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "travel_rule_vasp_connections_org_profile_id_idx" ON "travel_rule_vasp_connections" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "user_tax_records_org_profile_id_idx" ON "user_tax_records" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "users_org_profile_id_idx" ON "users" USING btree ("org_profile_id");