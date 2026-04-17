-- Migration: Create AI Template Management Tables
-- Description: Creates tables for AI prompt templates, generation history, and feedback
-- Date: 2026-01-06
-- Phase: 3, Sprint 1

-- =============================================================================
-- ENUMS
-- =============================================================================

-- AI Service Types
CREATE TYPE ai_service_type AS ENUM (
  'policy_suggestion',
  'control_implementation_guidance',
  'control_assessment',
  'compliance_narrative',
  'policy_autofill',
  'control_suggestions',
  'policy_gap_analysis',
  'risk_analysis',
  'framework_mapping',
  'gap_analysis',
  'evidence_generation',
  'risk_prediction'
);

-- AI Content Types
CREATE TYPE ai_content_type AS ENUM (
  'policy',
  'control',
  'assessment',
  'guidance',
  'narrative',
  'mapping',
  'gap_report',
  'evidence',
  'recommendation'
);

-- Feedback Status
CREATE TYPE ai_feedback_status AS ENUM (
  'pending',
  'reviewed',
  'actioned',
  'dismissed'
);

-- Prompt Template Status
CREATE TYPE prompt_template_status AS ENUM (
  'draft',
  'testing',
  'active',
  'archived',
  'deprecated'
);

-- =============================================================================
-- TABLE: ai_content_feedback
-- =============================================================================
-- Purpose: Collect user feedback on AI-generated content for quality improvement
-- =============================================================================

CREATE TABLE ai_content_feedback (
  id SERIAL PRIMARY KEY,

  -- User & Organization
  user_id VARCHAR REFERENCES users(id) NOT NULL,
  org_profile_id VARCHAR REFERENCES org_profiles(id) NOT NULL,

  -- AI Service Information
  ai_service ai_service_type NOT NULL,
  content_type ai_content_type NOT NULL,
  content_id VARCHAR, -- Reference to generated content (policy ID, control ID, etc.)

  -- Ratings (1-5 scale)
  accuracy_rating INTEGER CHECK (accuracy_rating BETWEEN 1 AND 5),
  usefulness_rating INTEGER CHECK (usefulness_rating BETWEEN 1 AND 5),
  overall_rating INTEGER CHECK (overall_rating BETWEEN 1 AND 5),

  -- Feedback Details
  comment TEXT,
  issues_found TEXT[], -- Array of issue types
  suggestions TEXT,

  -- AI Metadata (for analysis)
  ai_model_version VARCHAR,
  prompt_version VARCHAR,
  was_from_cache BOOLEAN DEFAULT FALSE,
  processing_time_ms INTEGER,
  token_usage INTEGER,
  generation_id INTEGER, -- Link to ai_generation_history

  -- Feedback Management
  status ai_feedback_status DEFAULT 'pending',
  reviewed_by VARCHAR REFERENCES users(id),
  reviewed_at TIMESTAMP,
  review_notes TEXT,
  action_taken TEXT,

  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Indexes for performance
CREATE INDEX ai_feedback_user_idx ON ai_content_feedback(user_id);
CREATE INDEX ai_feedback_org_idx ON ai_content_feedback(org_profile_id);
CREATE INDEX ai_feedback_service_idx ON ai_content_feedback(ai_service);
CREATE INDEX ai_feedback_status_idx ON ai_content_feedback(status);
CREATE INDEX ai_feedback_created_idx ON ai_content_feedback(created_at DESC);
CREATE INDEX ai_feedback_rating_idx ON ai_content_feedback(overall_rating);

-- =============================================================================
-- TABLE: ai_prompt_templates
-- =============================================================================
-- Purpose: Store versioned prompt templates for A/B testing and quality improvement
-- =============================================================================

CREATE TABLE ai_prompt_templates (
  id SERIAL PRIMARY KEY,

  -- Template Identity
  template_name VARCHAR NOT NULL,
  version VARCHAR NOT NULL,
  version_hash VARCHAR NOT NULL, -- SHA256 hash for integrity

  -- Template Content
  system_prompt TEXT NOT NULL,
  user_prompt_template TEXT NOT NULL,
  temperature NUMERIC DEFAULT 0.7,
  max_tokens INTEGER DEFAULT 4000,
  model_name VARCHAR DEFAULT 'gpt-4o-2024-08-06',

  -- Metadata
  description TEXT,
  author VARCHAR REFERENCES users(id),
  change_notes TEXT,
  previous_version VARCHAR,

  -- A/B Testing
  status prompt_template_status DEFAULT 'draft',
  traffic_percentage INTEGER DEFAULT 0 CHECK (traffic_percentage BETWEEN 0 AND 100),
  test_start_date TIMESTAMP,
  test_end_date TIMESTAMP,

  -- Performance Metrics (denormalized)
  total_usages INTEGER DEFAULT 0,
  average_rating NUMERIC,
  average_cost NUMERIC,
  average_latency_ms INTEGER,

  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW() NOT NULL,
  activated_at TIMESTAMP,
  deprecated_at TIMESTAMP,

  -- Constraints
  CONSTRAINT unique_template_name_version UNIQUE (template_name, version)
);

-- Indexes
CREATE INDEX prompt_template_name_idx ON ai_prompt_templates(template_name);
CREATE INDEX prompt_version_idx ON ai_prompt_templates(version);
CREATE INDEX prompt_status_idx ON ai_prompt_templates(status);
CREATE INDEX prompt_hash_idx ON ai_prompt_templates(version_hash);

-- =============================================================================
-- TABLE: ai_prompt_variables
-- =============================================================================
-- Purpose: Metadata about variables used in prompt templates
-- =============================================================================

CREATE TABLE ai_prompt_variables (
  id SERIAL PRIMARY KEY,
  template_id INTEGER REFERENCES ai_prompt_templates(id) NOT NULL,
  variable_name VARCHAR NOT NULL,
  variable_type VARCHAR NOT NULL, -- "string", "number", "array", "object"
  required BOOLEAN DEFAULT TRUE,
  default_value TEXT,
  description TEXT,
  example_value TEXT
);

CREATE INDEX prompt_var_template_idx ON ai_prompt_variables(template_id);

-- =============================================================================
-- TABLE: ai_generation_history
-- =============================================================================
-- Purpose: Track every AI generation for cost analysis, debugging, and A/B testing
-- =============================================================================

CREATE TABLE ai_generation_history (
  id SERIAL PRIMARY KEY,

  -- Generation Context
  template_id INTEGER REFERENCES ai_prompt_templates(id),
  template_name VARCHAR NOT NULL,
  template_version VARCHAR NOT NULL,

  -- Content Reference
  content_type VARCHAR NOT NULL,
  content_id VARCHAR,

  -- Organization Context
  user_id VARCHAR REFERENCES users(id) NOT NULL,
  org_profile_id VARCHAR REFERENCES org_profiles(id) NOT NULL,

  -- Generation Metadata
  model_name VARCHAR NOT NULL,
  was_from_cache BOOLEAN DEFAULT FALSE,
  prompt_tokens INTEGER,
  completion_tokens INTEGER,
  total_tokens INTEGER,
  cost_usd NUMERIC(10, 6), -- Cost in USD (6 decimal places)
  latency_ms INTEGER,

  -- Input/Output (for analysis)
  input_variables JSONB,
  output_sample TEXT, -- First 500 chars

  -- Feedback Link
  feedback_id INTEGER REFERENCES ai_content_feedback(id),

  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Indexes for performance
CREATE INDEX gen_history_template_idx ON ai_generation_history(template_id);
CREATE INDEX gen_history_template_name_idx ON ai_generation_history(template_name);
CREATE INDEX gen_history_content_idx ON ai_generation_history(content_id);
CREATE INDEX gen_history_user_idx ON ai_generation_history(user_id);
CREATE INDEX gen_history_org_idx ON ai_generation_history(org_profile_id);
CREATE INDEX gen_history_created_idx ON ai_generation_history(created_at DESC);
CREATE INDEX gen_history_cache_idx ON ai_generation_history(was_from_cache);

-- =============================================================================
-- MATERIALIZED VIEW: ai_quality_dashboard
-- =============================================================================
-- Purpose: Pre-aggregated metrics for quality monitoring dashboard
-- Refresh: Daily at 2am UTC via cron
-- =============================================================================

CREATE MATERIALIZED VIEW ai_quality_dashboard AS
SELECT
  g.template_name,
  g.template_version,
  DATE(g.created_at) as date,
  COUNT(*) as total_generations,
  AVG(f.overall_rating) as avg_rating,
  AVG(CASE WHEN f.overall_rating >= 4 THEN 1 ELSE 0 END) * 100 as positive_feedback_rate,
  AVG(CASE WHEN f.overall_rating <= 2 THEN 1 ELSE 0 END) * 100 as negative_feedback_rate,
  AVG(CASE WHEN g.was_from_cache THEN 1 ELSE 0 END) * 100 as cache_hit_rate,
  SUM(g.cost_usd) as total_cost,
  AVG(g.cost_usd) as avg_cost,
  AVG(g.latency_ms) as avg_latency_ms,
  COUNT(f.id) FILTER (WHERE f.issues_found @> ARRAY['too_generic']) as too_generic_count,
  COUNT(f.id) FILTER (WHERE f.issues_found @> ARRAY['missing_details']) as missing_details_count
FROM ai_generation_history g
LEFT JOIN ai_content_feedback f ON g.id = f.generation_id
WHERE g.created_at >= NOW() - INTERVAL '90 days'
GROUP BY g.template_name, g.template_version, DATE(g.created_at);

CREATE INDEX ai_dashboard_template_idx ON ai_quality_dashboard(template_name);
CREATE INDEX ai_dashboard_date_idx ON ai_quality_dashboard(date DESC);

-- =============================================================================
-- FUNCTIONS & TRIGGERS
-- =============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_ai_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER ai_content_feedback_updated_at
  BEFORE UPDATE ON ai_content_feedback
  FOR EACH ROW
  EXECUTE FUNCTION update_ai_updated_at();

CREATE TRIGGER ai_prompt_templates_updated_at
  BEFORE UPDATE ON ai_prompt_templates
  FOR EACH ROW
  EXECUTE FUNCTION update_ai_updated_at();

-- Function to refresh materialized view
CREATE OR REPLACE FUNCTION refresh_ai_quality_dashboard()
RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY ai_quality_dashboard;
END;
$$ LANGUAGE plpgsql;

-- =============================================================================
-- GRANT PERMISSIONS
-- =============================================================================

-- Grant permissions to application role (adjust role name as needed)
GRANT SELECT, INSERT, UPDATE ON ai_content_feedback TO authenticated;
GRANT SELECT ON ai_prompt_templates TO authenticated;
GRANT SELECT, INSERT ON ai_generation_history TO authenticated;
GRANT SELECT ON ai_prompt_variables TO authenticated;
GRANT SELECT ON ai_quality_dashboard TO authenticated;

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- =============================================================================
-- VALIDATION QUERIES
-- =============================================================================

-- Verify tables created
SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename LIKE 'ai_%' ORDER BY tablename;

-- Verify indexes created
SELECT tablename, indexname FROM pg_indexes WHERE schemaname = 'public' AND tablename LIKE 'ai_%' ORDER BY tablename, indexname;

-- Verify enums created
SELECT typname FROM pg_type WHERE typname LIKE 'ai_%' OR typname LIKE 'prompt_%' ORDER BY typname;

-- =============================================================================
-- ROLLBACK SCRIPT (if needed)
-- =============================================================================

-- DROP MATERIALIZED VIEW ai_quality_dashboard;
-- DROP TABLE ai_generation_history CASCADE;
-- DROP TABLE ai_prompt_variables CASCADE;
-- DROP TABLE ai_prompt_templates CASCADE;
-- DROP TABLE ai_content_feedback CASCADE;
-- DROP TYPE prompt_template_status;
-- DROP TYPE ai_feedback_status;
-- DROP TYPE ai_content_type;
-- DROP TYPE ai_service_type;
-- DROP FUNCTION refresh_ai_quality_dashboard();
-- DROP FUNCTION update_ai_updated_at();
