-- Partner Channel Phase 3 - Deal Influence Tracking & Co-Sell
-- Migration created: 2026-01-30

-- ============================================================================
-- ENUMS
-- ============================================================================

CREATE TYPE deal_influence_type AS ENUM (
  'partner_sourced',     -- Partner brought the lead (100% partner credit)
  'partner_assisted',    -- Partner helped close existing lead (split credit)
  'co_sell',            -- Joint sales motion from start (equal credit)
  'campaign_influenced' -- Lead from co-marketing campaign
);

CREATE TYPE deal_stage AS ENUM (
  'registered',
  'qualified',
  'demo_scheduled',
  'demo_completed',
  'proposal_sent',
  'negotiation',
  'closed_won',
  'closed_lost',
  'on_hold'
);

CREATE TYPE deal_loss_reason AS ENUM (
  'price',
  'timing',
  'competitor',
  'no_budget',
  'no_decision',
  'technical_fit',
  'other'
);

-- ============================================================================
-- PARTNER DEAL REGISTRATIONS TABLE
-- ============================================================================

CREATE TABLE partner_deal_registrations (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id VARCHAR(255) NOT NULL REFERENCES reseller_partners(id) ON DELETE CASCADE,
  partner_code VARCHAR(50) NOT NULL,

  -- Deal Info
  deal_name VARCHAR(255) NOT NULL,
  company_name VARCHAR(255) NOT NULL,
  company_domain VARCHAR(255),
  company_size VARCHAR(50), -- '1-10', '11-50', '51-200', '201-500', '500+'
  industry VARCHAR(100),

  -- Contact Info
  contact_name VARCHAR(255),
  contact_email VARCHAR(255),
  contact_title VARCHAR(255),
  contact_phone VARCHAR(50),

  -- Influence & Attribution
  influence_type deal_influence_type NOT NULL,
  influence_percentage INTEGER DEFAULT 100, -- For split attribution (0-100)
  influence_justification TEXT, -- Why partner deserves credit

  -- Deal Details
  estimated_arr NUMERIC(10, 2),
  actual_arr NUMERIC(10, 2), -- Filled when closed_won
  estimated_close_date DATE,
  actual_close_date DATE,
  stage deal_stage DEFAULT 'registered',
  probability INTEGER DEFAULT 50, -- 0-100% likelihood to close

  -- Attribution & Source
  campaign_id VARCHAR REFERENCES partner_co_marketing_campaigns(id), -- If from campaign
  lead_source VARCHAR(100), -- 'partner_direct', 'webinar', 'referral', 'event', etc.
  original_lead_date DATE,

  -- Approval & Status (Halogate reviews all deal registrations)
  approved BOOLEAN DEFAULT FALSE,
  approved_by VARCHAR(255), -- Halogate approver
  approved_at TIMESTAMP,
  rejection_reason TEXT,
  approval_notes TEXT,

  -- Commission Tracking
  bounty_commission_amount NUMERIC(10, 2), -- One-time commission
  bounty_commission_paid BOOLEAN DEFAULT FALSE,
  bounty_payment_date TIMESTAMP,

  residual_commission_rate NUMERIC(5, 2), -- Percentage (e.g., 3.00 = 3%)
  residual_commission_paid_to_date NUMERIC(10, 2) DEFAULT 0,

  -- Deal Loss Tracking
  loss_reason deal_loss_reason,
  loss_notes TEXT,
  lost_to_competitor VARCHAR(255),

  -- Deal Updates & History
  stage_history JSONB DEFAULT '[]'::JSONB,
  /*
  Example stage_history:
  [
    {"stage": "registered", "date": "2026-01-15T10:00:00Z", "notes": "Deal registered by partner"},
    {"stage": "qualified", "date": "2026-01-20T14:30:00Z", "notes": "Qualification call completed"},
    {"stage": "demo_scheduled", "date": "2026-01-22T09:00:00Z", "notes": "Demo scheduled for 2026-01-28"}
  ]
  */

  -- Notes & Communication
  notes TEXT,
  internal_notes TEXT, -- Halogate internal notes (not visible to partner)

  -- CRM Integration
  external_crm_id VARCHAR(255), -- Salesforce/HubSpot opportunity ID
  external_crm_link VARCHAR(500),

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  created_by VARCHAR(255),
  updated_by VARCHAR(255)
);

-- Indexes
CREATE INDEX idx_deal_reg_partner ON partner_deal_registrations(partner_id);
CREATE INDEX idx_deal_reg_partner_code ON partner_deal_registrations(partner_code);
CREATE INDEX idx_deal_reg_stage ON partner_deal_registrations(stage);
CREATE INDEX idx_deal_reg_company_domain ON partner_deal_registrations(company_domain);
CREATE INDEX idx_deal_reg_company_name ON partner_deal_registrations(company_name);
CREATE INDEX idx_deal_reg_approved ON partner_deal_registrations(approved);
CREATE INDEX idx_deal_reg_influence_type ON partner_deal_registrations(influence_type);
CREATE INDEX idx_deal_reg_est_close_date ON partner_deal_registrations(estimated_close_date);
CREATE INDEX idx_deal_reg_actual_close_date ON partner_deal_registrations(actual_close_date);
CREATE INDEX idx_deal_reg_campaign ON partner_deal_registrations(campaign_id);

-- Compound indexes
CREATE INDEX idx_deal_reg_partner_stage ON partner_deal_registrations(partner_id, stage);
CREATE INDEX idx_deal_reg_partner_approved ON partner_deal_registrations(partner_id, approved);
CREATE INDEX idx_deal_reg_stage_close_date ON partner_deal_registrations(stage, estimated_close_date);

-- Prevent duplicate registrations for same company
CREATE UNIQUE INDEX idx_deal_reg_unique_company_partner ON partner_deal_registrations(company_domain, partner_id)
  WHERE company_domain IS NOT NULL AND stage NOT IN ('closed_lost', 'closed_won');

-- ============================================================================
-- PARTNER CO-SELL OPPORTUNITIES TABLE
-- ============================================================================

CREATE TABLE partner_co_sell_opportunities (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id VARCHAR(255) NOT NULL REFERENCES reseller_partners(id) ON DELETE CASCADE,
  deal_id VARCHAR(255) NOT NULL REFERENCES partner_deal_registrations(id) ON DELETE CASCADE,

  -- Sales Team Assignment
  halogate_sales_owner VARCHAR(255) NOT NULL,
  halogate_sales_email VARCHAR(255),
  partner_sales_contact VARCHAR(255) NOT NULL,
  partner_sales_email VARCHAR(255),

  -- Collaboration & Communication
  shared_notes TEXT,
  next_steps JSONB DEFAULT '[]'::JSONB,
  /*
  Example next_steps:
  [
    {"action": "Schedule demo", "owner": "Halogate", "dueDate": "2026-01-28", "completed": false},
    {"action": "Send technical docs", "owner": "Partner", "dueDate": "2026-01-26", "completed": true},
    {"action": "Pricing proposal", "owner": "Halogate", "dueDate": "2026-02-01", "completed": false}
  ]
  */
  last_activity_date TIMESTAMP,
  last_activity_type VARCHAR(100), -- 'call', 'email', 'demo', 'meeting', etc.

  -- Status
  status VARCHAR(50) DEFAULT 'active', -- 'active', 'won', 'lost', 'stalled', 'paused'
  stall_reason TEXT,

  -- Win/Loss
  won_date TIMESTAMP,
  lost_date TIMESTAMP,

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_co_sell_partner ON partner_co_sell_opportunities(partner_id);
CREATE INDEX idx_co_sell_deal ON partner_co_sell_opportunities(deal_id);
CREATE INDEX idx_co_sell_status ON partner_co_sell_opportunities(status);
CREATE INDEX idx_co_sell_halogate_owner ON partner_co_sell_opportunities(halogate_sales_owner);
CREATE INDEX idx_co_sell_last_activity ON partner_co_sell_opportunities(last_activity_date);

-- One co-sell opportunity per deal
CREATE UNIQUE INDEX idx_co_sell_unique_deal ON partner_co_sell_opportunities(deal_id);

-- ============================================================================
-- DEAL ACTIVITIES / TIMELINE TABLE
-- ============================================================================

CREATE TABLE partner_deal_activities (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  deal_id VARCHAR(255) NOT NULL REFERENCES partner_deal_registrations(id) ON DELETE CASCADE,
  partner_id VARCHAR(255) NOT NULL REFERENCES reseller_partners(id) ON DELETE CASCADE,

  -- Activity Details
  activity_type VARCHAR(100) NOT NULL, -- 'call', 'email', 'demo', 'meeting', 'proposal_sent', 'stage_change', etc.
  activity_description TEXT,
  activity_outcome VARCHAR(100), -- 'positive', 'negative', 'neutral'

  -- Participants
  halogate_participants TEXT[],
  partner_participants TEXT[],
  customer_participants TEXT[],

  -- Metadata
  activity_date TIMESTAMP NOT NULL,
  duration_minutes INTEGER,
  recorded_by VARCHAR(255),

  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_deal_activities_deal ON partner_deal_activities(deal_id);
CREATE INDEX idx_deal_activities_partner ON partner_deal_activities(partner_id);
CREATE INDEX idx_deal_activities_date ON partner_deal_activities(activity_date DESC);
CREATE INDEX idx_deal_activities_type ON partner_deal_activities(activity_type);

-- ============================================================================
-- VIEWS FOR REPORTING
-- ============================================================================

-- View: Partner pipeline summary
CREATE VIEW partner_pipeline_summary AS
SELECT
  d.partner_id,
  rp.company_name as partner_name,
  rp.tier,
  COUNT(*) FILTER (WHERE d.approved = TRUE) as total_approved_deals,
  COUNT(*) FILTER (WHERE d.stage = 'registered') as deals_registered,
  COUNT(*) FILTER (WHERE d.stage IN ('qualified', 'demo_scheduled', 'demo_completed')) as deals_qualified,
  COUNT(*) FILTER (WHERE d.stage IN ('proposal_sent', 'negotiation')) as deals_in_negotiation,
  COUNT(*) FILTER (WHERE d.stage = 'closed_won') as deals_closed_won,
  COUNT(*) FILTER (WHERE d.stage = 'closed_lost') as deals_closed_lost,
  SUM(d.estimated_arr) FILTER (WHERE d.approved = TRUE AND d.stage NOT IN ('closed_lost', 'closed_won')) as total_pipeline_value,
  SUM(d.actual_arr) FILTER (WHERE d.stage = 'closed_won') as total_won_arr,
  AVG(d.probability) FILTER (WHERE d.approved = TRUE AND d.stage NOT IN ('closed_lost', 'closed_won')) as avg_deal_probability
FROM partner_deal_registrations d
JOIN reseller_partners rp ON d.partner_id = rp.id
GROUP BY d.partner_id, rp.company_name, rp.tier;

-- View: Deals pending approval
CREATE VIEW partner_deals_pending_approval AS
SELECT
  d.id,
  d.deal_name,
  d.company_name,
  d.partner_id,
  rp.company_name as partner_name,
  d.influence_type,
  d.estimated_arr,
  d.created_at,
  EXTRACT(DAY FROM (NOW() - d.created_at)) as days_since_registration
FROM partner_deal_registrations d
JOIN reseller_partners rp ON d.partner_id = rp.id
WHERE d.approved = FALSE
  AND d.rejection_reason IS NULL
ORDER BY d.created_at ASC;

-- View: Active co-sell opportunities
CREATE VIEW partner_active_co_sell AS
SELECT
  co.id,
  co.deal_id,
  d.deal_name,
  d.company_name,
  d.estimated_arr,
  d.stage,
  co.partner_id,
  rp.company_name as partner_name,
  co.halogate_sales_owner,
  co.partner_sales_contact,
  co.last_activity_date,
  EXTRACT(DAY FROM (NOW() - co.last_activity_date)) as days_since_last_activity
FROM partner_co_sell_opportunities co
JOIN partner_deal_registrations d ON co.deal_id = d.id
JOIN reseller_partners rp ON co.partner_id = rp.id
WHERE co.status = 'active'
ORDER BY co.last_activity_date ASC;

-- View: Deal influence report (for ROI tracking)
CREATE VIEW partner_deal_influence_report AS
SELECT
  d.partner_id,
  rp.company_name as partner_name,
  rp.tier,
  d.influence_type,
  COUNT(*) as total_deals,
  COUNT(*) FILTER (WHERE d.stage = 'closed_won') as won_deals,
  COUNT(*) FILTER (WHERE d.stage = 'closed_lost') as lost_deals,
  SUM(d.estimated_arr) FILTER (WHERE d.stage NOT IN ('closed_won', 'closed_lost')) as pipeline_value,
  SUM(d.actual_arr) FILTER (WHERE d.stage = 'closed_won') as won_arr,
  AVG(d.probability) as avg_probability,
  SUM(d.bounty_commission_amount) FILTER (WHERE d.bounty_commission_paid = TRUE) as total_bounty_paid,
  SUM(d.residual_commission_paid_to_date) as total_residual_paid
FROM partner_deal_registrations d
JOIN reseller_partners rp ON d.partner_id = rp.id
WHERE d.approved = TRUE
GROUP BY d.partner_id, rp.company_name, rp.tier, d.influence_type;

-- ============================================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================================

-- Function: Auto-track stage history when stage changes
CREATE OR REPLACE FUNCTION track_deal_stage_history()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.stage != OLD.stage THEN
    NEW.stage_history = OLD.stage_history || jsonb_build_object(
      'stage', NEW.stage,
      'date', NOW(),
      'previous_stage', OLD.stage,
      'updated_by', NEW.updated_by,
      'notes', NEW.notes
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_track_deal_stage_history
BEFORE UPDATE OF stage ON partner_deal_registrations
FOR EACH ROW
EXECUTE FUNCTION track_deal_stage_history();

-- Function: Auto-update actual_close_date when deal closes
CREATE OR REPLACE FUNCTION set_deal_close_date()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.stage IN ('closed_won', 'closed_lost') AND OLD.stage NOT IN ('closed_won', 'closed_lost') THEN
    NEW.actual_close_date = CURRENT_DATE;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_deal_close_date
BEFORE UPDATE OF stage ON partner_deal_registrations
FOR EACH ROW
EXECUTE FUNCTION set_deal_close_date();

-- Function: Auto-calculate bounty commission when deal closes
CREATE OR REPLACE FUNCTION calculate_bounty_commission()
RETURNS TRIGGER AS $$
DECLARE
  partner_tier VARCHAR(50);
  bounty_rate NUMERIC(5, 2);
BEGIN
  IF NEW.stage = 'closed_won' AND OLD.stage != 'closed_won' AND NEW.approved = TRUE THEN
    -- Get partner tier and bounty rate
    SELECT tier INTO partner_tier
    FROM reseller_partners
    WHERE id = NEW.partner_id;

    -- Set bounty rate based on tier (from partner program)
    CASE partner_tier
      WHEN 'registered' THEN bounty_rate := 5.0;
      WHEN 'silver' THEN bounty_rate := 8.0;
      WHEN 'gold' THEN bounty_rate := 10.0;
      WHEN 'platinum' THEN bounty_rate := 12.0;
      ELSE bounty_rate := 5.0;
    END CASE;

    -- Calculate bounty commission
    NEW.bounty_commission_amount = (NEW.actual_arr * bounty_rate / 100) * (NEW.influence_percentage / 100.0);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_calculate_bounty_commission
BEFORE UPDATE OF stage, actual_arr ON partner_deal_registrations
FOR EACH ROW
EXECUTE FUNCTION calculate_bounty_commission();

-- Function: Auto-update co-sell opportunity status when deal closes
CREATE OR REPLACE FUNCTION update_co_sell_on_deal_close()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.stage = 'closed_won' AND OLD.stage != 'closed_won' THEN
    UPDATE partner_co_sell_opportunities
    SET status = 'won', won_date = NOW()
    WHERE deal_id = NEW.id;
  END IF;

  IF NEW.stage = 'closed_lost' AND OLD.stage != 'closed_lost' THEN
    UPDATE partner_co_sell_opportunities
    SET status = 'lost', lost_date = NOW()
    WHERE deal_id = NEW.id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_co_sell_on_deal_close
AFTER UPDATE OF stage ON partner_deal_registrations
FOR EACH ROW
EXECUTE FUNCTION update_co_sell_on_deal_close();

-- Function: Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_deal_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_deal_timestamp
BEFORE UPDATE ON partner_deal_registrations
FOR EACH ROW
EXECUTE FUNCTION update_deal_updated_at();

CREATE TRIGGER trigger_update_co_sell_timestamp
BEFORE UPDATE ON partner_co_sell_opportunities
FOR EACH ROW
EXECUTE FUNCTION update_deal_updated_at();

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE partner_deal_registrations IS 'Partner-influenced deals with attribution and commission tracking';
COMMENT ON TABLE partner_co_sell_opportunities IS 'Active co-sell opportunities requiring joint Halogate + Partner sales effort';
COMMENT ON TABLE partner_deal_activities IS 'Timeline of activities and touchpoints for each partner deal';
COMMENT ON COLUMN partner_deal_registrations.influence_percentage IS 'Percentage of credit partner receives (0-100), used for split attribution';
COMMENT ON COLUMN partner_deal_registrations.bounty_commission_amount IS 'One-time commission paid when deal closes (based on tier bounty rate)';
COMMENT ON COLUMN partner_deal_registrations.residual_commission_rate IS 'Recurring commission percentage paid on subscription renewals';

-- ============================================================================
-- SAMPLE DATA (Optional - for testing)
-- ============================================================================

-- Example: Register a partner-sourced deal
-- INSERT INTO partner_deal_registrations (
--   partner_id,
--   partner_code,
--   deal_name,
--   company_name,
--   company_domain,
--   contact_name,
--   contact_email,
--   influence_type,
--   estimated_arr,
--   estimated_close_date,
--   lead_source
-- ) VALUES (
--   'partner-uuid-here',
--   'MERKLE-001',
--   'Acme Crypto - MiCA Compliance Platform',
--   'Acme Crypto Exchange',
--   'acmecrypto.com',
--   'Jane CEO',
--   'jane@acmecrypto.com',
--   'partner_sourced',
--   75000,
--   '2026-06-30',
--   'partner_direct'
-- );
