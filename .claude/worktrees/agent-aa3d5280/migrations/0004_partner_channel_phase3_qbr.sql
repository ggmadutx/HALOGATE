-- Partner Channel Phase 3 - Joint QBR Automation
-- Migration created: 2026-01-30

-- ============================================================================
-- PARTNER QBR SESSIONS TABLE
-- ============================================================================

CREATE TABLE partner_qbr_sessions (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id VARCHAR(255) NOT NULL REFERENCES reseller_partners(id) ON DELETE CASCADE,
  partner_code VARCHAR(50) NOT NULL,

  -- Schedule
  quarter VARCHAR(10) NOT NULL, -- 'Q1-2026', 'Q2-2026', etc.
  fiscal_year INTEGER NOT NULL, -- 2026, 2027, etc.
  scheduled_date TIMESTAMP NOT NULL,
  completed_date TIMESTAMP,
  duration_minutes INTEGER DEFAULT 60,

  -- Participants
  halogate_attendees TEXT[] DEFAULT ARRAY[]::TEXT[], -- ['John Doe', 'Jane Smith']
  partner_attendees TEXT[] DEFAULT ARRAY[]::TEXT[],
  meeting_link VARCHAR(500), -- Zoom/Meet link

  -- Agenda & Notes
  agenda_items JSONB DEFAULT '[]'::JSONB,
  /*
  Example agenda_items:
  [
    { "topic": "Q1 Performance Review", "duration": 15, "owner": "Halogate" },
    { "topic": "Q2 Co-Marketing Plans", "duration": 20, "owner": "Partner" },
    { "topic": "Pipeline Review", "duration": 15, "owner": "Halogate" },
    { "topic": "Action Items & Next Steps", "duration": 10, "owner": "Both" }
  ]
  */
  meeting_notes TEXT,
  action_items JSONB DEFAULT '[]'::JSONB,
  /*
  Example action_items:
  [
    { "owner": "Halogate", "task": "Create MiCA webinar content", "dueDate": "2026-05-01", "status": "pending" },
    { "owner": "Partner", "task": "Submit Q2 MDF request", "dueDate": "2026-04-30", "status": "pending" },
    { "owner": "Both", "task": "Schedule follow-up call", "dueDate": "2026-04-20", "status": "completed" }
  ]
  */

  -- Pre-Generated Report Data (snapshot at QBR time)
  pipeline_snapshot JSONB DEFAULT '{}'::JSONB,
  /*
  Example pipeline_snapshot:
  {
    "total_deals": 10,
    "pipeline_value": 500000,
    "deals_by_stage": {
      "registered": 3,
      "qualified": 2,
      "demo_scheduled": 2,
      "proposal": 2,
      "closed_won": 1
    },
    "avg_deal_size": 50000,
    "forecast_close_this_quarter": 250000
  }
  */

  performance_metrics JSONB DEFAULT '{}'::JSONB,
  /*
  Example performance_metrics:
  {
    "quarter_start_date": "2026-01-01",
    "quarter_end_date": "2026-03-31",
    "clients_added": 5,
    "clients_total": 15,
    "revenue_generated": 120000,
    "arr_growth": 35000,
    "churn": 0,
    "commissions_earned": 9600,
    "avg_client_arr": 8000,
    "nps_score": 75
  }
  */

  mdf_summary JSONB DEFAULT '{}'::JSONB,
  /*
  Example mdf_summary:
  {
    "quarter_allocation": 5000,
    "total_approved": 4500,
    "total_spent": 3800,
    "remaining_budget": 1200,
    "campaigns_funded": 2,
    "roi": 3.2,
    "leads_generated": 45
  }
  */

  -- Status
  status VARCHAR(50) DEFAULT 'scheduled', -- 'scheduled', 'completed', 'cancelled', 'rescheduled', 'no_show'
  cancellation_reason TEXT,

  -- Notifications
  reminder_sent BOOLEAN DEFAULT FALSE,
  prep_report_generated BOOLEAN DEFAULT FALSE,
  followup_sent BOOLEAN DEFAULT FALSE,

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_qbr_partner ON partner_qbr_sessions(partner_id);
CREATE INDEX idx_qbr_partner_code ON partner_qbr_sessions(partner_code);
CREATE INDEX idx_qbr_quarter ON partner_qbr_sessions(quarter);
CREATE INDEX idx_qbr_fiscal_year ON partner_qbr_sessions(fiscal_year);
CREATE INDEX idx_qbr_scheduled_date ON partner_qbr_sessions(scheduled_date);
CREATE INDEX idx_qbr_status ON partner_qbr_sessions(status);
CREATE INDEX idx_qbr_completed_date ON partner_qbr_sessions(completed_date);

-- Compound indexes for common queries
CREATE INDEX idx_qbr_partner_quarter ON partner_qbr_sessions(partner_id, quarter);
CREATE INDEX idx_qbr_partner_status ON partner_qbr_sessions(partner_id, status);
CREATE INDEX idx_qbr_scheduled_status ON partner_qbr_sessions(scheduled_date, status);

-- Prevent duplicate QBRs for same partner + quarter
CREATE UNIQUE INDEX idx_qbr_unique_partner_quarter ON partner_qbr_sessions(partner_id, quarter) WHERE status != 'cancelled';

-- ============================================================================
-- QBR ACTION ITEMS TRACKING (Separate table for better querying)
-- ============================================================================

CREATE TABLE partner_qbr_action_items (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  qbr_session_id VARCHAR(255) NOT NULL REFERENCES partner_qbr_sessions(id) ON DELETE CASCADE,
  partner_id VARCHAR(255) NOT NULL REFERENCES reseller_partners(id) ON DELETE CASCADE,

  -- Action Item Details
  task_description TEXT NOT NULL,
  owner VARCHAR(50) NOT NULL, -- 'halogate', 'partner', 'both'
  due_date DATE,
  priority VARCHAR(20) DEFAULT 'medium', -- 'low', 'medium', 'high', 'critical'

  -- Status
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'in_progress', 'completed', 'cancelled', 'overdue'
  completed_date TIMESTAMP,
  completion_notes TEXT,

  -- Reminders
  reminder_sent BOOLEAN DEFAULT FALSE,
  last_reminder_date TIMESTAMP,

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_qbr_action_qbr ON partner_qbr_action_items(qbr_session_id);
CREATE INDEX idx_qbr_action_partner ON partner_qbr_action_items(partner_id);
CREATE INDEX idx_qbr_action_status ON partner_qbr_action_items(status);
CREATE INDEX idx_qbr_action_due_date ON partner_qbr_action_items(due_date);
CREATE INDEX idx_qbr_action_owner ON partner_qbr_action_items(owner);

-- Compound index for filtering action items
CREATE INDEX idx_qbr_action_partner_status_due ON partner_qbr_action_items(partner_id, status, due_date);

-- ============================================================================
-- VIEWS FOR CONVENIENCE
-- ============================================================================

-- View: Upcoming QBRs
CREATE VIEW partner_upcoming_qbrs AS
SELECT
  q.id,
  q.partner_id,
  q.partner_code,
  rp.company_name as partner_name,
  rp.tier,
  q.quarter,
  q.scheduled_date,
  q.halogate_attendees,
  q.partner_attendees,
  q.prep_report_generated,
  q.reminder_sent,
  EXTRACT(DAY FROM (q.scheduled_date - NOW())) as days_until_qbr
FROM partner_qbr_sessions q
JOIN reseller_partners rp ON q.partner_id = rp.id
WHERE q.status = 'scheduled'
  AND q.scheduled_date > NOW()
ORDER BY q.scheduled_date ASC;

-- View: Overdue action items
CREATE VIEW partner_overdue_action_items AS
SELECT
  ai.id,
  ai.partner_id,
  rp.company_name as partner_name,
  ai.task_description,
  ai.owner,
  ai.due_date,
  ai.priority,
  EXTRACT(DAY FROM (NOW() - ai.due_date::timestamp)) as days_overdue,
  q.quarter as qbr_quarter
FROM partner_qbr_action_items ai
JOIN reseller_partners rp ON ai.partner_id = rp.id
JOIN partner_qbr_sessions q ON ai.qbr_session_id = q.id
WHERE ai.status IN ('pending', 'in_progress')
  AND ai.due_date < CURRENT_DATE
ORDER BY ai.due_date ASC;

-- ============================================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================================

-- Function: Update action item status to overdue
CREATE OR REPLACE FUNCTION update_overdue_action_items()
RETURNS void AS $$
BEGIN
  UPDATE partner_qbr_action_items
  SET status = 'overdue'
  WHERE status IN ('pending', 'in_progress')
    AND due_date < CURRENT_DATE
    AND status != 'overdue';
END;
$$ LANGUAGE plpgsql;

-- Function: Auto-update QBR status to completed when completed_date is set
CREATE OR REPLACE FUNCTION auto_complete_qbr()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.completed_date IS NOT NULL AND OLD.completed_date IS NULL THEN
    NEW.status = 'completed';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_auto_complete_qbr
BEFORE UPDATE ON partner_qbr_sessions
FOR EACH ROW
EXECUTE FUNCTION auto_complete_qbr();

-- Function: Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_qbr_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_qbr_timestamp
BEFORE UPDATE ON partner_qbr_sessions
FOR EACH ROW
EXECUTE FUNCTION update_qbr_updated_at();

CREATE TRIGGER trigger_update_action_item_timestamp
BEFORE UPDATE ON partner_qbr_action_items
FOR EACH ROW
EXECUTE FUNCTION update_qbr_updated_at();

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE partner_qbr_sessions IS 'Quarterly Business Review sessions with Gold and Platinum partners';
COMMENT ON TABLE partner_qbr_action_items IS 'Action items tracked from QBR sessions';
COMMENT ON COLUMN partner_qbr_sessions.pipeline_snapshot IS 'JSON snapshot of partner pipeline at time of QBR';
COMMENT ON COLUMN partner_qbr_sessions.performance_metrics IS 'JSON snapshot of partner performance metrics for the quarter';
COMMENT ON COLUMN partner_qbr_sessions.mdf_summary IS 'JSON summary of MDF usage and ROI for the quarter';

-- ============================================================================
-- SAMPLE DATA (Optional - for testing)
-- ============================================================================

-- Example: Schedule Q1 2026 QBR for a partner
-- INSERT INTO partner_qbr_sessions (
--   partner_id,
--   partner_code,
--   quarter,
--   fiscal_year,
--   scheduled_date,
--   halogate_attendees,
--   partner_attendees,
--   agenda_items
-- ) VALUES (
--   'partner-uuid-here',
--   'MERKLE-001',
--   'Q1-2026',
--   2026,
--   '2026-04-15 14:00:00',
--   ARRAY['John Doe - Partner Success', 'Jane Smith - Sales Director'],
--   ARRAY['Merkle CEO', 'Merkle COO'],
--   '[
--     {"topic": "Q1 Performance Review", "duration": 15, "owner": "Halogate"},
--     {"topic": "Pipeline & Deal Updates", "duration": 20, "owner": "Halogate"},
--     {"topic": "Q2 Co-Marketing Plans", "duration": 15, "owner": "Partner"},
--     {"topic": "Action Items", "duration": 10, "owner": "Both"}
--   ]'::JSONB
-- );
