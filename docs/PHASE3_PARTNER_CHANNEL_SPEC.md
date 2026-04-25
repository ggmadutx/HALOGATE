# Phase 3: Partner Channel - Gold/Platinum Co-Sell

**Timeline**: Weeks 9-16 (Gold/Platinum Co-Sell)
**Status**: 🚧 In Progress
**Date**: January 30, 2026

---

## Executive Summary

Phase 3 builds on Phase 1 (Partner Portal) and Phase 2 (MDF, Onboarding, Demos) to enable high-touch co-selling motions with Gold and Platinum partners.

**Goal**: 5 closed deals with partner influence by Week 16

**Key Deliverables**:

1. Joint QBR (Quarterly Business Review) automation
2. Co-marketing campaign management system
3. Deal influence tracking and attribution
4. Gold/Platinum partner dashboard enhancements
5. Partner-assisted sales workflows

---

## Phase 2 Recap (Complete ✅)

**What was built:**

- ✅ MDF request and approval system
- ✅ Partner onboarding workflow (7-step checklist)
- ✅ Demo environment provisioning
- ✅ Partner sandbox management
- ✅ Automated partner notifications

**Database tables created:**

- `partner_mdf_requests`
- `partner_onboarding_status`
- `partner_onboarding_tasks`
- `partner_demo_environments`
- `partner_demo_bookings`

---

## Phase 3 Requirements

### 1. Joint QBR Automation

**Business Context**: Gold and Platinum partners get quarterly business reviews (QBRs) with Halogate to review pipeline, co-marketing, and growth strategies.

**Problem**: Manual QBR scheduling, prep, and follow-up is time-consuming and doesn't scale.

**Solution**: Automated QBR system with:

- Scheduled QBR dates (quarterly per partner)
- Auto-generated QBR prep reports (pipeline, commissions, MDF usage)
- QBR agenda templates
- Post-QBR action items tracker
- QBR history and notes

**Database Schema:**

```sql
CREATE TABLE partner_qbr_sessions (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id VARCHAR REFERENCES reseller_partners(id),
  partner_code VARCHAR(50) NOT NULL,

  -- Schedule
  quarter VARCHAR(10) NOT NULL, -- 'Q1-2026'
  scheduled_date TIMESTAMP NOT NULL,
  completed_date TIMESTAMP,

  -- Participants
  halogate_attendees TEXT[], -- ['John Doe', 'Jane Smith']
  partner_attendees TEXT[],

  -- Agenda & Notes
  agenda_items JSONB,
  meeting_notes TEXT,
  action_items JSONB,

  -- Pre-Generated Report Data (snapshot at QBR time)
  pipeline_snapshot JSONB, -- { total_deals: 10, pipeline_value: 500000, ... }
  performance_metrics JSONB, -- { clients_added: 5, revenue_generated: 120000, ... }
  mdf_summary JSONB, -- { total_approved: 15000, total_spent: 12000, ... }

  -- Status
  status VARCHAR(50) DEFAULT 'scheduled', -- 'scheduled', 'completed', 'cancelled', 'rescheduled'

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_qbr_partner ON partner_qbr_sessions(partner_id);
CREATE INDEX idx_qbr_quarter ON partner_qbr_sessions(quarter);
CREATE INDEX idx_qbr_scheduled_date ON partner_qbr_sessions(scheduled_date);
CREATE INDEX idx_qbr_status ON partner_qbr_sessions(status);
```

**API Endpoints:**

```typescript
// Schedule a QBR
POST /api/partners/:partnerId/qbr/schedule
{
  quarter: 'Q1-2026',
  scheduledDate: '2026-04-15T14:00:00Z',
  halogateAttendees: ['John Doe', 'Jane Smith'],
  partnerAttendees: ['Partner CEO', 'Partner COO']
}

// Get all QBRs for a partner
GET /api/partners/:partnerId/qbr

// Get QBR prep report (auto-generated)
GET /api/partners/:partnerId/qbr/:qbrId/prep-report

// Complete a QBR (save notes and action items)
POST /api/partners/:partnerId/qbr/:qbrId/complete
{
  meetingNotes: 'Great discussion about Q2 co-marketing...',
  actionItems: [
    { owner: 'Halogate', task: 'Create MiCA webinar content', dueDate: '2026-05-01' },
    { owner: 'Partner', task: 'Submit Q2 MDF request', dueDate: '2026-04-30' }
  ]
}

// Reschedule a QBR
POST /api/partners/:partnerId/qbr/:qbrId/reschedule
{
  newDate: '2026-04-22T14:00:00Z'
}
```

**Frontend Components:**

```tsx
// /client/src/components/partner/QBRCalendar.tsx
// - Calendar view of scheduled QBRs
// - Filter by quarter, partner tier
// - Color-coded by status

// /client/src/components/partner/QBRPrepReport.tsx
// - Auto-generated QBR prep report
// - Pipeline snapshot, performance metrics, MDF summary
// - Exportable as PDF

// /client/src/components/partner/QBRActionItemsTracker.tsx
// - Track action items from QBRs
// - Filter by owner (Halogate vs. Partner)
// - Due date reminders
```

**Automation:**

- Send QBR reminder email 1 week before scheduled date
- Auto-generate prep report 3 days before QBR
- Send follow-up email with action items 1 day after QBR
- Send action item reminders 3 days before due date

---

### 2. Co-Marketing Campaign Management

**Business Context**: Gold/Platinum partners run joint marketing campaigns with Halogate (webinars, whitepapers, events, blog posts).

**Problem**: No centralized system to track co-marketing campaigns, measure results, or attribute leads.

**Solution**: Co-marketing campaign management system with:

- Campaign creation and tracking
- Lead attribution to campaigns
- Campaign performance metrics
- Joint content library
- Campaign calendar

**Database Schema:**

```sql
CREATE TYPE co_marketing_campaign_type AS ENUM (
  'webinar',
  'whitepaper',
  'event_sponsorship',
  'blog_post',
  'case_study',
  'email_campaign',
  'social_media',
  'other'
);

CREATE TYPE campaign_status AS ENUM (
  'planned',
  'in_progress',
  'launched',
  'completed',
  'cancelled'
);

CREATE TABLE partner_co_marketing_campaigns (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id VARCHAR REFERENCES reseller_partners(id),
  partner_code VARCHAR(50) NOT NULL,

  -- Campaign Details
  campaign_name VARCHAR(255) NOT NULL,
  campaign_type co_marketing_campaign_type NOT NULL,
  description TEXT,
  target_audience TEXT,

  -- Timeline
  launch_date DATE,
  end_date DATE,

  -- Budget & Investment
  halogate_investment NUMERIC(10, 2),
  partner_investment NUMERIC(10, 2),
  mdf_request_id VARCHAR REFERENCES partner_mdf_requests(id), -- Link to MDF if applicable

  -- Assets & Content
  campaign_assets JSONB, -- { landing_page_url, webinar_recording, whitepaper_pdf, ... }
  shared_content JSONB,

  -- Performance Metrics
  impressions INTEGER DEFAULT 0,
  clicks INTEGER DEFAULT 0,
  registrations INTEGER DEFAULT 0,
  leads_generated INTEGER DEFAULT 0,
  opportunities_created INTEGER DEFAULT 0,
  pipeline_value_influenced NUMERIC(12, 2) DEFAULT 0,

  -- Status
  status campaign_status DEFAULT 'planned',

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_co_marketing_partner ON partner_co_marketing_campaigns(partner_id);
CREATE INDEX idx_co_marketing_status ON partner_co_marketing_campaigns(status);
CREATE INDEX idx_co_marketing_launch_date ON partner_co_marketing_campaigns(launch_date);

-- Track leads generated from co-marketing campaigns
CREATE TABLE partner_campaign_leads (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id VARCHAR REFERENCES partner_co_marketing_campaigns(id),
  partner_id VARCHAR REFERENCES reseller_partners(id),

  -- Lead Info
  lead_email VARCHAR(255) NOT NULL,
  lead_name VARCHAR(255),
  lead_company VARCHAR(255),
  lead_source VARCHAR(100), -- 'webinar_registration', 'whitepaper_download', etc.

  -- Attribution
  attributed_to VARCHAR(50), -- 'partner', 'halogate', 'joint'

  -- Conversion Tracking
  converted_to_opportunity BOOLEAN DEFAULT FALSE,
  opportunity_value NUMERIC(10, 2),
  converted_to_customer BOOLEAN DEFAULT FALSE,
  customer_arr NUMERIC(10, 2),

  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_campaign_leads_campaign ON partner_campaign_leads(campaign_id);
CREATE INDEX idx_campaign_leads_partner ON partner_campaign_leads(partner_id);
CREATE INDEX idx_campaign_leads_email ON partner_campaign_leads(lead_email);
```

**API Endpoints:**

```typescript
// Create a co-marketing campaign
POST /api/partners/:partnerId/campaigns
{
  campaignName: 'MiCA Webinar Series Q2 2026',
  campaignType: 'webinar',
  description: 'Joint webinar on MiCA authorization requirements',
  targetAudience: 'Crypto exchanges, stablecoin issuers',
  launchDate: '2026-05-15',
  halogateInvestment: 5000,
  partnerInvestment: 3000
}

// Get all campaigns for a partner
GET /api/partners/:partnerId/campaigns

// Track campaign lead
POST /api/partners/:partnerId/campaigns/:campaignId/leads
{
  leadEmail: 'prospect@company.com',
  leadName: 'John Prospect',
  leadCompany: 'Acme Crypto',
  leadSource: 'webinar_registration',
  attributedTo: 'joint'
}

// Update campaign metrics
POST /api/partners/:partnerId/campaigns/:campaignId/metrics
{
  impressions: 5000,
  clicks: 250,
  registrations: 120,
  leadsGenerated: 85
}

// Mark campaign as completed
POST /api/partners/:partnerId/campaigns/:campaignId/complete
```

**Frontend Components:**

```tsx
// /client/src/components/partner/CampaignDashboard.tsx
// - List of all co-marketing campaigns
// - Filter by type, status, partner
// - Campaign performance summary cards

// /client/src/components/partner/CampaignForm.tsx
// - Create/edit campaign form
// - Link to MDF request (if applicable)
// - Upload campaign assets

// /client/src/components/partner/CampaignAnalytics.tsx
// - Campaign performance charts
// - Lead funnel visualization
// - ROI calculation (pipeline value / investment)
```

---

### 3. Deal Influence Tracking

**Business Context**: Track which deals partners influenced (sourced, assisted, or co-sold) to measure partner program ROI.

**Problem**: No way to attribute pipeline or revenue to partner activities.

**Solution**: Deal registration and influence tracking system with:

- Deal registration workflow
- Influence type tracking (sourced, assisted, co-sold)
- Commission calculation based on influence
- Pipeline attribution reports

**Database Schema:**

```sql
CREATE TYPE deal_influence_type AS ENUM (
  'partner_sourced',     -- Partner brought the lead
  'partner_assisted',    -- Partner helped close existing lead
  'co_sell',            -- Joint sales motion
  'campaign_influenced' -- Lead from co-marketing campaign
);

CREATE TYPE deal_stage AS ENUM (
  'registered',
  'qualified',
  'demo_scheduled',
  'proposal',
  'negotiation',
  'closed_won',
  'closed_lost'
);

CREATE TABLE partner_deal_registrations (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id VARCHAR REFERENCES reseller_partners(id),
  partner_code VARCHAR(50) NOT NULL,

  -- Deal Info
  deal_name VARCHAR(255) NOT NULL,
  company_name VARCHAR(255) NOT NULL,
  company_domain VARCHAR(255),
  contact_name VARCHAR(255),
  contact_email VARCHAR(255),
  contact_phone VARCHAR(50),

  -- Influence
  influence_type deal_influence_type NOT NULL,
  influence_percentage INTEGER DEFAULT 100, -- For split attribution

  -- Deal Details
  estimated_arr NUMERIC(10, 2),
  estimated_close_date DATE,
  stage deal_stage DEFAULT 'registered',

  -- Attribution
  campaign_id VARCHAR REFERENCES partner_co_marketing_campaigns(id), -- If from campaign

  -- Approval & Status
  approved BOOLEAN DEFAULT FALSE,
  approved_by VARCHAR(255),
  approved_at TIMESTAMP,
  rejection_reason TEXT,

  -- Commission Tracking
  bounty_commission_paid NUMERIC(10, 2),
  residual_commission_rate NUMERIC(5, 2), -- Percentage (e.g., 3.00 = 3%)

  -- Deal Updates
  stage_history JSONB, -- Track stage changes
  notes TEXT,

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_deal_reg_partner ON partner_deal_registrations(partner_id);
CREATE INDEX idx_deal_reg_stage ON partner_deal_registrations(stage);
CREATE INDEX idx_deal_reg_company ON partner_deal_registrations(company_domain);
CREATE INDEX idx_deal_reg_approved ON partner_deal_registrations(approved);
```

**API Endpoints:**

```typescript
// Register a deal
POST /api/partners/:partnerId/deals/register
{
  dealName: 'Acme Crypto - MiCA Compliance Platform',
  companyName: 'Acme Crypto Exchange',
  companyDomain: 'acmecrypto.com',
  contactName: 'Jane CEO',
  contactEmail: 'jane@acmecrypto.com',
  influenceType: 'partner_sourced',
  estimatedArr: 75000,
  estimatedCloseDate: '2026-06-30'
}

// Get all deals for a partner
GET /api/partners/:partnerId/deals

// Approve a deal registration (admin only)
POST /api/partners/deals/:dealId/approve

// Reject a deal registration (admin only)
POST /api/partners/deals/:dealId/reject
{
  rejectionReason: 'Duplicate registration - already in pipeline'
}

// Update deal stage
POST /api/partners/deals/:dealId/update-stage
{
  stage: 'closed_won',
  notes: 'Contract signed on 2026-05-15'
}

// Get deal influence report (all partners)
GET /api/partners/deals/influence-report
```

**Frontend Components:**

```tsx
// /client/src/components/partner/DealRegistrationForm.tsx
// - Form to register new deals
// - Company validation (check if already in pipeline)
// - Influence type selector

// /client/src/components/partner/PartnerDealPipeline.tsx
// - Kanban board of partner deals by stage
// - Filter by influence type, partner
// - Drag-and-drop to update stage

// /client/src/components/partner/DealInfluenceReport.tsx
// - Report showing total influenced pipeline
// - Breakdown by influence type
// - Conversion rates by stage
// - Commission projections
```

---

### 4. Gold/Platinum Partner Dashboard Enhancements

**Additional metrics for Gold/Platinum partners:**

```typescript
// Enhanced partner dashboard for Gold/Platinum
GET /api/partners/:partnerId/dashboard/advanced
{
  // Existing metrics
  clientCount: 15,
  totalArr: 850000,
  commissionsPaid: 42500,

  // New Phase 3 metrics
  upcomingQbr: {
    date: '2026-04-15T14:00:00Z',
    quarter: 'Q1-2026',
    prepReportReady: true
  },
  activeCampaigns: {
    total: 3,
    campaigns: [
      { name: 'MiCA Webinar', leadsGenerated: 45, pipelineInfluence: 250000 },
      // ...
    ]
  },
  dealInfluence: {
    totalRegistered: 12,
    totalPipelineValue: 950000,
    dealsWon: 3,
    totalWonArr: 180000
  },
  coSellOpportunities: {
    active: 5,
    totalValue: 400000
  }
}
```

**Dashboard visualizations:**

- QBR calendar widget
- Active campaigns summary
- Deal pipeline funnel
- Co-sell opportunity heatmap

---

### 5. Partner-Assisted Sales Workflows

**Co-sell workflow for joint sales motions:**

```sql
CREATE TABLE partner_co_sell_opportunities (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id VARCHAR REFERENCES reseller_partners(id),
  deal_id VARCHAR REFERENCES partner_deal_registrations(id),

  -- Sales Team Assignment
  halogate_sales_owner VARCHAR(255),
  partner_sales_contact VARCHAR(255),

  -- Collaboration
  shared_notes TEXT,
  next_steps JSONB,
  last_activity_date TIMESTAMP,

  -- Status
  status VARCHAR(50) DEFAULT 'active', -- 'active', 'won', 'lost', 'stalled'

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_co_sell_partner ON partner_co_sell_opportunities(partner_id);
CREATE INDEX idx_co_sell_deal ON partner_co_sell_opportunities(deal_id);
CREATE INDEX idx_co_sell_status ON partner_co_sell_opportunities(status);
```

---

## Implementation Plan

### Week 9-10: QBR Automation

- [ ] Create database migration (`0004_partner_channel_phase3_qbr.sql`)
- [ ] Build QBR API endpoints (`server/routes/partner-qbr.ts`)
- [ ] Create QBR prep report generator
- [ ] Build QBR calendar UI component
- [ ] Build QBR action items tracker
- [ ] Add QBR email notifications

### Week 11-12: Co-Marketing Campaign System

- [ ] Create database migration (`0005_partner_channel_phase3_campaigns.sql`)
- [ ] Build campaigns API endpoints (`server/routes/partner-campaigns.ts`)
- [ ] Create campaign dashboard UI
- [ ] Build campaign analytics charts
- [ ] Add lead tracking integration
- [ ] Create campaign ROI calculator

### Week 13-14: Deal Influence Tracking

- [ ] Create database migration (`0006_partner_channel_phase3_deals.sql`)
- [ ] Build deal registration API (`server/routes/partner-deals.ts`)
- [ ] Create deal registration form UI
- [ ] Build deal pipeline Kanban board
- [ ] Create deal influence report
- [ ] Add commission calculation logic

### Week 15-16: Gold/Platinum Dashboard & Co-Sell

- [ ] Enhance partner dashboard with Phase 3 metrics
- [ ] Create co-sell opportunity tracker
- [ ] Build partner success scorecard
- [ ] Add Gold/Platinum tier badges/features
- [ ] Create partner ROI report
- [ ] Write Phase 3 documentation

---

## Success Metrics

### Week 16 Goals:

- 2-3 partners upgraded to Gold/Platinum tier
- 5 joint QBRs completed with action items tracked
- 3+ active co-marketing campaigns launched
- 12+ deals registered by partners
- 5 closed deals with partner influence
- $500K+ influenced pipeline value
- $150K+ partner-sourced ARR

---

## Technical Architecture

### New Services:

```typescript
// server/services/partnerQbrService.ts
export class PartnerQbrService {
  async scheduleQbr(partnerId, quarterData);
  async generatePrepReport(qbrId);
  async completeQbr(qbrId, notesAndActionItems);
  async sendQbrReminders();
}

// server/services/partnerCampaignService.ts
export class PartnerCampaignService {
  async createCampaign(partnerId, campaignData);
  async trackCampaignLead(campaignId, leadData);
  async updateCampaignMetrics(campaignId, metrics);
  async calculateCampaignRoi(campaignId);
}

// server/services/partnerDealService.ts
export class PartnerDealService {
  async registerDeal(partnerId, dealData);
  async approveDealRegistration(dealId);
  async updateDealStage(dealId, newStage);
  async calculateInfluencedPipeline(partnerId);
  async calculateDealCommission(dealId);
}
```

---

## Dependencies

**Required for Phase 3:**

- ✅ Phase 1 Partner Portal (complete)
- ✅ Phase 2 MDF & Onboarding (complete)
- CRM integration (optional but recommended)
- Email notification system (Resend already configured)

**Blocked by:**

- None - Phase 3 can proceed immediately

---

## ROI Projection

**Investment:**

- Development: 2 weeks (Phase 3 build)
- Partner success time: 4 hours/week (QBR prep, campaign support)

**Expected Returns (by Week 16):**

- Partner-influenced pipeline: $500K-1M
- Partner-sourced ARR: $150K-300K
- Co-marketing leads: 100-200
- Campaign-influenced pipeline: $250K-500K

**ROI:** 10-15x investment in first 90 days

---

## Next Steps

1. Review and approve Phase 3 spec
2. Create database migrations for Phase 3 tables
3. Build backend services and API endpoints
4. Create frontend components
5. Test with pilot Gold partner
6. Launch Phase 3 features to all Gold/Platinum partners

---

**Status**: Ready to implement
**Owner**: Partner Channel Team
**Created**: January 30, 2026
