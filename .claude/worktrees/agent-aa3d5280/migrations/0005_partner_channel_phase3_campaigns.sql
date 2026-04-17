-- Partner Channel Phase 3 - Co-Marketing Campaign Management
-- Migration created: 2026-01-30

-- ============================================================================
-- ENUMS
-- ============================================================================

CREATE TYPE co_marketing_campaign_type AS ENUM (
  'webinar',
  'whitepaper',
  'event_sponsorship',
  'blog_post',
  'case_study',
  'email_campaign',
  'social_media',
  'podcast',
  'video_series',
  'other'
);

CREATE TYPE campaign_status AS ENUM (
  'planned',
  'in_progress',
  'launched',
  'completed',
  'cancelled',
  'on_hold'
);

CREATE TYPE lead_attribution_type AS ENUM (
  'partner',
  'halogate',
  'joint'
);

-- ============================================================================
-- CO-MARKETING CAMPAIGNS TABLE
-- ============================================================================

CREATE TABLE partner_co_marketing_campaigns (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id VARCHAR(255) NOT NULL REFERENCES reseller_partners(id) ON DELETE CASCADE,
  partner_code VARCHAR(50) NOT NULL,

  -- Campaign Details
  campaign_name VARCHAR(255) NOT NULL,
  campaign_type co_marketing_campaign_type NOT NULL,
  description TEXT,
  target_audience TEXT,
  goals TEXT, -- Campaign objectives

  -- Timeline
  launch_date DATE,
  end_date DATE,
  actual_launch_date DATE,
  actual_end_date DATE,

  -- Budget & Investment
  halogate_investment NUMERIC(10, 2) DEFAULT 0,
  partner_investment NUMERIC(10, 2) DEFAULT 0,
  total_investment NUMERIC(10, 2) GENERATED ALWAYS AS (halogate_investment + partner_investment) STORED,
  mdf_request_id VARCHAR REFERENCES partner_mdf_requests(id), -- Link to MDF if applicable

  -- Assets & Content
  campaign_assets JSONB DEFAULT '{}'::JSONB,
  /*
  Example campaign_assets:
  {
    "landing_page_url": "https://example.com/webinar",
    "registration_form_url": "https://example.com/register",
    "webinar_recording_url": "https://vimeo.com/xxx",
    "whitepaper_pdf_url": "https://example.com/whitepaper.pdf",
    "promotional_images": ["url1", "url2"],
    "email_templates": ["template1.html", "template2.html"],
    "social_posts": [
      {"platform": "LinkedIn", "content": "...", "url": "..."},
      {"platform": "Twitter", "content": "...", "url": "..."}
    ]
  }
  */
  shared_content JSONB DEFAULT '{}'::JSONB,

  -- Performance Metrics
  impressions INTEGER DEFAULT 0,
  clicks INTEGER DEFAULT 0,
  registrations INTEGER DEFAULT 0,
  attendees INTEGER DEFAULT 0, -- For webinars/events
  leads_generated INTEGER DEFAULT 0,
  opportunities_created INTEGER DEFAULT 0,
  pipeline_value_influenced NUMERIC(12, 2) DEFAULT 0,
  closed_won_deals INTEGER DEFAULT 0,
  closed_won_arr NUMERIC(12, 2) DEFAULT 0,

  -- Calculated Metrics
  conversion_rate NUMERIC(5, 2), -- (leads_generated / clicks) * 100
  roi NUMERIC(10, 2), -- (pipeline_value_influenced / total_investment)
  cost_per_lead NUMERIC(10, 2), -- total_investment / leads_generated

  -- Status & Tracking
  status campaign_status DEFAULT 'planned',

  -- Notes & Learnings
  campaign_notes TEXT,
  lessons_learned TEXT,

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  created_by VARCHAR(255),
  updated_by VARCHAR(255)
);

-- Indexes
CREATE INDEX idx_co_marketing_partner ON partner_co_marketing_campaigns(partner_id);
CREATE INDEX idx_co_marketing_partner_code ON partner_co_marketing_campaigns(partner_code);
CREATE INDEX idx_co_marketing_status ON partner_co_marketing_campaigns(status);
CREATE INDEX idx_co_marketing_type ON partner_co_marketing_campaigns(campaign_type);
CREATE INDEX idx_co_marketing_launch_date ON partner_co_marketing_campaigns(launch_date);
CREATE INDEX idx_co_marketing_end_date ON partner_co_marketing_campaigns(end_date);

-- Compound indexes
CREATE INDEX idx_co_marketing_partner_status ON partner_co_marketing_campaigns(partner_id, status);
CREATE INDEX idx_co_marketing_partner_launch ON partner_co_marketing_campaigns(partner_id, launch_date DESC);
CREATE INDEX idx_co_marketing_status_launch ON partner_co_marketing_campaigns(status, launch_date);

-- ============================================================================
-- CAMPAIGN LEADS TABLE
-- ============================================================================

CREATE TABLE partner_campaign_leads (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id VARCHAR(255) NOT NULL REFERENCES partner_co_marketing_campaigns(id) ON DELETE CASCADE,
  partner_id VARCHAR(255) NOT NULL REFERENCES reseller_partners(id) ON DELETE CASCADE,

  -- Lead Info
  lead_email VARCHAR(255) NOT NULL,
  lead_name VARCHAR(255),
  lead_company VARCHAR(255),
  lead_title VARCHAR(255),
  lead_phone VARCHAR(50),
  lead_source VARCHAR(100), -- 'webinar_registration', 'whitepaper_download', 'event_badge_scan', etc.

  -- Attribution
  attributed_to lead_attribution_type DEFAULT 'joint',
  attribution_notes TEXT,

  -- Lead Qualification
  lead_score INTEGER, -- 0-100
  lead_quality VARCHAR(50), -- 'cold', 'warm', 'hot', 'qualified'
  qualification_notes TEXT,

  -- Conversion Tracking
  converted_to_opportunity BOOLEAN DEFAULT FALSE,
  opportunity_id VARCHAR(255), -- External CRM opportunity ID
  opportunity_value NUMERIC(10, 2),
  opportunity_created_date TIMESTAMP,

  converted_to_customer BOOLEAN DEFAULT FALSE,
  customer_arr NUMERIC(10, 2),
  customer_conversion_date TIMESTAMP,

  -- Lead Nurture Status
  nurture_status VARCHAR(50) DEFAULT 'new', -- 'new', 'contacted', 'engaged', 'qualified', 'disqualified', 'closed'
  first_contact_date TIMESTAMP,
  last_contact_date TIMESTAMP,
  contact_attempts INTEGER DEFAULT 0,

  -- Notes
  notes TEXT,

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_campaign_leads_campaign ON partner_campaign_leads(campaign_id);
CREATE INDEX idx_campaign_leads_partner ON partner_campaign_leads(partner_id);
CREATE INDEX idx_campaign_leads_email ON partner_campaign_leads(lead_email);
CREATE INDEX idx_campaign_leads_company ON partner_campaign_leads(lead_company);
CREATE INDEX idx_campaign_leads_attributed ON partner_campaign_leads(attributed_to);
CREATE INDEX idx_campaign_leads_converted_opp ON partner_campaign_leads(converted_to_opportunity);
CREATE INDEX idx_campaign_leads_converted_cust ON partner_campaign_leads(converted_to_customer);

-- Compound indexes
CREATE INDEX idx_campaign_leads_campaign_attributed ON partner_campaign_leads(campaign_id, attributed_to);
CREATE INDEX idx_campaign_leads_partner_quality ON partner_campaign_leads(partner_id, lead_quality);

-- Prevent duplicate leads per campaign
CREATE UNIQUE INDEX idx_campaign_leads_unique_email_campaign ON partner_campaign_leads(campaign_id, lead_email);

-- ============================================================================
-- CAMPAIGN MILESTONES TABLE (Optional tracking)
-- ============================================================================

CREATE TABLE partner_campaign_milestones (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id VARCHAR(255) NOT NULL REFERENCES partner_co_marketing_campaigns(id) ON DELETE CASCADE,

  -- Milestone Details
  milestone_name VARCHAR(255) NOT NULL,
  milestone_description TEXT,
  due_date DATE,
  completed_date DATE,
  owner VARCHAR(50), -- 'halogate', 'partner', 'both'

  -- Status
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'in_progress', 'completed', 'cancelled', 'overdue'

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_campaign_milestones_campaign ON partner_campaign_milestones(campaign_id);
CREATE INDEX idx_campaign_milestones_status ON partner_campaign_milestones(status);
CREATE INDEX idx_campaign_milestones_due_date ON partner_campaign_milestones(due_date);

-- ============================================================================
-- VIEWS FOR ANALYTICS
-- ============================================================================

-- View: Active campaigns with performance summary
CREATE VIEW partner_active_campaigns_summary AS
SELECT
  c.id,
  c.campaign_name,
  c.campaign_type,
  c.partner_id,
  rp.company_name as partner_name,
  rp.tier,
  c.launch_date,
  c.total_investment,
  c.leads_generated,
  c.opportunities_created,
  c.pipeline_value_influenced,
  c.roi,
  c.cost_per_lead,
  COUNT(cl.id) as total_campaign_leads,
  SUM(CASE WHEN cl.converted_to_opportunity THEN 1 ELSE 0 END) as converted_opportunities,
  SUM(CASE WHEN cl.converted_to_customer THEN 1 ELSE 0 END) as converted_customers
FROM partner_co_marketing_campaigns c
JOIN reseller_partners rp ON c.partner_id = rp.id
LEFT JOIN partner_campaign_leads cl ON c.id = cl.campaign_id
WHERE c.status IN ('in_progress', 'launched')
GROUP BY c.id, rp.company_name, rp.tier;

-- View: Campaign ROI leaderboard
CREATE VIEW partner_campaign_roi_leaderboard AS
SELECT
  c.id,
  c.campaign_name,
  c.partner_id,
  rp.company_name as partner_name,
  c.total_investment,
  c.pipeline_value_influenced,
  c.closed_won_arr,
  c.roi,
  c.leads_generated,
  c.cost_per_lead,
  c.launch_date,
  c.status
FROM partner_co_marketing_campaigns c
JOIN reseller_partners rp ON c.partner_id = rp.id
WHERE c.status = 'completed'
  AND c.roi IS NOT NULL
ORDER BY c.roi DESC;

-- View: Lead attribution by partner
CREATE VIEW partner_lead_attribution_summary AS
SELECT
  cl.partner_id,
  rp.company_name as partner_name,
  rp.tier,
  cl.attributed_to,
  COUNT(*) as total_leads,
  SUM(CASE WHEN cl.converted_to_opportunity THEN 1 ELSE 0 END) as opportunities,
  SUM(CASE WHEN cl.converted_to_customer THEN 1 ELSE 0 END) as customers,
  SUM(COALESCE(cl.opportunity_value, 0)) as total_pipeline_value,
  SUM(COALESCE(cl.customer_arr, 0)) as total_arr
FROM partner_campaign_leads cl
JOIN reseller_partners rp ON cl.partner_id = rp.id
GROUP BY cl.partner_id, rp.company_name, rp.tier, cl.attributed_to;

-- ============================================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================================

-- Function: Auto-calculate campaign metrics
CREATE OR REPLACE FUNCTION update_campaign_metrics()
RETURNS TRIGGER AS $$
BEGIN
  -- Calculate conversion rate
  IF NEW.clicks > 0 THEN
    NEW.conversion_rate = (NEW.leads_generated::NUMERIC / NEW.clicks::NUMERIC) * 100;
  ELSE
    NEW.conversion_rate = 0;
  END IF;

  -- Calculate ROI
  IF NEW.total_investment > 0 THEN
    NEW.roi = NEW.pipeline_value_influenced / NEW.total_investment;
  ELSE
    NEW.roi = 0;
  END IF;

  -- Calculate cost per lead
  IF NEW.leads_generated > 0 THEN
    NEW.cost_per_lead = NEW.total_investment / NEW.leads_generated;
  ELSE
    NEW.cost_per_lead = 0;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_campaign_metrics
BEFORE INSERT OR UPDATE OF impressions, clicks, leads_generated, pipeline_value_influenced, halogate_investment, partner_investment
ON partner_co_marketing_campaigns
FOR EACH ROW
EXECUTE FUNCTION update_campaign_metrics();

-- Function: Auto-increment campaign leads_generated count
CREATE OR REPLACE FUNCTION increment_campaign_leads()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE partner_co_marketing_campaigns
  SET leads_generated = leads_generated + 1,
      updated_at = NOW()
  WHERE id = NEW.campaign_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_increment_campaign_leads
AFTER INSERT ON partner_campaign_leads
FOR EACH ROW
EXECUTE FUNCTION increment_campaign_leads();

-- Function: Update campaign metrics when lead converts to opportunity
CREATE OR REPLACE FUNCTION update_campaign_on_opportunity()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.converted_to_opportunity = TRUE AND OLD.converted_to_opportunity = FALSE THEN
    UPDATE partner_co_marketing_campaigns
    SET opportunities_created = opportunities_created + 1,
        pipeline_value_influenced = pipeline_value_influenced + COALESCE(NEW.opportunity_value, 0),
        updated_at = NOW()
    WHERE id = NEW.campaign_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_campaign_on_opportunity
AFTER UPDATE OF converted_to_opportunity ON partner_campaign_leads
FOR EACH ROW
EXECUTE FUNCTION update_campaign_on_opportunity();

-- Function: Update campaign metrics when lead converts to customer
CREATE OR REPLACE FUNCTION update_campaign_on_customer()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.converted_to_customer = TRUE AND OLD.converted_to_customer = FALSE THEN
    UPDATE partner_co_marketing_campaigns
    SET closed_won_deals = closed_won_deals + 1,
        closed_won_arr = closed_won_arr + COALESCE(NEW.customer_arr, 0),
        updated_at = NOW()
    WHERE id = NEW.campaign_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_campaign_on_customer
AFTER UPDATE OF converted_to_customer ON partner_campaign_leads
FOR EACH ROW
EXECUTE FUNCTION update_campaign_on_customer();

-- Function: Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_campaign_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_campaign_timestamp
BEFORE UPDATE ON partner_co_marketing_campaigns
FOR EACH ROW
EXECUTE FUNCTION update_campaign_updated_at();

CREATE TRIGGER trigger_update_campaign_lead_timestamp
BEFORE UPDATE ON partner_campaign_leads
FOR EACH ROW
EXECUTE FUNCTION update_campaign_updated_at();

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE partner_co_marketing_campaigns IS 'Joint marketing campaigns between Halogate and partners (Gold/Platinum)';
COMMENT ON TABLE partner_campaign_leads IS 'Leads generated from co-marketing campaigns with attribution tracking';
COMMENT ON TABLE partner_campaign_milestones IS 'Campaign execution milestones and deadlines';
COMMENT ON COLUMN partner_co_marketing_campaigns.roi IS 'Return on Investment: pipeline_value_influenced / total_investment';
COMMENT ON COLUMN partner_co_marketing_campaigns.cost_per_lead IS 'Cost Per Lead: total_investment / leads_generated';
COMMENT ON COLUMN partner_campaign_leads.attributed_to IS 'Which party gets credit for the lead: partner, halogate, or joint';

-- ============================================================================
-- SAMPLE DATA (Optional - for testing)
-- ============================================================================

-- Example: Create a webinar campaign
-- INSERT INTO partner_co_marketing_campaigns (
--   partner_id,
--   partner_code,
--   campaign_name,
--   campaign_type,
--   description,
--   target_audience,
--   launch_date,
--   end_date,
--   halogate_investment,
--   partner_investment,
--   status
-- ) VALUES (
--   'partner-uuid-here',
--   'MERKLE-001',
--   'MiCA Authorization Webinar Series Q2 2026',
--   'webinar',
--   'Joint 3-part webinar series on MiCA authorization requirements for crypto asset service providers',
--   'Crypto exchanges, stablecoin issuers, wallet providers',
--   '2026-05-15',
--   '2026-06-30',
--   5000,
--   3000,
--   'planned'
-- );
