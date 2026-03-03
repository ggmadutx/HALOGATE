-- Marketing & Lead Generation Tables
-- Created: 2026-01-30
-- Purpose: Capture leads from scorecard, newsletter, content downloads, webinars

-- Leads table (all lead sources)
CREATE TABLE IF NOT EXISTS "leads" (
  "id" VARCHAR(255) PRIMARY KEY DEFAULT gen_random_uuid(),
  "name" VARCHAR(255) NOT NULL,
  "email" VARCHAR(255) NOT NULL,
  "company" VARCHAR(255) NOT NULL,
  "role" VARCHAR(255) NOT NULL,
  "source" VARCHAR(100) NOT NULL, -- scorecard, whitepaper, webinar, demo_request
  "status" VARCHAR(50) NOT NULL DEFAULT 'new', -- new, contacted, qualified, converted, lost
  "metadata" JSONB, -- flexible field for source-specific data
  "created_at" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Scorecard assessments (detailed compliance scorecard results)
CREATE TABLE IF NOT EXISTS "scorecard_assessments" (
  "id" VARCHAR(255) PRIMARY KEY DEFAULT gen_random_uuid(),
  "lead_id" VARCHAR(255) NOT NULL REFERENCES "leads"("id") ON DELETE CASCADE,
  "answers" JSONB NOT NULL, -- full question/answer mapping
  "overall_score" INTEGER NOT NULL,
  "category_scores" JSONB NOT NULL, -- { legal: 75, ict: 60, ... }
  "critical_gaps" JSONB NOT NULL, -- array of gap descriptions
  "recommendations" JSONB NOT NULL, -- array of recommendation strings
  "created_at" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Newsletter subscriptions
CREATE TABLE IF NOT EXISTS "newsletter_subscriptions" (
  "id" VARCHAR(255) PRIMARY KEY DEFAULT gen_random_uuid(),
  "email" VARCHAR(255) NOT NULL UNIQUE,
  "name" VARCHAR(255),
  "company" VARCHAR(255),
  "status" VARCHAR(50) NOT NULL DEFAULT 'active', -- active, unsubscribed
  "source" VARCHAR(100), -- blog, scorecard, homepage
  "subscribed_at" TIMESTAMP NOT NULL DEFAULT NOW(),
  "unsubscribed_at" TIMESTAMP
);

-- Content downloads (whitepapers, guides, checklists)
CREATE TABLE IF NOT EXISTS "content_downloads" (
  "id" VARCHAR(255) PRIMARY KEY DEFAULT gen_random_uuid(),
  "lead_id" VARCHAR(255) REFERENCES "leads"("id") ON DELETE SET NULL,
  "email" VARCHAR(255) NOT NULL,
  "name" VARCHAR(255),
  "company" VARCHAR(255),
  "content_type" VARCHAR(100) NOT NULL, -- whitepaper, checklist, guide, case_study
  "content_slug" VARCHAR(255) NOT NULL, -- mica-implementation-guide, travel-rule-checklist
  "downloaded_at" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Webinar registrations
CREATE TABLE IF NOT EXISTS "webinar_registrations" (
  "id" VARCHAR(255) PRIMARY KEY DEFAULT gen_random_uuid(),
  "lead_id" VARCHAR(255) REFERENCES "leads"("id") ON DELETE SET NULL,
  "email" VARCHAR(255) NOT NULL,
  "name" VARCHAR(255) NOT NULL,
  "company" VARCHAR(255),
  "role" VARCHAR(255),
  "webinar_id" VARCHAR(255) NOT NULL,
  "webinar_title" VARCHAR(500) NOT NULL,
  "webinar_date" TIMESTAMP NOT NULL,
  "registered_at" TIMESTAMP NOT NULL DEFAULT NOW(),
  "attended_at" TIMESTAMP,
  "questions" TEXT -- submitted questions during registration
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS "idx_leads_email" ON "leads"("email");
CREATE INDEX IF NOT EXISTS "idx_leads_source" ON "leads"("source");
CREATE INDEX IF NOT EXISTS "idx_leads_status" ON "leads"("status");
CREATE INDEX IF NOT EXISTS "idx_leads_created_at" ON "leads"("created_at");
CREATE INDEX IF NOT EXISTS "idx_scorecard_lead_id" ON "scorecard_assessments"("lead_id");
CREATE INDEX IF NOT EXISTS "idx_newsletter_email" ON "newsletter_subscriptions"("email");
CREATE INDEX IF NOT EXISTS "idx_content_downloads_lead_id" ON "content_downloads"("lead_id");
CREATE INDEX IF NOT EXISTS "idx_webinar_reg_lead_id" ON "webinar_registrations"("lead_id");
CREATE INDEX IF NOT EXISTS "idx_webinar_reg_webinar_id" ON "webinar_registrations"("webinar_id");

-- Comments for documentation
COMMENT ON TABLE "leads" IS 'All marketing leads from various sources';
COMMENT ON TABLE "scorecard_assessments" IS 'Detailed compliance scorecard assessment results';
COMMENT ON TABLE "newsletter_subscriptions" IS 'Email newsletter subscribers';
COMMENT ON TABLE "content_downloads" IS 'Lead magnet and content downloads tracking';
COMMENT ON TABLE "webinar_registrations" IS 'Webinar and event registrations';
