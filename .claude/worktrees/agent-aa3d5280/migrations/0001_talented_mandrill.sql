CREATE TYPE "public"."control_mapping_audit_action" AS ENUM('created', 'imported', 'submitted_for_review', 'reviewed', 'approved', 'rejected', 'auto_approved', 'overridden', 'corrected', 'escalated', 'archived');--> statement-breakpoint
CREATE TYPE "public"."control_mapping_review_decision" AS ENUM('approved', 'rejected', 'needs_revision', 'escalated');--> statement-breakpoint
CREATE TYPE "public"."control_mapping_status" AS ENUM('pending_review', 'approved', 'rejected', 'auto_approved', 'overridden');--> statement-breakpoint
CREATE TABLE "control_mapping_audit_log" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid()::text NOT NULL,
	"mapping_id" varchar(255) NOT NULL,
	"action" "control_mapping_audit_action" NOT NULL,
	"performed_by" integer NOT NULL,
	"performed_by_type" varchar(50) DEFAULT 'user',
	"previous_status" varchar(50),
	"new_status" varchar(50),
	"change_details" jsonb,
	"reason" text,
	"ip_address" varchar(50),
	"user_agent" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "control_mapping_reviews" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid()::text NOT NULL,
	"mapping_id" varchar(255) NOT NULL,
	"reviewer_id" integer NOT NULL,
	"reviewer_credential_id" varchar(255),
	"decision" "control_mapping_review_decision" NOT NULL,
	"review_notes" text NOT NULL,
	"confidence_assessment" integer,
	"suggested_target_framework" varchar(100),
	"suggested_target_control_id" varchar(255),
	"suggested_coverage_level" varchar(50),
	"correction_reasoning" text,
	"is_consensus_review" boolean DEFAULT false,
	"consensus_group_id" varchar(255),
	"review_duration_seconds" integer,
	"reviewed_at" timestamp DEFAULT now(),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "control_mappings" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid()::text NOT NULL,
	"org_profile_id" integer NOT NULL,
	"import_batch_id" varchar(255),
	"source_control_name" text NOT NULL,
	"source_control_description" text NOT NULL,
	"source_control_objective" text,
	"target_framework" varchar(100) NOT NULL,
	"target_framework_version" varchar(50),
	"target_control_id" varchar(255) NOT NULL,
	"target_control_name" text NOT NULL,
	"target_control_description" text,
	"confidence_score" integer NOT NULL,
	"coverage_level" varchar(50) NOT NULL,
	"ai_reasoning" text NOT NULL,
	"detected_industry" varchar(100),
	"gap_analysis" text,
	"status" "control_mapping_status" DEFAULT 'pending_review',
	"requires_review" boolean DEFAULT false,
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "expert_credentials" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid()::text NOT NULL,
	"user_id" integer NOT NULL,
	"credential_type" varchar(100) NOT NULL,
	"credential_number" varchar(255),
	"issuing_organization" varchar(255) NOT NULL,
	"issue_date" date NOT NULL,
	"expiry_date" date,
	"is_active" boolean DEFAULT true,
	"verification_status" varchar(50) DEFAULT 'unverified',
	"verification_date" timestamp,
	"expertise_areas" jsonb,
	"years_of_experience" integer,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "framework_versions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid()::text NOT NULL,
	"framework_code" varchar(100) NOT NULL,
	"framework_name" text NOT NULL,
	"version" varchar(50) NOT NULL,
	"release_date" date NOT NULL,
	"is_licensed" boolean DEFAULT false,
	"license_status" varchar(50) DEFAULT 'unlicensed',
	"license_expiry_date" date,
	"is_current" boolean DEFAULT true,
	"is_supported" boolean DEFAULT true,
	"control_count" integer,
	"official_source" text,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "framework_version_unique" UNIQUE("framework_code","version")
);
--> statement-breakpoint
CREATE TABLE "mapping_validation_config" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid()::text NOT NULL,
	"org_profile_id" integer,
	"auto_approval_confidence_threshold" integer DEFAULT 85,
	"require_review_confidence_threshold" integer DEFAULT 85,
	"require_multiple_reviewers" boolean DEFAULT false,
	"minimum_reviewers_required" integer DEFAULT 1,
	"require_consensus" boolean DEFAULT false,
	"critical_frameworks" jsonb,
	"critical_controls_require_expert_review" boolean DEFAULT true,
	"require_current_versions_only" boolean DEFAULT false,
	"warn_on_staleness_threshold_days" integer DEFAULT 365,
	"require_certified_experts" boolean DEFAULT false,
	"accepted_certifications" jsonb,
	"config_name" varchar(255),
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE INDEX "idx_control_mapping_audit_log_mapping_id" ON "control_mapping_audit_log" USING btree ("mapping_id");--> statement-breakpoint
CREATE INDEX "idx_control_mapping_audit_log_action" ON "control_mapping_audit_log" USING btree ("action");--> statement-breakpoint
CREATE INDEX "idx_control_mapping_audit_log_performed_by" ON "control_mapping_audit_log" USING btree ("performed_by");--> statement-breakpoint
CREATE INDEX "idx_control_mapping_audit_log_created_at" ON "control_mapping_audit_log" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "idx_control_mapping_reviews_mapping_id" ON "control_mapping_reviews" USING btree ("mapping_id");--> statement-breakpoint
CREATE INDEX "idx_control_mapping_reviews_reviewer_id" ON "control_mapping_reviews" USING btree ("reviewer_id");--> statement-breakpoint
CREATE INDEX "idx_control_mapping_reviews_decision" ON "control_mapping_reviews" USING btree ("decision");--> statement-breakpoint
CREATE INDEX "idx_control_mapping_reviews_consensus_group_id" ON "control_mapping_reviews" USING btree ("consensus_group_id");--> statement-breakpoint
CREATE INDEX "idx_control_mappings_org_profile_id" ON "control_mappings" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_control_mappings_import_batch_id" ON "control_mappings" USING btree ("import_batch_id");--> statement-breakpoint
CREATE INDEX "idx_control_mappings_target_framework" ON "control_mappings" USING btree ("target_framework");--> statement-breakpoint
CREATE INDEX "idx_control_mappings_status" ON "control_mappings" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_control_mappings_confidence_score" ON "control_mappings" USING btree ("confidence_score");--> statement-breakpoint
CREATE INDEX "idx_control_mappings_requires_review" ON "control_mappings" USING btree ("requires_review");--> statement-breakpoint
CREATE INDEX "idx_expert_credentials_user_id" ON "expert_credentials" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_expert_credentials_type" ON "expert_credentials" USING btree ("credential_type");--> statement-breakpoint
CREATE INDEX "idx_expert_credentials_is_active" ON "expert_credentials" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "idx_expert_credentials_verification_status" ON "expert_credentials" USING btree ("verification_status");--> statement-breakpoint
CREATE INDEX "idx_framework_versions_code" ON "framework_versions" USING btree ("framework_code");--> statement-breakpoint
CREATE INDEX "idx_framework_versions_is_current" ON "framework_versions" USING btree ("is_current");--> statement-breakpoint
CREATE INDEX "idx_framework_versions_license_status" ON "framework_versions" USING btree ("license_status");--> statement-breakpoint
CREATE INDEX "idx_mapping_validation_config_org_profile_id" ON "mapping_validation_config" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_mapping_validation_config_is_active" ON "mapping_validation_config" USING btree ("is_active");