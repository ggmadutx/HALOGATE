# Halogate Admin Portal Operations Manual

**Version:** 1.5  
**Effective Date:** January 11, 2026  
**Document Owner:** Platform Operations Team  
**Classification:** Internal Use Only

**Recent Updates (v1.5):**

- Added Role-Based View Enhancements feature (Section 32)
- 10 user role personas with persona-specific dashboard configurations
- Dashboard Preset Selector with 7 preset options
- Today's Focus Widget with role-specific priority metrics
- Workflow Mode System with 5 contextual modes (Audit Prep, Incident Response, DSAR Processing, Policy Review, Vendor Assessment)
- WorkflowContextPanel floating contextual panel with mobile FAB support
- Mission Control API endpoints for focus metrics and preferences

**Previous Updates (v1.4):**

- Added 7-Stage Client Onboarding Workflow (Section 5.6)
- Visual pipeline with Deal Registration → Legal → Provisioning → Migration → Monitoring → Handover → Billing stages
- 25+ tracked tasks with ownership labels (Admin/Partner/System/Client)
- 6 legal documents tracked in Stage 1 (MSA, SOW, DPA, NDA, SLA)
- Invoice generation trigger at workflow completion
- Automation indicators for system-executed tasks

**Previous Updates (v1.3):**

- Comprehensive rewrite of Section 12 (Reseller Partner Operations)
- Added MDF Management documentation (Gold+ tiers)
- Added QBR Scheduling procedures
- Added Partner Specializations (10 types)
- Added Deal Registration & Protection workflows
- Added Admin Partner Viewing capabilities
- Updated tier structure (Registered/Silver/Gold/Platinum with ARR thresholds)
- Added Partner API Reference section

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Platform Overview](#2-platform-overview)
3. [Roles and Responsibilities](#3-roles-and-responsibilities)
4. [Daily Operations](#4-daily-operations)
5. [Client Onboarding](#5-client-onboarding)
6. [Team Invitation Management](#6-team-invitation-management)
7. [Helpdesk Operations](#7-helpdesk-operations)
8. [Tenant Health Monitoring](#8-tenant-health-monitoring)
9. [Platform Monitoring (Morning Pulse)](#9-platform-monitoring-morning-pulse)
10. [Integration & Connector Management](#10-integration--connector-management)
11. [KMS Management](#11-kms-management)
12. [Reseller Partner Operations](#12-reseller-partner-operations)
13. [Customer Assistance Policies](#13-customer-assistance-policies)
14. [Escalation Procedures](#14-escalation-procedures)
15. [Incident Response](#15-incident-response)
16. [Security Protocols](#16-security-protocols)
17. [Maintenance Procedures](#17-maintenance-procedures)
18. [Appendices](#18-appendices)
19. [Platform Staff Management (IAM)](#19-platform-staff-management-iam)
20. [Ecosystem Synchronization Architecture](#20-ecosystem-synchronization-architecture)
21. [Production Safety Persistence](#21-production-safety-persistence)
22. [Admin Dashboard Seeding](#22-admin-dashboard-seeding)
23. [Blockchain Compliance Readiness System](#23-blockchain-compliance-readiness-system)
24. [Platform Feature Verification Summary](#24-platform-feature-verification-summary)
25. [Template Content Studio Operations](#25-template-content-studio-operations)
26. [Database Operations and Maintenance](#26-database-operations-and-maintenance)
27. [Cache Management](#27-cache-management)
28. [Compliance Score System](#28-compliance-score-system)
29. [API Reference for Admin Operations](#29-api-reference-for-admin-operations)
30. [Troubleshooting Guide](#30-troubleshooting-guide)
31. [Operational Checklists](#31-operational-checklists)
32. [Role-Based View Enhancements](#32-role-based-view-enhancements)

---

## 1. Introduction

### 1.1 Purpose

This Operations Manual provides comprehensive guidance for Halogate platform staff to operate the Admin Portal effectively. It ensures operational continuity, consistent customer service, and adherence to security protocols regardless of which team member is on duty.

### 1.2 Scope

This manual covers:

- All Halogate Admin Portal functions and workflows
- Customer and reseller assistance policies
- Platform monitoring and maintenance procedures
- Security protocols and incident response
- Escalation paths and decision-making frameworks

### 1.3 Intended Audience

- Platform Operations Staff
- Customer Success Team Members
- Technical Support Engineers
- New Hires in Operations Roles

### 1.4 How to Use This Manual

1. Read Sections 1-3 for foundational understanding
2. Reference specific sections as needed during daily operations
3. Follow checklists and procedures exactly as documented
4. Escalate according to defined paths when procedures don't cover a situation

---

## 2. Platform Overview

### 2.1 What is Halogate?

Halogate is an enterprise privacy compliance platform designed for Web3 and blockchain companies. It serves as the authoritative System of Record for governance, risk, and compliance (GRC) program activities.

**Target Markets:** Crypto exchanges, DeFi protocols, stablecoin issuers, NFT marketplaces, DAOs, and digital asset custodians.

**Supported Frameworks:**

- GDPR (General Data Protection Regulation)
- CCPA/CPRA (California Consumer Privacy Act)
- HIPAA (Health Insurance Portability and Accountability Act)
- SOC 2 Type II
- ISO 27001/27701
- MiCA (Markets in Crypto-Assets Regulation)
- DORA (Digital Operational Resilience Act)
- VASP licensing requirements
- Travel Rule compliance

### 2.2 Platform Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    HALOGATE PLATFORM                            │
├─────────────────┬─────────────────┬─────────────────────────────┤
│  PUBLIC PORTAL  │ CUSTOMER PORTAL │    ADMIN PORTAL             │
│  (Marketing)    │ (Client Use)    │    (Internal Ops)           │
├─────────────────┼─────────────────┼─────────────────────────────┤
│ - Landing Page  │ - Dashboard     │ - Client Onboarding         │
│ - Pricing       │ - Policies      │ - Helpdesk                  │
│ - Demos         │ - DSAR Mgmt     │ - Tenant Health             │
│ - Trust Center  │ - Training      │ - Morning Pulse             │
│ - DSAR Portal   │ - Controls      │ - KMS Management            │
│ - Guides        │ - Reports       │ - Partner Management        │
└─────────────────┴─────────────────┴─────────────────────────────┘
```

### 2.3 Admin Portal Access

**URL:** `/halogate-admin/*`

**Access Requirements:**

- Platform staff authentication via Replit Auth
- Platform staff email domain verification
- Active staff account status

**Navigation:**

1. Log in with your platform staff credentials
2. Access admin routes via the sidebar "Admin Portal" link
3. Navigate between admin sections using the admin sidebar

---

## 3. Roles and Responsibilities

### 3.1 Platform Staff Roles

| Role                     | Primary Responsibilities                                 | Access Level   |
| ------------------------ | -------------------------------------------------------- | -------------- |
| Platform Administrator   | Full system access, user management, critical operations | Full Admin     |
| Operations Specialist    | Daily monitoring, client onboarding, helpdesk            | Standard Admin |
| Customer Success Manager | Client relationships, onboarding support, escalations    | Limited Admin  |
| Technical Support        | Issue troubleshooting, technical guidance                | Support Access |

### 3.2 Customer Roles (for reference)

| Role               | Description                | What They Can Do                           |
| ------------------ | -------------------------- | ------------------------------------------ |
| Organization Admin | Primary client contact     | Full org access, team management, settings |
| Compliance Officer | Day-to-day compliance work | Policies, DSARs, controls, reports         |
| Auditor            | Review and audit functions | Read-only access to compliance data        |
| Viewer             | Basic access               | View dashboards and reports only           |

### 3.3 Responsibility Matrix

| Function                    | Platform Staff   | Customer Admin | Reseller       |
| --------------------------- | ---------------- | -------------- | -------------- |
| Create client org           | YES              | NO             | Submit request |
| Send invitations            | YES              | YES (own org)  | NO             |
| Configure regulations       | Assist           | YES            | NO             |
| Generate policies           | NO (automated)   | YES            | NO             |
| Answer compliance questions | Redirect to docs | N/A            | N/A            |
| Technical support           | YES              | N/A            | Limited        |
| Billing inquiries           | Escalate         | N/A            | N/A            |

---

## 4. Daily Operations

### 4.1 Morning Checklist

Complete these tasks every morning before 9:00 AM local time:

```
□ 1. Log into Admin Portal
□ 2. Check Morning Pulse dashboard for alerts
□ 3. Review overnight tenant health exceptions
□ 4. Check helpdesk queue for urgent tickets
□ 5. Verify all integrations are healthy (green status)
□ 6. Review pending client invitations
□ 7. Check reseller submissions queue
□ 8. Document any issues in daily log
```

### 4.2 Morning Pulse Review

**Location:** Admin Portal > Morning Pulse

**What to Check:**

1. **Tenant Health Summary**
   - Green: All systems normal
   - Yellow: Minor issues requiring attention
   - Red: Critical issues requiring immediate action

2. **Exception Alerts**
   - Failed automation tasks
   - Overdue compliance deadlines
   - Integration connection failures

3. **Key Metrics**
   - Active tenant count
   - DSARs processed in last 24h
   - Policy generation queue

### 4.3 End of Day Checklist

```
□ 1. Clear helpdesk queue (or escalate remaining)
□ 2. Complete pending client onboardings
□ 3. Document any unresolved issues
□ 4. Update handoff notes for next shift
□ 5. Verify no critical alerts pending
□ 6. Log out of admin portal
```

---

## 5. Client Onboarding

### 5.1 Onboarding Overview

Client onboarding creates a new organization in Halogate and invites the primary contact to access the platform.

**Two Methods:**

1. **New Organization** - Create org and send invitation
2. **Existing Organization** - Add users to existing org

### 5.2 New Client Onboarding Procedure

**Location:** Admin Portal > Client Onboarding > Invitations Tab

**Step-by-Step:**

1. **Navigate to Invitations Tab**
   - Click "Client Onboarding" in admin sidebar
   - Select "Invitations" tab

2. **Select "Create New Organization"**
   - Choose "Create new organization" from dropdown
   - This enables organization detail fields

3. **Enter Organization Details**

   ```
   Organization Name: [Full legal name]
   Industry: [Select from dropdown]
   Size: [Select employee range]
   Primary Contact Email: [verified email]
   Primary Contact First Name: [required]
   Primary Contact Last Name: [required]
   ```

4. **Set User Role**
   - New org contacts should be "Admin" role
   - This gives them full access to configure their org

5. **Review and Send**
   - Click "Send Invitation"
   - System generates secure 32-character token
   - Invitation valid for 72 hours

6. **Confirm Success**
   - Copy invitation link if needed for manual distribution
   - Invitation appears in pending list

### 5.3 Adding Users to Existing Organization

1. Select existing organization from dropdown
2. Enter new user's email and name
3. Assign appropriate role (usually NOT admin)
4. Send invitation

### 5.4 Invitation Lifecycle

```
Created → Pending → [User clicks link] → Activated
                  → [72 hours pass] → Expired
                  → [Staff action] → Revoked
```

### 5.5 Troubleshooting Invitations

| Issue                     | Solution                                         |
| ------------------------- | ------------------------------------------------ |
| User didn't receive email | Copy link manually, send via alternative channel |
| Invitation expired        | Revoke old invitation, create new one            |
| User can't activate       | Verify they're logged in with correct email      |
| Wrong role assigned       | Revoke, create new invitation with correct role  |

### 5.6 Client Onboarding Workflow (7-Stage Pipeline)

**Location:** Admin Portal > Client Onboarding > Workflow Tab

The Workflow tab provides a visual pipeline view of the complete client onboarding lifecycle. Each client progresses through 7 stages (Stage 0 through Stage 6) with automated and manual tasks tracked in real-time.

#### Workflow Stages

```
Stage 0: Deal Registration
    ↓
Stage 1: Legal & Compliance
    ↓
Stage 2: Technical Provisioning
    ↓
Stage 3: Data Migration & Validation
    ↓
Stage 4: Observability Integration
    ↓
Stage 5: Handover & Training
    ↓
Stage 6: Billing & Invoice
```

#### Stage 0: Deal Registration

**Owner:** Partner (or Direct Sales)  
**Typical Duration:** 1-3 days

| Task                 | Description                             | Owner   | Automatable |
| -------------------- | --------------------------------------- | ------- | ----------- |
| Partner Registration | Reseller submits deal in Partner Portal | Partner | No          |
| Deal Review          | Admin evaluates opportunity details     | Admin   | No          |
| Client Verification  | Confirm client identity and legitimacy  | Admin   | Partial     |
| Approval             | Approve or reject deal, set tier        | Admin   | No          |

#### Stage 1: Legal & Compliance

**Owner:** Admin + Client  
**Typical Duration:** 3-7 days

| Task                | Description                               | Owner  | Automatable |
| ------------------- | ----------------------------------------- | ------ | ----------- |
| Contract Generation | Generate MSA, SOW, DPA from templates     | System | Yes         |
| Legal Review        | Admin reviews terms, customizes if needed | Admin  | No          |
| Client Signature    | Client signs all required documents       | Client | No          |

**Documents Required:**

- MSA (Master Service Agreement) - Required
- SOW (Statement of Work) - Required
- DPA (Data Processing Agreement) - Required
- NDA (Non-Disclosure Agreement) - Optional
- SLA (Service Level Agreement) - Enterprise tier only

#### Stage 2: Technical Provisioning

**Owner:** System + Admin  
**Typical Duration:** 1-2 hours

| Task                | Description                        | Owner  | Automatable |
| ------------------- | ---------------------------------- | ------ | ----------- |
| Tenant Provisioning | Create isolated tenant environment | System | Yes         |
| Role Configuration  | Set up RBAC based on contract      | System | Yes         |
| Integration Setup   | Configure SSO, API keys if needed  | Admin  | No          |

#### Stage 3: Data Migration & Validation

**Owner:** System  
**Typical Duration:** 2-24 hours (depends on data volume)

| Task                   | Description                                | Owner  | Automatable |
| ---------------------- | ------------------------------------------ | ------ | ----------- |
| Schema Validation      | Test import to staging environment         | System | Yes         |
| Regulatory Scan        | PII detection, prohibited data types check | System | Yes         |
| Integrity Verification | Row counts match source manifest           | System | Yes         |

#### Stage 4: Observability Integration

**Owner:** System  
**Typical Duration:** 15-30 minutes

| Task             | Description                                   | Owner  | Automatable |
| ---------------- | --------------------------------------------- | ------ | ----------- |
| Dashboard Update | Morning Pulse + Grafana pick up new tenant_id | System | Yes         |
| Custom Alerts    | Dedicated P99 latency alerts for SLA clients  | System | Yes         |
| Log Filtering    | Verify logs tagged with tenant_id for triage  | System | Yes         |

#### Stage 5: Handover & Training

**Owner:** Admin + System  
**Typical Duration:** 1-3 days

| Task                       | Description                                     | Owner  | Automatable |
| -------------------------- | ----------------------------------------------- | ------ | ----------- |
| Support Documentation      | 1-page Tenant Profile for on-call team          | Admin  | No          |
| Client Welcome Kit         | Credentials + How to Report a Bug guide         | System | Yes         |
| Primary Contact Invitation | Send platform access invitation to client admin | System | Yes         |

#### Stage 6: Billing & Invoice

**Owner:** System + Admin  
**Typical Duration:** Immediate

| Task                      | Description                             | Owner  | Automatable |
| ------------------------- | --------------------------------------- | ------ | ----------- |
| Billing Account Creation  | Auto-created with org profile           | System | Yes         |
| Payment Terms Assignment  | Net 15/30/45/60 or Due on Receipt       | Admin  | No          |
| Tax Rate Calculation      | US state SaaS tax or country VAT        | System | Yes         |
| Invoice Generation        | Generate first subscription invoice     | System | Yes         |
| Invoice Delivery          | Email PDF to client billing contact     | System | Yes         |
| Partner Commission Record | Record commission based on partner tier | System | Yes         |

**Documents Generated:**

- Subscription Invoice (INV) - First billing period invoice

#### Invoice Generation Trigger

When all stages are marked complete, the Workflow tab displays a completion card with:

- Confirmation of successful onboarding
- "Generate First Invoice" button
- Link to view/download invoice after generation

**API Endpoint:** `POST /api/admin/billing/generate-onboarding-invoice`

#### Task Ownership Legend

| Owner   | Color  | Description                      |
| ------- | ------ | -------------------------------- |
| Admin   | Purple | Halogate staff action required   |
| Partner | Blue   | Reseller partner action required |
| System  | Green  | Automated by platform            |
| Client  | Amber  | Customer action required         |

#### Automation Indicators

Tasks marked with ⚡ "Auto" badge can be automated. System-owned tasks with this badge execute automatically when their stage becomes active.

#### Demo Mode

When the Workflow tab displays "Sample Data" badge next to the client name, it is showing demonstration data for UI review purposes. In production:

- Real client workflow progress is fetched from the database
- Tasks are marked complete via API mutations
- Invoice generation creates persisted billing records

The sample data showcases the full 7-stage workflow with a partially-completed example (Stages 0-1 complete, Stage 2 in progress).

---

## 6. Team Invitation Management

### 6.1 Platform Staff Invitations vs. Org Admin Invitations

| Aspect                    | Platform Staff                   | Org Admin                         |
| ------------------------- | -------------------------------- | --------------------------------- |
| Creates invitations for   | Any organization                 | Their own organization only       |
| Access via                | Admin Portal > Client Onboarding | Customer Portal > Settings > Team |
| Can create orgs           | YES                              | NO                                |
| Can revoke any invitation | YES (all orgs)                   | YES (own org only)                |

### 6.2 Monitoring Invitation Status

**Location:** Admin Portal > Client Onboarding > Invitations Tab

**Status Indicators:**

- **Pending** (yellow): Awaiting user activation
- **Accepted** (green): User successfully activated
- **Expired** (gray): 72-hour window passed
- **Revoked** (red): Manually cancelled

### 6.3 Revoking Invitations

Use revocation when:

- Invitation sent to wrong email
- Employee no longer joining organization
- Security concern with invitation link

**Procedure:**

1. Locate invitation in list
2. Click revoke button
3. Confirm revocation
4. Create new invitation if needed

---

## 7. Helpdesk Operations

### 7.1 Helpdesk Overview

The helpdesk manages support tickets from customers and resellers.

**Location:** Admin Portal > Helpdesk

### 7.2 Ticket Priority Levels

| Priority | Response SLA | Resolution SLA | Examples                            |
| -------- | ------------ | -------------- | ----------------------------------- |
| Critical | 1 hour       | 4 hours        | Platform outage, data breach        |
| High     | 4 hours      | 24 hours       | Feature broken, compliance deadline |
| Medium   | 24 hours     | 72 hours       | Configuration help, questions       |
| Low      | 48 hours     | 1 week         | Enhancement requests, feedback      |

### 7.3 Ticket Handling Procedure

1. **Triage New Tickets**
   - Review ticket details
   - Assign priority based on impact
   - Assign to appropriate team member

2. **Initial Response**
   - Acknowledge receipt within SLA
   - Request additional information if needed
   - Set expectations for resolution

3. **Investigation**
   - Review customer's organization data
   - Check system logs for errors
   - Consult documentation

4. **Resolution**
   - Implement fix or provide guidance
   - Document solution in ticket
   - Verify with customer

5. **Closure**
   - Confirm customer satisfaction
   - Close ticket with resolution notes
   - Update knowledge base if applicable

### 7.4 Common Ticket Types and Responses

| Ticket Type              | Standard Response                                         |
| ------------------------ | --------------------------------------------------------- |
| "How do I..."            | Direct to relevant documentation, offer brief guidance    |
| "Feature not working"    | Gather details, check system status, troubleshoot         |
| "Need compliance advice" | DO NOT provide legal advice, redirect to their legal team |
| "Billing question"       | Escalate to billing team                                  |
| "Data export request"    | Verify requester authorization, follow data export SOP    |

---

## 8. Tenant Health Monitoring

### 8.1 Overview

Tenant Health Monitoring provides real-time visibility into customer organization status.

**Location:** Admin Portal > Tenant Health Monitoring

### 8.2 Health Indicators

| Indicator          | Green         | Yellow               | Red                  |
| ------------------ | ------------- | -------------------- | -------------------- |
| Integration Status | All connected | 1-2 issues           | Critical failures    |
| Compliance Score   | >80%          | 60-80%               | <60%                 |
| DSAR Processing    | On track      | Approaching deadline | Overdue              |
| User Activity      | Normal        | Low engagement       | No activity 30+ days |

### 8.3 Exception-Based Monitoring

The system alerts you only when action is needed:

**When to Act:**

- Yellow indicators > 24 hours
- Red indicators (immediate)
- Sudden score drops > 10%

**When to Monitor:**

- New tenants (first 30 days)
- Tenants approaching renewal
- Tenants with recent incidents

### 8.4 Proactive Outreach Triggers

Contact customer when:

- Compliance score drops below 70%
- No login activity for 14+ days
- Multiple integration failures
- Approaching regulatory deadline

---

## 9. Platform Monitoring (Morning Pulse)

### 9.1 Morning Pulse Automation

**Location:** Admin Portal > Morning Pulse

The Morning Pulse provides automated daily health checks:

### 9.2 Daily Pulse Checklist

```
SYSTEM HEALTH
□ All services operational
□ Database connections stable
□ API response times normal (<500ms)
□ No error spikes in logs

TENANT HEALTH
□ Review exception list
□ No critical tenant alerts
□ Integration health across tenants

AUTOMATION STATUS
□ Scheduled tasks completed
□ No failed automation jobs
□ Webhook delivery success rate >99%

SECURITY
□ No security alerts
□ No unusual login patterns
□ Rate limiting functioning normally
```

### 9.3 Responding to Pulse Alerts

| Alert Type        | Immediate Action              | Escalation Trigger        |
| ----------------- | ----------------------------- | ------------------------- |
| Service Down      | Check status, attempt restart | Down >15 minutes          |
| High Error Rate   | Review logs, identify cause   | Affecting >10% of tenants |
| Failed Automation | Retry manually, investigate   | >3 consecutive failures   |
| Security Alert    | Lock affected accounts        | Any confirmed breach      |

---

## 10. Integration & Connector Management

### 10.1 Overview

Halogate supports 54 third-party connectors organized into tier-based access levels. Connectors are lazy-loaded on demand to optimize system performance.

**Location:** Customer Portal > Integrations

### 10.2 Connector Tier Access Matrix

| Tier           | Available Connectors                                                                                                                | Category               |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| Essentials/DIY | Slack, Microsoft Teams, Zoom                                                                                                        | Communication          |
| Starter        | + Okta, Auth0, Azure AD                                                                                                             | Identity Providers     |
| Professional   | + AWS, GCP, Azure, GitHub, GitLab, Jira, ServiceNow, Workday, BambooHR, Salesforce, HubSpot                                         | Cloud, Dev, HR, CRM    |
| Enterprise     | + CrowdStrike, Splunk, Datadog, Qualys, Tenable, Varonis, Proofpoint, SentinelOne, Palo Alto, Cloudflare, OneTrust, BigID, Collibra | Security, GRC, Network |
| Enterprise+    | All 54 connectors                                                                                                                   | Full Access            |

**Customer Upgrade Triggers:**

- When a customer needs a connector above their tier, they see an upgrade prompt
- Document upgrade requests in helpdesk for Customer Success follow-up

### 10.3 Connector Health Monitoring

The Unified Resilience Bus consolidates health signals from 109 systems:

**Status Indicators:**
| Status | Meaning | Action Required |
|--------|---------|-----------------|
| Healthy | Operating normally | None |
| Degraded | Partial functionality | Monitor, may self-recover |
| Unhealthy | Not operational | Investigate immediately |
| Unknown | No health data yet | Wait for first health check |

**Important:** Systems register health status on first actual health probe, not on startup. A system showing "Unknown" status has simply not been used yet.

### 10.4 Connection Pool Management

Connectors use connection pooling to optimize resource usage:

- **Max Pool Size:** 50 connections per connector
- **Connection TTL:** 5 minutes idle timeout
- **Auto-Cleanup:** Runs every 5 minutes

**Troubleshooting:**

- If a connector shows degraded performance, check pool utilization
- Connection exhaustion triggers automatic scaling back
- Stale connections are automatically cleaned up

### 10.5 Circuit Breaker Status

Each connector has a circuit breaker that prevents cascading failures:

| State     | Description                 | Behavior                       |
| --------- | --------------------------- | ------------------------------ |
| Closed    | Normal operation            | Requests pass through          |
| Open      | Failures exceeded threshold | Requests immediately fail-fast |
| Half-Open | Testing recovery            | Limited requests allowed       |

**Recovery:** Circuit breakers automatically attempt recovery after 30 seconds in open state.

### 10.6 Responding to Connector Issues

**Customer Reports Connector Not Working:**

1. Check connector health status in Resilience Dashboard
2. Verify customer's subscription tier includes the connector
3. Check if circuit breaker is open (indicates external service issues)
4. Review connector error logs for specific failure reasons
5. If external service issue, advise customer to retry later
6. If platform issue, escalate to Technical Support

### 10.7 Blockchain Customer Integration Management

**Overview:** Blockchain businesses (exchanges, DeFi protocols, custodians, etc.) connect their systems to Halogate for compliance services via 6 connection types.

**Location:** Blockchain Hub > System Connections (or directly at `/blockchain-connections`)

**Connection Types:**

| Type                | Use Case                          | Typical Latency |
| ------------------- | --------------------------------- | --------------- |
| API Direct          | Real-time sync with customer APIs | <100ms          |
| Webhook Inbound     | Event-driven compliance checks    | <500ms          |
| Travel Rule Network | VASP-to-VASP via TRISA/Notabene   | 1-5s            |
| RPC Node            | Direct blockchain node monitoring | <50ms           |
| Batch Upload        | Historical data import (CSV/JSON) | Async           |
| Custody API         | Fireblocks, BitGo integration     | 100-500ms       |

**Supported Customer Types:**

- Centralized Exchange, Decentralized Exchange, DeFi Protocol
- Stablecoin Issuer, NFT Marketplace, DAO
- Custodian, Payment Processor, Wallet Provider, Bridge Operator

**Onboarding a New Blockchain Customer:**

1. Customer navigates to Blockchain Hub > System Connections
2. Complete 4-step wizard: Business Type → Connection Type → Configure → Review
3. System provisions connection and runs health check
4. Admin verifies connection appears in dashboard with "Active" status
5. Enable compliance features (Travel Rule, MiCA Reporting, Transaction Monitoring)

**Health Monitoring:**

- Health Score (0-100): Based on uptime, latency, error rate, data quality
- Alert thresholds: Score <80 triggers review, <50 triggers escalation
- Sync status: Track last successful sync and any errors

**Admin Actions:**

- **Test Connection:** Verify endpoint reachability and authentication
- **Sync Now:** Trigger manual data sync for a connection
- **View Events:** Review recent connection events and audit log
- **Edit/Delete:** Modify configuration or remove connection

**Troubleshooting:**
| Issue | Check | Resolution |
|-------|-------|------------|
| Connection refused | Firewall/security groups | Customer whitelists Halogate IPs |
| Auth failed | API key expiry | Regenerate credentials in dashboard |
| Sync delays | RPC node status | Verify node is fully synced |
| Data validation errors | Payload format | Review webhook payload structure |

**Reference:** See `docs/blockchain-integration-playbook.md` for detailed integration guidance.

---

## 11. KMS Management

### 11.1 Overview

Key Management System (KMS) handles encryption keys for tenant data protection.

**Location:** Admin Portal > KMS Management

### 11.2 Key Types

| Key Type    | Purpose                  | Rotation Schedule |
| ----------- | ------------------------ | ----------------- |
| Master Key  | Encrypts tenant keys     | Annual            |
| Tenant Key  | Encrypts tenant data     | Quarterly         |
| Session Key | Encrypts active sessions | Daily (automatic) |

### 11.3 Key Rotation Procedure

**CRITICAL: Key rotation requires extreme caution**

1. **Pre-Rotation Checks**
   - Verify backup systems operational
   - Confirm low-traffic window
   - Notify affected teams

2. **Execute Rotation**
   - Initiate rotation from KMS dashboard
   - Monitor progress indicator
   - Do NOT interrupt process

3. **Post-Rotation Verification**
   - Verify all tenants can access data
   - Check for decryption errors in logs
   - Confirm backup encryption updated

### 11.4 Emergency Key Recovery

If key issues occur:

1. DO NOT attempt manual fixes
2. Escalate to Platform Administrator immediately
3. Document exact error messages
4. Preserve all logs

---

## 12. Reseller Partner Operations

### 12.1 Reseller Program Overview

Resellers (partners) deliver compliance-as-a-service to their clients using Halogate's platform. The program includes tier-based benefits, commission structures, and specialized tools for partner success.

**Access:** Partners access their portal at `/partners/portal`
**Admin View:** Platform staff can view any partner's portal via Admin Portal > Partner Analytics

### 12.2 Partner Tier Structure

| Tier           | ARR Threshold | Client Count | Commission Rate | MDF Eligible      |
| -------------- | ------------- | ------------ | --------------- | ----------------- |
| **Registered** | $0            | 0-2 clients  | 20%             | No                |
| **Silver**     | $150K+        | 3+ clients   | 25%             | No                |
| **Gold**       | $400K+        | 8+ clients   | 30%             | Yes (up to $500K) |
| **Platinum**   | $1M+          | 15+ clients  | 35%             | Yes (up to $1.5M) |

**Tier Benefits Progression:**

- **Registered**: Basic portal access, client submission, commission tracking
- **Silver**: + Deal protection (90 days), basic training resources
- **Gold**: + MDF access, specialization certifications, QBR scheduling, dedicated partner manager
- **Platinum**: + Priority support, executive QBRs, co-marketing opportunities, premium MDF allocation

### 12.3 Marketing Development Funds (MDF)

**Location:** Partner Portal > MDF Management (Gold+ tiers only)

**MDF Request Categories:**
| Category | Description | Typical Approval |
|----------|-------------|------------------|
| Event Sponsorship | Trade shows, conferences, webinars | 48-72 hours |
| Digital Campaign | Paid ads, social media, email | 24-48 hours |
| Content Marketing | Whitepapers, case studies, blogs | 24-48 hours |
| Sales Enablement | Sales training, demo materials | 24-48 hours |
| Partner Certification | Training programs, certifications | Immediate |

**MDF Budget Allocation (Annual):**

- Gold Partners: Up to $500,000
- Platinum Partners: Up to $1,500,000

**MDF Request Processing:**

1. Partner submits request via Partner Portal
2. Admin reviews in Partner Analytics dashboard
3. Approve/reject with notes
4. Budget automatically adjusted upon approval

**API Endpoints:**

- `GET /api/partners/:partnerId/mdf-budgets` - View partner's MDF budgets
- `GET /api/partners/:partnerId/mdf-requests` - View partner's MDF requests
- `POST /api/partners/:partnerId/mdf-requests` - Submit new MDF request
- `PATCH /api/admin/mdf-requests/:requestId` - Approve/reject request (admin only)

### 12.4 Quarterly Business Reviews (QBR)

**Location:** Partner Portal > QBR Scheduling (Gold+ tiers only)

QBRs are scheduled strategic sessions between partners and their dedicated Halogate partner managers.

**QBR Session Types:**
| Type | Frequency | Duration | Attendees |
|------|-----------|----------|-----------|
| Performance Review | Quarterly | 60 min | Partner manager + Partner leadership |
| Strategy Planning | Bi-annual | 90 min | Executive sponsors |
| Pipeline Review | Monthly (Platinum) | 45 min | Sales teams |

**QBR Status Tracking:**

- **Scheduled**: Confirmed date/time set
- **Completed**: Session conducted, notes recorded
- **Cancelled**: Session cancelled with reason
- **Rescheduled**: Moved to new date

**API Endpoints:**

- `GET /api/partners/:partnerId/qbr-sessions` - View partner's QBR sessions
- `POST /api/partners/:partnerId/qbr-sessions` - Schedule new QBR
- `PATCH /api/qbr-sessions/:sessionId` - Update session details

### 12.5 Partner Specializations

**Location:** Partner Portal > Specializations

Partners can earn specialization badges by demonstrating expertise in specific compliance domains.

**Available Specializations (10 total):**
| Specialization | Requirements | Benefits |
|---------------|--------------|----------|
| **HIPAA** | 5+ HIPAA clients, certification exam | Healthcare vertical leads |
| **SOC 2** | 8+ SOC 2 implementations | Enterprise referrals |
| **Blockchain** | 3+ blockchain clients, MiCA training | Web3 client pipeline |
| **GDPR** | EU presence, GDPR certification | European market access |
| **ISO 27001** | 5+ ISO implementations | Enterprise trust signals |
| **Enterprise** | $500K+ ARR, 15+ clients | Premier partner status |
| **MiCA** | EU crypto compliance training | Crypto exchange referrals |
| **DORA** | Financial services expertise | FinTech partnerships |
| **PCI DSS** | Payment processing clients | E-commerce referrals |
| **FedRAMP** | Government compliance experience | Public sector leads |

**Specialization Status:**

- **Earned**: Requirements met, badge active
- **In Progress**: Working toward certification
- **Expired**: Requires re-certification

**API Endpoints:**

- `GET /api/partners/:partnerId/specializations` - View partner's specializations

### 12.6 Deal Registration & Protection

**Location:** Partner Portal > Deal Registration

Partners can register client opportunities for deal protection.

**Protection Periods by Tier:**
| Tier | Protection Period | Extension Available |
|------|------------------|---------------------|
| Registered | None | No |
| Silver | 90 days | No |
| Gold | 120 days | Yes (30 days) |
| Platinum | 180 days | Yes (60 days) |

**Deal Status Lifecycle:**

```
Submitted → Under Review → Approved → Active → Won/Lost/Expired
                        ↘ Rejected
```

**API Endpoints:**

- `GET /api/partners/:partnerId/deals` - View partner's registered deals
- `POST /api/partners/:partnerId/deals` - Register new deal

### 12.7 Commission Tracking

Commissions are calculated automatically based on tier rates.

**Commission Calculation:**

- Applied to client's first-year ARR
- Rate based on partner tier at time of close
- Monthly commission reports generated automatically

**Commission Status:**
| Status | Description |
|--------|-------------|
| Pending | Client signed, awaiting first payment |
| Accrued | Payment received, commission calculated |
| Paid | Commission paid to partner |
| Disputed | Under review for adjustment |

**API Endpoints:**

- `GET /api/partners/:partnerId/commissions` - View partner's commissions

### 12.8 Admin Partner Viewing

**Location:** Admin Portal > Partner Analytics

Platform staff (halogate_admin, halogate_support roles) can view any partner's portal to assist with support, review performance, or conduct audits.

**How to Access:**

1. Navigate to Admin Portal > Partner Analytics
2. Select partner from dropdown (shows all partners)
3. View partner's full dashboard including:
   - Performance metrics
   - Client submissions
   - Commission history
   - MDF requests and budgets
   - QBR schedule
   - Earned specializations

**Admin-Only Capabilities:**

- Approve/reject MDF requests
- Schedule QBR sessions on behalf of partners
- View all partner financial data
- Export partner performance reports

### 12.9 Client Submission Processing

**Location:** Admin Portal > Partner Management > Submissions

**Procedure:**

1. **Review Submission**
   - Verify client information complete
   - Check reseller authorization
   - Validate pricing tier eligibility

2. **Process Approval**
   - Click "Approve" if valid
   - System auto-provisions client org
   - Invitation sent to client contact

3. **Handle Rejections**
   - Document rejection reason
   - Notify reseller with explanation
   - Suggest corrections if applicable

### 12.10 Reseller Support Boundaries

| We DO                                | We DO NOT                                           |
| ------------------------------------ | --------------------------------------------------- |
| Process client submissions           | Sell directly to reseller's clients                 |
| Provide reseller portal access       | Provide training to reseller's clients              |
| Answer reseller's platform questions | Provide compliance advice to clients                |
| Troubleshoot technical issues        | Handle billing disputes between reseller and client |
| Process MDF requests                 | Fund activities outside approved categories         |
| Schedule QBR sessions                | Guarantee specific outcomes from QBRs               |

### 12.11 Partner API Reference

All partner endpoints require authentication and appropriate role permissions.

**Core Partner Endpoints:**
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/partners/:partnerId/profile` | GET | Partner profile and tier |
| `/api/partners/:partnerId/stats` | GET | Performance statistics |
| `/api/partners/:partnerId/commissions` | GET | Commission history |
| `/api/partners/:partnerId/submissions` | GET | Client submissions |

**MDF Endpoints (Gold+ only):**
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/partners/:partnerId/mdf-budgets` | GET | MDF budget allocations |
| `/api/partners/:partnerId/mdf-requests` | GET | MDF request history |
| `/api/partners/:partnerId/mdf-requests` | POST | Submit MDF request |
| `/api/admin/mdf-requests/:id` | PATCH | Approve/reject (admin) |

**QBR Endpoints (Gold+ only):**
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/partners/:partnerId/qbr-sessions` | GET | QBR session history |
| `/api/partners/:partnerId/qbr-sessions` | POST | Schedule new session |

**Specialization Endpoints:**
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/partners/:partnerId/specializations` | GET | Partner specializations |

**Admin Partner Endpoints:**
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/admin/partners/:partnerId` | GET | Full partner profile |
| `/api/admin/partners/:partnerId/stats` | GET | Partner statistics |
| `/api/admin/partners/:partnerId/pipeline` | GET | Partner pipeline |

---

## 13. Customer Assistance Policies

### 18.1 What We DO Assist With

| Category         | Examples                          | Response                   |
| ---------------- | --------------------------------- | -------------------------- |
| Platform Access  | Login issues, invitation problems | Direct assistance          |
| Feature Guidance | How to use platform features      | Guide to docs + brief help |
| Technical Issues | Errors, bugs, integrations        | Troubleshoot and fix       |
| Configuration    | Setting up workflows, automation  | Guidance with boundaries   |
| Data Exports     | Requesting their own data         | Verify and process         |

### 18.2 What We DO NOT Assist With

| Category                               | Why Not                 | What to Say                                                                                   |
| -------------------------------------- | ----------------------- | --------------------------------------------------------------------------------------------- |
| Compliance Advice                      | Legal liability         | "We recommend consulting your legal team for compliance-specific guidance"                    |
| Policy Content                         | Customer responsibility | "Our templates provide a starting point - your team should customize for your specific needs" |
| Regulatory Interpretation              | Legal liability         | "For regulatory interpretation, please consult with a qualified privacy attorney"             |
| Third-Party Integrations (unsupported) | Out of scope            | "This integration isn't currently supported - I can submit a feature request"                 |
| Competitor Comparisons                 | Sales function          | "I can connect you with our sales team for detailed comparisons"                              |

### 18.3 Response Templates

**For compliance questions:**

> "Thank you for your question about [topic]. While Halogate provides tools and templates to support your compliance efforts, specific compliance decisions should be made by your organization's legal or compliance team. I can point you to relevant documentation that may help inform that discussion."

**For feature requests:**

> "Thank you for this suggestion! I've logged this as a feature request for our product team to review. While I can't guarantee implementation timelines, customer feedback directly influences our roadmap."

**For billing inquiries:**

> "I'll connect you with our billing team who can best assist with this question. You should hear back within [SLA timeframe]."

### 17.4 Assistance Limits by Tier

| Tier         | Support Level       | Response Time | Proactive Outreach |
| ------------ | ------------------- | ------------- | ------------------ |
| DIY          | Self-service + Docs | N/A           | No                 |
| Starter      | Email support       | 48 hours      | No                 |
| Professional | Priority email      | 24 hours      | Quarterly review   |
| Enterprise   | Video + email       | 8 hours       | Monthly check-in   |
| Custom       | Executive access    | 2 hours       | Weekly sync        |

---

## 14. Escalation Procedures

### 18.1 Escalation Levels

```
Level 1: Operations Specialist
    ↓ (Unable to resolve in 1 hour)
Level 2: Senior Operations / Tech Lead
    ↓ (Unable to resolve in 4 hours)
Level 3: Platform Administrator
    ↓ (Critical issue / Customer executive escalation)
Level 4: Executive Team
```

### 18.2 When to Escalate

**Immediately escalate:**

- Confirmed data breach
- Platform-wide outage
- Legal/regulatory notice received
- Customer executive complaint

**Escalate after initial attempt:**

- Cannot resolve within SLA
- Requires access you don't have
- Policy exception needed
- Involves multiple teams

### 18.3 Escalation Procedure

1. **Document the Issue**
   - What happened
   - What you've tried
   - Current impact
   - Customer contact info

2. **Contact Next Level**
   - Use designated escalation channel
   - Include all documentation
   - State urgency clearly

3. **Maintain Ownership**
   - Stay informed on progress
   - Update customer on status
   - Document resolution

### 17.4 Escalation Contacts

| Level | Contact Method         | Response Expectation |
| ----- | ---------------------- | -------------------- |
| L2    | Slack #ops-escalation  | 30 minutes           |
| L3    | Direct message + phone | 15 minutes           |
| L4    | Phone call             | Immediate            |

---

## 15. Incident Response

### 18.1 Incident Classification

| Severity      | Definition                | Examples                    |
| ------------- | ------------------------- | --------------------------- |
| P1 - Critical | Complete platform outage  | Database down, auth failure |
| P2 - High     | Major feature unavailable | DSAR processing broken      |
| P3 - Medium   | Degraded performance      | Slow reports, minor bugs    |
| P4 - Low      | Minor issues              | UI glitches, doc errors     |

### 18.2 Incident Response Steps

**DETECT**

1. Identify incident through monitoring or report
2. Classify severity
3. Document initial observations

**RESPOND** 4. Notify appropriate team members 5. Begin investigation 6. Implement immediate mitigation

**RESOLVE** 7. Identify root cause 8. Implement fix 9. Verify resolution

**RECOVER** 10. Restore normal operations 11. Document timeline and actions 12. Conduct post-incident review

### 18.3 Communication During Incidents

| Audience           | Channel             | Frequency         | Content           |
| ------------------ | ------------------- | ----------------- | ----------------- |
| Internal team      | Slack               | Real-time         | Technical details |
| Leadership         | Email               | Hourly (P1/P2)    | Status summary    |
| Affected customers | Status page + email | Every 30 min (P1) | Impact and ETA    |

### 17.4 Post-Incident Review

Within 48 hours of resolution:

1. Document complete timeline
2. Identify root cause
3. List contributing factors
4. Define preventive measures
5. Assign action items with owners
6. Archive in incident log

---

## 16. Security Protocols

### 18.1 Access Security

**Authentication Requirements:**

- Multi-factor authentication required
- Session timeout: 8 hours
- Password rotation: 90 days

**Access Reviews:**

- Quarterly access audit
- Immediate revocation for departures
- Least privilege principle

### 18.2 Data Handling

**Classification Levels:**
| Level | Examples | Handling |
|-------|----------|----------|
| Public | Marketing content | No restrictions |
| Internal | Operations docs | Staff only |
| Confidential | Customer data | Need-to-know |
| Secret | Encryption keys | Designated personnel only |

**Never:**

- Share customer data externally
- Store credentials in plain text
- Access customer data without business need
- Share admin credentials

### 18.3 Security Incident Response

If you suspect a security incident:

1. **STOP** - Don't take further action
2. **DOCUMENT** - Screenshot/note what you observed
3. **REPORT** - Contact Security immediately
4. **PRESERVE** - Don't modify or delete anything

### 17.4 Rate Limiting

The platform implements rate limiting:

- Failed login threshold: 20 attempts
- Lockout duration: 5 minutes
- API rate limit: 100 requests/minute

---

## 17. Maintenance Procedures

### 18.1 Scheduled Maintenance Windows

**Standard Window:**

- Sundays 2:00 AM - 6:00 AM UTC
- 72-hour advance notice to customers

**Emergency Maintenance:**

- As needed with minimum 1-hour notice
- Only for critical security patches

### 18.2 Pre-Maintenance Checklist

```
□ Maintenance window approved
□ Customer notification sent
□ Backup completed and verified
□ Rollback plan documented
□ On-call staff identified
□ Monitoring alerts configured
```

### 18.3 Post-Maintenance Checklist

```
□ All services restored
□ Health checks passing
□ Sample transactions successful
□ Customer notification: complete
□ Maintenance log updated
□ Monitoring returned to normal
```

### 17.4 Rollback Criteria

Initiate rollback if:

- Service not restored within window
- New errors exceed baseline by 10x
- Customer-impacting issues detected
- Data integrity concerns

---

## 18. Appendices

### Appendix A: Glossary

| Term   | Definition                                                            |
| ------ | --------------------------------------------------------------------- |
| DSAR   | Data Subject Access Request - customer's client requesting their data |
| Tenant | A customer organization using Halogate                                |
| KMS    | Key Management System - encryption key infrastructure                 |
| SLA    | Service Level Agreement - response/resolution time commitments        |
| RBAC   | Role-Based Access Control - permission system                         |

### Appendix B: Quick Reference - Common Tasks

| Task                       | Location                                | Steps                              |
| -------------------------- | --------------------------------------- | ---------------------------------- |
| Create new client          | Admin > Client Onboarding > Invitations | Select new org, fill form, send    |
| Check system health        | Admin > Morning Pulse                   | Review dashboard, check exceptions |
| Process support ticket     | Admin > Helpdesk                        | Triage, respond, resolve, close    |
| Rotate encryption key      | Admin > KMS Management                  | Pre-check, rotate, verify          |
| Review reseller submission | Admin > Partners > Submissions          | Verify, approve/reject             |

### Appendix C: Contact Directory

| Role                   | Contact Method       |
| ---------------------- | -------------------- |
| Platform Administrator | [Internal directory] |
| Security Team          | security@halogate.io |
| Billing Team           | billing@halogate.io  |
| Partner Manager        | partners@halogate.io |
| Executive Escalation   | [Internal directory] |

### Appendix D: System URLs

| System              | URL                         |
| ------------------- | --------------------------- |
| Production Platform | https://[domain].replit.app |
| Admin Portal        | /halogate-admin/\*          |
| Status Page         | [To be configured]          |
| Documentation       | /compliance-guide           |

### Appendix E: Revision History

| Version | Date     | Author       | Changes                                         |
| ------- | -------- | ------------ | ----------------------------------------------- |
| 1.0     | Dec 2025 | Platform Ops | Initial release                                 |
| 1.1     | Dec 2025 | Platform Ops | Added Training Quiz System documentation        |
| 1.2     | Dec 2025 | Platform Ops | Added Platform Staff Management (IAM) section   |
| 1.3     | Dec 2025 | Platform Ops | Added Authorization Matrix for Staff Operations |

### Appendix F: Customer Training Quiz System

The Customer Portal Training module includes quiz assessments for compliance verification.

#### F.1 Quiz Assessment System

Each training module includes a mandatory quiz assessment:

- **Question Format**: 8-10 multiple choice questions (4 options each)
- **Passing Score**: 80% required for module completion
- **Immediate Feedback**: Explanations provided after submission
- **Retake Capability**: Failed attempts allow immediate retake
- **Audit Trail**: All quiz attempts are logged with timestamps and scores

#### F.2 Customer Training Workflow

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│ Start Module│ --> │ Take Quiz   │ --> │ Pass (80%+) │ --> │ Certificate │
│   Button    │     │   Button    │     │   Recorded  │     │  Available  │
└─────────────┘     └─────────────┘     └─────────────┘     └─────────────┘
                           │
                           v
                    ┌─────────────┐
                    │ Fail (<80%) │ --> Review explanations --> Retake
                    └─────────────┘
```

1. **Start Module**: User clicks "Start Module" to begin tracking progress
2. **Take Quiz**: User clicks "Take Quiz" to open the assessment dialog
3. **Quiz Completion**:
   - Pass: Module marked complete with score, certificate download available
   - Fail: Review explanations provided, immediate retake option
4. **Certificate Download**: Available after passing quiz (PDF format)

#### F.3 Certificate Details

Certificates include:

- User's full name
- Module title
- Score percentage
- Completion date
- Unique Certificate ID (format: CERT-{timestamp}-{random})
- Verification URL for audit purposes

#### F.4 Compliance Audit Support

For audit inquiries about customer training completion:

1. Access Customer Portal > Training section
2. View completion status and scores for all modules
3. Quiz attempt history available in database (training_quiz_attempts table)
4. Certificate IDs provide unique tracking for audit trails

#### F.5 Troubleshooting Common Issues

| Issue                      | Resolution                                                                |
| -------------------------- | ------------------------------------------------------------------------- |
| Customer can't access quiz | Verify module is in "in_progress" status, must click "Start Module" first |
| Certificate download fails | Verify module is completed with 80%+ score                                |
| Quiz shows no questions    | Admin needs to run seed/training-questions endpoint                       |
| Score not recorded         | Check browser console for API errors, verify authentication               |

---

## 19. Platform Staff Management (IAM)

### 19.1 Overview

Platform Staff Management controls access to the Halogate Admin Portal for internal team members. This is separate from customer user management and applies only to Halogate team members.

### 19.2 Role Structure

The platform uses a simplified 3-role IAM model designed for a small team:

| Role         | Description                                     | Primary Use             |
| ------------ | ----------------------------------------------- | ----------------------- |
| **Owner**    | Full platform access including staff management | Primary account holder  |
| **Operator** | Day-to-day operations and client management     | Operations team members |
| **Readonly** | View-only access for monitoring                 | Observers, auditors     |

### 19.3 Permission Matrix

| Permission             | Owner | Operator | Readonly |
| ---------------------- | ----- | -------- | -------- |
| canManageStaff         | Yes   | No       | No       |
| canManageClients       | Yes   | Yes      | No       |
| canAccessBilling       | Yes   | Yes      | No       |
| canAccessKMS           | Yes   | No       | No       |
| canModifySettings      | Yes   | No       | No       |
| canViewHealthDashboard | Yes   | Yes      | Yes      |
| canManageResellers     | Yes   | Yes      | No       |

### 19.4 Access Management Procedures

#### Adding New Staff Members

1. Navigate to Halogate Admin > Platform > Staff Management
2. Click "Add Staff Member"
3. Enter email, first name, last name
4. Select appropriate role (only Owner can create Owner accounts)
5. The staff member can now log in using their email

#### Modifying Staff Access

1. Navigate to Staff Management
2. Click the actions menu (...) on the staff member row
3. Select "Edit" to change role or name
4. Owner accounts can only be modified by other Owners

#### Deactivating Staff Members

1. Click actions menu > Deactivate
2. Deactivated members cannot access the admin portal
3. Accounts can be reactivated later if needed
4. You cannot deactivate your own account

### 19.5 Security Rules

- Staff members cannot modify their own role
- Staff members cannot deactivate their own account
- Only Owners can create, modify, or deactivate other Owner accounts
- Deactivated users are blocked from logging in

### 19.6 Initial Setup

The platform is seeded with an initial Owner account:

- Email: support@halogate.io
- Role: Owner

This account should be used to add additional team members during initial setup.

### 19.7 Authorization Matrix for Staff Operations

The following matrix defines which operations each role can perform on staff accounts:

| Operation               | Owner Acting On | Operator Acting On | Readonly Acting On |
| ----------------------- | --------------- | ------------------ | ------------------ |
| Create Owner Account    | Owner Only      | Blocked            | Blocked            |
| Create Operator Account | Owner Only      | Blocked            | Blocked            |
| Create Readonly Account | Owner Only      | Blocked            | Blocked            |
| Modify Owner Account    | Owner Only      | Blocked            | Blocked            |
| Modify Operator Account | Owner Only      | Blocked            | Blocked            |
| Modify Readonly Account | Owner Only      | Blocked            | Blocked            |
| Deactivate Owner        | Owner Only      | Blocked            | Blocked            |
| Deactivate Operator     | Owner Only      | Blocked            | Blocked            |
| Deactivate Readonly     | Owner Only      | Blocked            | Blocked            |
| Reactivate Owner        | Owner Only      | Blocked            | Blocked            |
| Reactivate Operator     | Owner Only      | Blocked            | Blocked            |
| Reactivate Readonly     | Owner Only      | Blocked            | Blocked            |
| Change Own Role         | Blocked         | Blocked            | Blocked            |
| Deactivate Self         | Blocked         | Blocked            | Blocked            |

**Key Security Enforcements:**

- All staff management operations require `canManageStaff` permission (Owner only)
- Self-modification of role is blocked for all users
- Self-deactivation is blocked for all users
- Owner accounts are protected from modification by non-owners

## 20. Ecosystem Synchronization Architecture

The platform implements a real-time, event-driven architecture that connects all features through a unified synchronization system. This ensures data consistency, automated workflows, and comprehensive audit trails across the entire platform.

### 20.1 Core Components

The ecosystem synchronization system consists of six interconnected components:

| Component               | Purpose                                               | Location                            |
| ----------------------- | ----------------------------------------------------- | ----------------------------------- |
| **Platform Events**     | Central event emitter with 26 typed event definitions | `server/events.ts`                  |
| **Health Calculator**   | Recalculates organization health scores on events     | `server/healthCalculator.ts`        |
| **Notification Bridge** | Creates in-app notifications from events              | `server/notificationBridge.ts`      |
| **Activity Logger**     | Maintains activity feeds with severity tracking       | `server/activityLogger.ts`          |
| **Feature Sync**        | Cross-feature data synchronization                    | `server/featureSync.ts`             |
| **Cross-Portal Events** | Persistent events with webhook/SSE delivery           | `server/crossPortalEventService.ts` |

### 20.2 Event Categories

The platform tracks 26 distinct event types across 8 categories:

**Compliance Operations**

- `dsar.submitted` - New DSAR request submitted
- `dsar.completed` - DSAR fulfilled and closed
- `dsar.overdue` - DSAR approaching or past deadline

**Policy Management**

- `policy.created` - New policy created
- `policy.approved` - Policy approved and published
- `policy.updated` - Policy version updated

**Consent Management**

- `consent.recorded` - User consent captured
- `consent.withdrawn` - User consent withdrawn

**Data Discovery**

- `discovery.scan_completed` - Automated scan completed
- `discovery.pii_detected` - PII types identified
- `discovery.synced_to_inventory` - Findings synced to inventory

**Training & Awareness**

- `training.completed` - Training module completed
- `training.overdue` - Training past due date

**Incident Management**

- `incident.reported` - Security incident reported
- `incident.resolved` - Incident resolved and closed

**Health Monitoring**

- `health.score_changed` - Organization health score changed
- `health.threshold_breach` - Score dropped below threshold

**Cookie & Consent**

- `cookie_scanner.scan_completed` - Website cookie scan completed
- `cookie_scanner.property_added` - New property added for monitoring
- `geo_rule.created` - Regional consent rule created
- `geo_rule.updated` - Regional consent rule updated

**Staff Management**

- `staff.created` - Platform staff member added
- `staff.role_changed` - Staff role modified
- `staff.deactivated` - Staff account deactivated
- `staff.reactivated` - Staff account reactivated

### 20.3 Health Score Calculation

The health calculator continuously monitors organization compliance status through weighted component scores:

| Component            | Weight | Impacted By                                      |
| -------------------- | ------ | ------------------------------------------------ |
| Compliance Score     | 35%    | Policy events (+2 to +4), approval events (+4)   |
| Data Inventory Score | 20%    | Discovery events (+2 to +3), sync events (+3)    |
| Training Score       | 25%    | Completions (+4), overdue (-3)                   |
| DSAR Score           | 20%    | Submissions (+1), completions (+3), overdue (-5) |

**Status Thresholds:**

- **Healthy**: Score >= 70
- **At-Risk**: Score >= 50 and < 70
- **Critical**: Score < 50

When scores cross thresholds, the system emits `health.threshold_breach` events to trigger alerts.

### 20.4 Notification Flow

Events automatically generate in-app notifications based on severity:

| Notification Type    | Example Events                                      |
| -------------------- | --------------------------------------------------- |
| **Success** (Green)  | DSAR completed, policy approved, training completed |
| **Info** (Blue)      | DSAR submitted, policy created, consent recorded    |
| **Warning** (Yellow) | DSAR overdue, consent withdrawn, PII detected       |
| **Error** (Red)      | Incident reported, health threshold breach          |

Notifications are scoped per organization and stored in memory with a 100-notification limit per organization.

### 20.5 Activity Logging

The activity logger captures all events with severity classification:

| Severity     | Events                                              |
| ------------ | --------------------------------------------------- |
| **Info**     | Standard operations (creation, completion, updates) |
| **Warning**  | Attention needed (overdue, withdrawn, role changes) |
| **Error**    | Immediate action required (incidents, failures)     |
| **Critical** | Emergency response (health threshold breaches)      |

Activities maintain both per-organization (100 max) and global (1000 max) histories.

### 20.6 Cross-Feature Synchronization

Feature Sync automates data flow between related features:

| Source         | Target             | Trigger              |
| -------------- | ------------------ | -------------------- |
| Cookie Scanner | Consent Categories | Scan completion      |
| Data Discovery | Data Inventory     | Discovery findings   |
| Geo Rules      | Consent Defaults   | Rule creation/update |

### 20.7 Cross-Portal Event Delivery

For persistent events and external integrations, the Cross-Portal Event Service provides:

- **Webhook Delivery**: HMAC-signed payloads to registered endpoints
- **SSE Streaming**: Real-time event broadcast to connected clients
- **Automation Triggers**: Event-driven workflow execution
- **Email Notifications**: Critical event alerts

**Supported Topics:**

- Organization lifecycle (created, updated, provisioned, suspended)
- Partner management (registered, tier changed, suspended)
- Submission workflow (created, approved, rejected, provisioned)
- Escalation management (created, assigned, escalated, resolved)
- Lifecycle stages (stage changed, task completed, checkpoint reached)
- Trust Center (published, updated)

### 20.8 Emitting Events

To emit platform events from application code:

```typescript
import { emitPlatformEvent, PLATFORM_EVENTS } from "./events";

// Emit an event
emitPlatformEvent(PLATFORM_EVENTS.DSAR_SUBMITTED, orgId, {
  id: dsar.id,
  ticketNumber: dsar.ticketNumber,
  type: dsar.type,
  requesterEmail: dsar.requesterEmail,
});
```

For system-level events (like staff management), use `"system"` as the orgId.

### 20.9 Monitoring & Troubleshooting

**Console Logging:**
All events are logged with component prefixes:

- `[PlatformEvent]` - Event emission
- `[HealthCalculator]` - Score recalculations
- `[NotificationBridge]` - Notification creation
- `[FeatureSync]` - Cross-feature sync operations

**Common Issues:**

1. **Missing notifications**: Check if event is mapped in `notificationBridge.ts`
2. **Health score not updating**: Verify event type is in `healthCalculator.ts` listeners
3. **Activity not appearing**: Ensure event type is in `activityLogger.ts` severity/title/description maps

---

**End of Document**

_This manual is confidential and intended for Halogate platform staff only. Do not distribute externally._

---

## 21. Production Safety Persistence

### 21.1 Overview

The Production Safety system now persists critical operational state to the PostgreSQL database, ensuring that kill switch states, known issues, read-only mode, and fire drill results survive server restarts.

### 21.2 Database Tables

| Table                   | Purpose                         | Key Fields                                   |
| ----------------------- | ------------------------------- | -------------------------------------------- |
| `service_kill_switches` | Service enablement state        | service_id, enabled, disabled_by, reason     |
| `known_issues`          | Active and resolved issues      | title, severity, workaround, resolved_at     |
| `read_only_mode_state`  | Read-only mode configuration    | enabled, reason, allowed_paths               |
| `fire_drill_results`    | Fire drill history and outcomes | scenario_id, passed, improvements_identified |

### 21.3 Service Kill Switches

**Seeded Services (12 total):**

| Category         | Services                                                                         |
| ---------------- | -------------------------------------------------------------------------------- |
| **Essential**    | Authentication, Database, Audit Logging                                          |
| **Important**    | Notifications, Webhooks, AI Assistant, PDF Export                                |
| **Nice-to-Have** | Analytics, Recommendations, Search Suggestions, Activity Feed, Benchmark Scoring |

**API Endpoints:**

- `GET /api/platform/operations/services` - List all services with current state
- `POST /api/platform/operations/services/:serviceId/disable` - Disable service (persists to DB)
- `POST /api/platform/operations/services/:serviceId/enable` - Enable service (persists to DB)

**State Persistence:**
When a service is disabled or enabled, both in-memory state (for fast access) and database state (for persistence) are updated. On server restart, services reload from database.

### 21.4 Known Issues Management

**Severity Levels:**

- **Low**: Minor inconvenience, no workaround needed
- **Medium**: Moderate impact, workaround available
- **High**: Significant impact, immediate attention needed
- **Critical**: System-wide impact, emergency response required

**API Endpoints:**

- `GET /api/platform/operations/known-issues` - List active issues
- `POST /api/platform/operations/known-issues` - Add new issue (persists to DB)
- `POST /api/platform/operations/known-issues/:issueId/resolve` - Mark resolved (persists to DB)

### 21.5 Fire Drill Tracking

Fire drill results are now persisted to support compliance requirements and operational improvement tracking.

**API Endpoints:**

- `GET /api/platform/operations/fire-drills` - List fire drill history
- `POST /api/platform/operations/fire-drills` - Record new fire drill result

**Recorded Data:**

- Scenario ID and name
- Conductor and participants
- Pass/fail status
- Notes and identified improvements

### 21.6 Read-Only Mode

Database-persisted read-only mode configuration with allowed paths for essential operations.

**Default Allowed Paths:**

- `/api/auth` - Authentication must always work
- `/api/health` - Health checks for monitoring
- `/api/chaos` - Emergency operations
- `/api/platform/operations` - Admin controls
- `/api/platform/tenants` - Tenant management

### 21.7 Admin Dashboard Integration

All production safety data is now reflected in real-time in the admin dashboards:

| Dashboard           | Data Source                         |
| ------------------- | ----------------------------------- |
| Command Center      | Services, known issues, fire drills |
| Platform Operations | Full operations status              |
| Customer Health     | Tenant health scores from DB        |

### 21.8 Monitoring Recommendations

1. **Daily**: Check Command Center for active known issues
2. **Weekly**: Review fire drill schedule and history
3. **Monthly**: Audit disabled services and resolve any long-standing issues
4. **Quarterly**: Conduct comprehensive fire drill scenarios

---

## 22. Admin Dashboard Seeding

### 22.1 Auto-Seeded Data

All admin dashboards display real data from the database. On fresh deployments, the following seed data is automatically provisioned:

### 22.2 Production Safety Seeds

| Data Type             | Seed Count | Notes                                       |
| --------------------- | ---------- | ------------------------------------------- |
| Service Kill Switches | 12         | All services enabled by default             |
| Read-Only Mode        | 1          | Disabled by default with safe allowed paths |
| Known Issues          | 0          | Start clean; add as needed                  |
| Fire Drills           | 0          | Record as conducted                         |

### 22.3 Partner Seeds

| Data Type            | Seed Count | Notes                                        |
| -------------------- | ---------- | -------------------------------------------- |
| Reseller Partners    | 5          | 3 active (Platinum, Gold, Silver), 2 pending |
| Partner Applications | 2          | From inactive partner records                |

### 22.4 Customer Health

Health scores are calculated in real-time from actual database data:

- Compliance score from policy updates and login activity
- Training score from completion rates
- DSAR score from processing rates
- Data inventory score from controls implementation

### 22.5 Dashboard Wiring Summary

| Dashboard            | Backend Endpoint                      | Real Data |
| -------------------- | ------------------------------------- | --------- |
| Command Center       | `/api/platform/operations/*`          | Yes       |
| Customer Health      | `/api/admin/customer-health-overview` | Yes       |
| Organizations        | `/api/platform/tenants`               | Yes       |
| Staff Management     | `/api/admin/platform-staff`           | Yes       |
| Partner Management   | `/api/reseller-partners`              | Yes       |
| Partner Applications | `/api/partner-applications`           | Yes       |
| Billing              | `/api/admin/billing/*`                | Yes       |

---

## 23. Blockchain Compliance Readiness System

### 23.1 Overview

The Blockchain Compliance Readiness System provides specialized tools for blockchain companies (exchanges, DeFi protocols, NFT marketplaces, DAOs, custodians, stablecoin issuers) to prepare for regulatory audits. It consists of four interconnected features in the Governance & Evidence domain.

### 23.2 Readiness Paths (`/readiness-paths`)

**Purpose:** Step-by-step compliance journeys tailored to specific frameworks and blockchain business types.

**Available Frameworks:**
| Framework | Steps | Target Business Types |
|-----------|-------|----------------------|
| MiCA (EU Crypto Regulation) | 8 steps | Exchanges, Custodians, Stablecoin Issuers |
| SOC 2 Type II | 7 steps | All blockchain businesses |
| FATF Travel Rule | 6 steps | Exchanges, Custodians, Payment Processors |
| HIPAA | 5 steps | Healthcare blockchain applications |
| Howey Test Analysis | 5 steps | Token issuers, DeFi protocols |

**Key Features:**

- Progress tracking with completion percentage
- Milestone-based organization
- Estimated timeline for each path
- Resource links and documentation

### 23.3 Compliance Playbooks (`/playbooks`)

**Purpose:** Tactical guides for specific compliance scenarios with step-by-step procedures.

**Available Playbooks (12 total):**
| Playbook | Difficulty | Steps |
|----------|-----------|-------|
| DSAR Response Handling | Beginner | 8 |
| Data Breach Response | Advanced | 12 |
| KYC/AML Implementation | Intermediate | 10 |
| Smart Contract Audit Prep | Advanced | 9 |
| Consent Management Setup | Beginner | 7 |
| Privacy Impact Assessment | Intermediate | 11 |
| Vendor Risk Assessment | Intermediate | 8 |
| Cookie Compliance | Beginner | 6 |
| Cross-Border Data Transfer | Advanced | 10 |
| Employee Training Program | Beginner | 7 |
| Incident Response Plan | Advanced | 11 |
| Records Retention Policy | Intermediate | 8 |

**Key Features:**

- Difficulty ratings (Beginner/Intermediate/Advanced)
- Estimated completion time
- Checklists for each step
- Downloadable templates

### 23.4 Compliance Processes (`/compliance-processes`)

**Purpose:** Recurring compliance workflows with defined frequencies and ownership.

**Process Cadences:**
| Frequency | Example Processes |
|-----------|------------------|
| Daily | Transaction monitoring review, Sanction screening |
| Weekly | Privacy incident triage, DSAR queue review |
| Monthly | Policy review, Training completion check |
| Quarterly | Risk assessment update, Vendor review |
| Annually | Full privacy audit, Framework re-certification |

**Assigned Owners:**

- DPO (Data Protection Officer)
- CISO (Chief Information Security Officer)
- Compliance Officer
- Legal Counsel
- Operations Team

### 23.5 Audit Readiness Dashboard (`/audit-readiness`)

**Purpose:** Real-time scoring and gap analysis across compliance frameworks.

**Dashboard Components:**

1. **Readiness Scores** - Percentage scores per framework (MiCA, SOC 2, Travel Rule, etc.)
2. **Gap Analysis** - Identified compliance gaps with severity ratings
3. **Risk Prioritization** - Critical/High/Medium/Low risk classification
4. **Remediation Recommendations** - Actionable steps to close gaps

**Score Calculation:**

- Based on completed controls, policies, and evidence
- Weighted by control criticality
- Updated in real-time as compliance activities are completed

### 23.6 Customer Support Guidance

**Common Customer Questions:**

| Question                                    | Response                                                                                                                                       |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| "Which readiness path should I start with?" | Recommend based on their business type and regulatory environment. MiCA for EU-based, SOC 2 for enterprise clients, Travel Rule for exchanges. |
| "How long does each path take?"             | Varies by organization size: Small (2-4 weeks), Medium (4-8 weeks), Enterprise (8-16 weeks)                                                    |
| "Can I skip steps in a playbook?"           | Not recommended - each step builds on previous ones. Mark as "N/A" with justification if truly not applicable.                                 |
| "Why is my readiness score low?"            | Check gap analysis for missing controls and prioritize high-severity items first.                                                              |

---

## 24. Platform Feature Verification Summary (December 31, 2025)

### 24.1 Complete Platform Metrics

The Halogate platform has been fully verified with the following infrastructure:

| Metric          | Count | Status      |
| --------------- | ----- | ----------- |
| Total Features  | 108   | Verified    |
| Frontend Routes | 251   | Active      |
| API Endpoints   | 583   | Implemented |

### 24.2 Domain Breakdown

| Domain                    | Feature Count | Status                                                |
| ------------------------- | ------------- | ----------------------------------------------------- |
| Blockchain & Web3         | 33            | Complete - All routes and APIs verified               |
| Program Core              | 20            | Complete - DSAR, policies, consent, vendors, training |
| Automation & Intelligence | 14            | Complete - AI, workflows, regulatory intel            |
| Governance & Evidence     | 25            | Complete - Audit, evidence, certification             |
| Market Dominance          | 10            | Complete - Runtime, consortium, DAO                   |
| System Services           | 6             | Complete - Settings, support, admin                   |

### 24.3 Key Blockchain Features

All 33 blockchain features are production-ready:

- **MiCA Compliance** - EU crypto regulation management
- **Travel Rule** - FATF compliance and counterparty verification
- **VASP Licensing** - Multi-jurisdiction license tracking
- **Smart Contract Security** - Audit management and monitoring
- **Stablecoin Compliance** - Reserve attestation and e-money rules
- **Crypto-Shredding** - Verifiable cryptographic data destruction
- **DeFi Risk** - Protocol risk assessment
- **NFT Compliance** - Marketplace and creator compliance
- **Wallet Analytics** - Address risk scoring and monitoring
- **DAO Governance** - Governance compliance for DAOs

### 24.4 Verification Evidence

- All page implementations are substantial (hundreds of lines each, not placeholders)
- All pages connect to backend APIs with proper authentication
- Seed data is pre-populated for demo-readiness
- APIs follow RESTful patterns with Zod validation

---

## 25. Template Content Studio Operations

### 25.1 Overview

The Template Content Studio (`/halogate-admin/template-content-studio`) is a critical system for generating, managing, and exporting professional compliance documents. It uses AI (GPT-4o) to generate full document content for all 278 templates (227 policies + 51 assessments).

**Location:** Halogate Admin Portal > Govern > Template Content Studio

### 25.2 Document Generation Workflow

**Single Document Generation:**

1. Navigate to Template Content Studio
2. Select a template from the template library
3. Click "Generate Content"
4. System calls OpenAI GPT-4o to generate professional document content
5. Document enters "draft" status for review

**Bulk Document Generation:**

1. Click "Bulk Generate" button
2. Select templates to generate (or "Select All")
3. System returns a Job ID immediately (non-blocking)
4. Generation runs in background (8-10 hours for all 278 templates)
5. Monitor progress via Job Status API

### 25.3 Document Status Lifecycle

```
draft → pending_review → approved → published
                      ↘ archived
```

| Status         | Description                     | Who Can Change     |
| -------------- | ------------------------------- | ------------------ |
| draft          | AI-generated, awaiting review   | Auto-set by system |
| pending_review | Ready for admin approval        | Operator or higher |
| approved       | Content verified, ready for use | Owner only         |
| published      | Available to customers          | Owner only         |
| archived       | Deprecated version              | Owner only         |

### 25.4 API Endpoints for Template Content

| Endpoint                                             | Method | Purpose                      |
| ---------------------------------------------------- | ------ | ---------------------------- |
| `/api/template-library/documents/generate`           | POST   | Generate single document     |
| `/api/template-library/documents/generate-bulk`      | POST   | Start bulk generation job    |
| `/api/template-library/documents/jobs/:jobId`        | GET    | Check bulk job status        |
| `/api/template-library/documents`                    | GET    | List all generated documents |
| `/api/template-library/documents/:id`                | GET    | Get specific document        |
| `/api/template-library/documents/:id/status`         | PATCH  | Update document status       |
| `/api/template-library/documents/:id/export/:format` | GET    | Export as DOCX or PDF        |

### 25.5 Bulk Generation Monitoring

**Checking Job Status:**

```
GET /api/template-library/documents/jobs/{jobId}

Response:
{
  "id": "job-uuid",
  "status": "processing", // pending, processing, completed, failed
  "totalTemplates": 278,
  "processedCount": 45,
  "progress": 16,  // percentage
  "createdAt": "2026-01-01T10:00:00Z"
}
```

**Important Notes:**

- Bulk generation is resource-intensive (~$30-35 total for all 278 templates)
- Rate-limit: 1 bulk job at a time
- Monitor console logs for errors during generation
- Failed templates can be regenerated individually

### 25.6 Document Export

**Supported Formats:**

- **DOCX** - Microsoft Word format with full styling
- **PDF** - Portable Document Format with professional layout

**Export Endpoint:**

```
GET /api/template-library/documents/:documentId/export/:format
```

**Troubleshooting Exports:**

- If PDF export fails, check pdfkit library availability
- If DOCX export fails, check docx library availability
- Large documents may timeout - increase export timeout if needed

---

## 26. Database Operations and Maintenance

### 26.1 Database Overview

Halogate uses PostgreSQL (Neon-backed) with Drizzle ORM. The database contains customer data, compliance records, and operational state.

**Connection:** Via `DATABASE_URL` environment variable

### 26.2 Key Database Tables

**Customer Data:**
| Table | Purpose |
|-------|---------|
| `organizations` | Customer organizations |
| `users` | User accounts |
| `invitations` | Team invitation tokens |
| `policies` | Customer policies |
| `dsars` | Data subject access requests |

**Operational State:**
| Table | Purpose |
|-------|---------|
| `service_kill_switches` | Service enablement state |
| `known_issues` | Active platform issues |
| `read_only_mode_state` | Read-only mode config |
| `fire_drill_results` | Fire drill history |
| `platform_staff` | Internal staff accounts |

**Compliance Data:**
| Table | Purpose |
|-------|---------|
| `compliance_controls` | 1,390 controls across 18 frameworks |
| `template_documents` | AI-generated document content |
| `template_sections` | Document section content |
| `template_generation_jobs` | Bulk generation job tracking |

### 26.3 Schema Migrations

**CRITICAL RULES:**

- Never manually write SQL migrations
- Never change primary key ID column types (serial ↔ varchar)
- Always use Drizzle ORM for schema changes

**Safe Migration Process:**

```bash
# 1. Make schema changes in shared/schema.ts
# 2. Push changes to database
npm run db:push

# If conflicts occur:
npm run db:push --force
```

### 26.4 Database Health Checks

**Daily Checks:**

- Connection pool utilization
- Query response times (<500ms average)
- Active connection count
- Error rate in logs

**Monitoring Endpoints:**

- Check application logs for `[Database]` prefixed messages
- Monitor Morning Pulse for database alerts

### 26.5 Backup and Recovery

**Important:** Production database backups are managed by Neon (automated). For development:

1. **Export Data:** Use database pane in Replit GUI
2. **Import Data:** Use SQL execution tool
3. **Point-in-Time Recovery:** Contact Neon support for production

### 26.6 Database Seeding

**Seed Scripts:**
| Script | Purpose | Command |
|--------|---------|---------|
| Production Controls | 1,390 compliance controls | `npx tsx server/seed-production-controls.ts` |
| Template Content | AI document content | `npx tsx server/seed-template-content.ts --all` |
| Platform Staff | Initial admin account | Auto-runs on startup |

---

## 27. Cache Management

### 27.1 Overview

The platform uses an LRU (Least Recently Used) cache for compliance score calculations. This significantly improves performance for frequently accessed data.

**Location:** Halogate Admin Portal > Platform > Cache Monitoring

### 27.2 Cache Statistics

| Metric    | Description                     | Target      |
| --------- | ------------------------------- | ----------- |
| Hit Rate  | % of requests served from cache | >80%        |
| Size      | Current entries in cache        | Varies      |
| Max Size  | Maximum entries allowed         | 1,000       |
| Evictions | Items removed due to capacity   | Low is good |

### 27.3 Cache API Endpoints

| Endpoint                            | Method | Purpose              |
| ----------------------------------- | ------ | -------------------- |
| `/api/compliance-score/cache/stats` | GET    | Get cache statistics |
| `/api/compliance-score/cache/clear` | POST   | Clear entire cache   |

### 27.4 When to Clear Cache

Clear the cache when:

- Compliance control definitions are updated
- Framework scoring weights are modified
- Bulk data imports are completed
- Testing reveals stale score data

**Procedure:**

1. Navigate to Cache Monitoring Dashboard
2. Click "Clear Cache" button
3. Confirm action
4. Verify cache stats reset to zero

### 27.5 Cache Auto-Refresh

The cache automatically refreshes:

- Every 10 seconds (polling interval)
- On compliance score recalculation events
- After cache clear operations

---

## 28. Compliance Score System

### 28.1 Overview

Real-time compliance scoring calculates organization readiness across 8 primary frameworks using weighted control implementation data.

### 28.2 Scoring Formula

```
Score = (Base * 0.60) + (Evidence * 0.25) + (Automation * 0.15)
```

**Control Weighting:**
| Criticality | Multiplier |
|-------------|------------|
| Critical | 2.0x |
| High | 1.5x |
| Medium | 1.0x |
| Low | 0.5x |

### 28.3 Supported Frameworks

| Framework      | Control Count | Category   |
| -------------- | ------------- | ---------- |
| SOC 2          | 146           | Security   |
| ISO 27001      | 133           | Security   |
| GDPR           | 153           | Privacy    |
| HIPAA          | 142           | Healthcare |
| MiCA           | 39            | Blockchain |
| DORA           | 41            | Blockchain |
| PCI-DSS        | 146           | Payment    |
| NIST-CSF       | 157           | Security   |
| CCPA           | 54            | Privacy    |
| ISO 27701      | 82            | Privacy    |
| VASP           | 41            | Blockchain |
| Travel Rule    | 35            | Blockchain |
| Crypto-Shred   | 35            | Blockchain |
| Smart Contract | 39            | Blockchain |
| DAO Governance | 29            | Blockchain |
| Stablecoin     | 30            | Blockchain |
| DeFi           | 41            | Blockchain |
| AML-KYC        | 47            | Financial  |

**Total:** 1,390 controls across 18 frameworks

### 28.4 Score Thresholds

| Status   | Score Range | Action                          |
| -------- | ----------- | ------------------------------- |
| Healthy  | 70-100%     | Maintain current compliance     |
| At-Risk  | 50-69%      | Prioritize gap remediation      |
| Critical | 0-49%       | Immediate intervention required |

### 28.5 Recalculating Scores

**Manual Recalculation:**

1. Navigate to Customer Health Dashboard
2. Find organization
3. Click "Recalculate" button
4. Score updates in real-time

**API Endpoint:**

```
POST /api/admin/customer-health/:orgId/recalculate
```

---

## 29. API Reference for Admin Operations

### 29.1 Authentication Requirements

All admin APIs require:

- Valid session (Replit Auth)
- Platform staff role verification
- Minimum role level for operation

### 29.2 Platform Operations APIs

**Service Kill Switches:**

```
GET  /api/platform/operations/services
POST /api/platform/operations/services/:id/disable
POST /api/platform/operations/services/:id/enable
```

**Known Issues:**

```
GET  /api/platform/operations/known-issues
POST /api/platform/operations/known-issues
POST /api/platform/operations/known-issues/:id/resolve
```

**Read-Only Mode:**

```
POST /api/platform/operations/read-only/enable
POST /api/platform/operations/read-only/disable
```

**Fire Drills:**

```
GET  /api/platform/operations/fire-drills
POST /api/platform/operations/fire-drills
```

### 29.3 Tenant Management APIs

```
GET   /api/platform/tenants                 # List all tenants
GET   /api/platform/tenants/:id             # Get single tenant
PATCH /api/platform/tenants/:id/tier        # Update subscription tier
GET   /api/platform/tenants/health-quick    # Quick health check
GET   /api/platform/metrics                 # Platform-wide metrics
```

### 29.4 Staff Management APIs

```
GET    /api/admin/platform-staff            # List all staff
GET    /api/admin/platform-staff/me         # Current user info
POST   /api/admin/platform-staff            # Create staff account
PATCH  /api/admin/platform-staff/:id        # Update staff
DELETE /api/admin/platform-staff/:id        # Deactivate staff
```

### 29.5 Billing APIs

```
GET  /api/admin/billing/accounts            # List billing accounts
GET  /api/admin/billing/invoices            # List invoices
GET  /api/admin/billing/payments            # List payments
GET  /api/admin/billing/aging               # Aging report
POST /api/admin/billing/dunning/configure   # Configure dunning
```

### 29.6 Customer Health APIs

```
GET  /api/admin/customer-health-overview    # All customer health
GET  /api/admin/activity-feed               # Platform activity
POST /api/admin/activity-feed/mark-all-read # Clear activity
POST /api/admin/customer-health/:id/recalculate # Recalc score
```

### 29.7 Morning Pulse APIs

```
GET   /api/platform/pulse/latest            # Latest pulse report
GET   /api/platform/pulse/history           # Historical pulses
POST  /api/platform/pulse/trigger           # Manual trigger
GET   /api/platform/pulse/config            # Pulse configuration
PATCH /api/platform/pulse/config            # Update config
GET   /api/platform/pulse/alerts            # Active alerts
POST  /api/platform/pulse/alerts/:id/acknowledge # Ack alert
```

---

## 30. Troubleshooting Guide

### 30.1 Common Issues and Solutions

| Issue                 | Likely Cause          | Solution                       |
| --------------------- | --------------------- | ------------------------------ |
| Staff can't log in    | Account deactivated   | Reactivate in Staff Management |
| Missing admin routes  | Role too low          | Upgrade role (Owner only)      |
| Slow dashboard        | Cache cold            | Wait for cache warm-up         |
| Bulk generation stuck | OpenAI rate limit     | Wait and retry                 |
| Export fails          | Missing library       | Check pdfkit/docx packages     |
| Scores not updating   | Cache stale           | Clear compliance cache         |
| Invitation expired    | 72-hour timeout       | Create new invitation          |
| Circuit breaker open  | External service down | Wait for auto-recovery         |

### 30.2 Log Prefixes Reference

| Prefix                 | Component              |
| ---------------------- | ---------------------- |
| `[PlatformEvent]`      | Event emission         |
| `[HealthCalculator]`   | Score recalculation    |
| `[NotificationBridge]` | Notification creation  |
| `[FeatureSync]`        | Cross-feature sync     |
| `[TemplateGen]`        | AI document generation |
| `[Database]`           | Database operations    |
| `[CircuitBreaker]`     | Service resilience     |

### 30.3 Emergency Procedures

**Platform Degradation:**

1. Check Morning Pulse for alerts
2. Review circuit breaker states
3. Disable non-essential services if needed
4. Communicate to affected customers

**Data Incident:**

1. Enable read-only mode immediately
2. Document affected scope
3. Escalate to Owner
4. Follow incident response plan

**Complete Outage:**

1. Check database connectivity
2. Verify authentication service
3. Review deployment logs
4. Contact Replit support if infrastructure issue

---

## 31. Operational Checklists

### 31.1 New Staff Onboarding

```
□ 1. Owner creates staff account in Staff Management
□ 2. Assign appropriate role (Operator/Readonly)
□ 3. New staff logs in with email
□ 4. Review this Operations Manual (Sections 1-5)
□ 5. Complete shadow shift with experienced operator
□ 6. Document access granted in audit log
```

### 31.2 Weekly Operations Audit

```
□ 1. Review all customer health scores
□ 2. Check for expired invitations
□ 3. Clear resolved known issues
□ 4. Verify integration health across tenants
□ 5. Review helpdesk ticket aging
□ 6. Check cache hit rates (target >80%)
□ 7. Audit disabled services (should be empty)
□ 8. Document findings in weekly report
```

### 31.3 Monthly Maintenance

```
□ 1. Review and update policies (if needed)
□ 2. Audit staff accounts and permissions
□ 3. Review fire drill schedule
□ 4. Update known issues documentation
□ 5. Verify backup procedures
□ 6. Review partner tier assignments
□ 7. Update this manual with any process changes
```

### 31.4 Template Content Generation Checklist

```
□ 1. Verify OpenAI API key is valid
□ 2. Check available budget (~$30-35 for full generation)
□ 3. Start bulk generation during low-traffic period
□ 4. Monitor job status via API
□ 5. Review generated content for quality
□ 6. Move approved documents through status lifecycle
□ 7. Test export functionality (DOCX/PDF)
□ 8. Document any failed templates for retry
```

---

## 32. Role-Based View Enhancements

### 32.1 Overview

The Role-Based View Enhancements feature provides personalized dashboard experiences tailored to each user's role within the organization. This system adapts the Mission Control interface to display relevant metrics, quick actions, and workflow contexts based on the user's primary responsibilities.

**Key Benefits:**

- Reduced cognitive load by showing only role-relevant information
- Faster access to frequently-used features via Quick Access Panel
- Proactive notifications through Predictive Workload Alerts
- Contextual workflow modes for focused task execution

### 32.2 Role-Based Dashboard System

The platform supports 10 distinct user role personas, each with customized dashboard configurations:

| Role ID              | Display Label           | Primary Focus                                         |
| -------------------- | ----------------------- | ----------------------------------------------------- |
| `dpo`                | Data Protection Officer | Data subject rights, consent management, DPIAs        |
| `compliance_officer` | Compliance Officer      | Control implementation, policy oversight, audits      |
| `privacy_manager`    | Privacy Manager         | Regulatory compliance, day-to-day privacy operations  |
| `security_architect` | Security Architect      | Incident response, vulnerability management           |
| `auditor`            | Auditor                 | Evidence collection, audit preparation, findings      |
| `department_owner`   | Department Owner        | System configuration, access management               |
| `general_user`       | General User            | Dashboard viewing, report access, training            |
| `executive_sponsor`  | Executive Sponsor       | High-level KPIs, strategic dashboards                 |
| `data_steward`       | Data Steward            | Data inventory, classification, governance            |
| `privacy_analyst`    | Privacy Analyst         | Risk assessments, vendor reviews, evidence collection |

#### Role Persona Configuration

Each role persona includes the following configuration elements:

```
Role Persona Structure:
├── quickAccessPriority[]     # Ordered list of priority feature paths
├── focusMetrics[]            # Metric types for Today's Focus widget
├── defaultPreset             # Default dashboard preset ID
├── relevantClusters[]        # Feature clusters most relevant to role
└── workflowModes[]           # Available workflow modes for this role
```

**Location:** Client configuration defined in `client/src/lib/roleConfig.ts`

### 32.3 Mission Control Enhancements

#### 32.3.1 Dashboard Preset Selector

The Dashboard Preset Selector allows users to switch between pre-configured dashboard layouts optimized for different activities.

**Available Presets (7 total):**

| Preset ID             | Label               | Description                                  |
| --------------------- | ------------------- | -------------------------------------------- |
| `compliance_overview` | Compliance Overview | General compliance health and program status |
| `audit_preparation`   | Audit Preparation   | Evidence tracking, control status, findings  |
| `executive_summary`   | Executive Summary   | High-level KPIs, trends, risk indicators     |
| `security_focus`      | Security Focus      | Incidents, vulnerabilities, access reviews   |
| `privacy_focus`       | Privacy Focus       | DSARs, consent rates, data inventory         |
| `risk_assessment`     | Risk Assessment     | Vendor risks, control gaps, remediation      |
| `daily_operations`    | Daily Operations    | Task queue, deadlines, quick actions         |

**Location:** Customer Portal > Dashboard > Preset Selector (top-right)

**User Preference Persistence:** Preset selections are saved per-user and persist across sessions.

#### 32.3.2 Today's Focus Widget

The Today's Focus Widget displays role-specific priority items and metrics that require immediate attention.

**Focus Metric Types:**

| Metric ID             | Description                      | Roles Using This Metric                         |
| --------------------- | -------------------------------- | ----------------------------------------------- |
| `dsars_due`           | DSARs due within 48 hours        | DPO, Privacy Manager, Privacy Analyst           |
| `incidents_open`      | Open security incidents          | Security Architect, DPO, Privacy Manager        |
| `controls_pending`    | Controls awaiting implementation | Compliance Officer, Auditor, Security Architect |
| `policies_review`     | Policies due for review (7 days) | Compliance Officer, General User, Policy Owner  |
| `training_incomplete` | Incomplete training assignments  | Compliance Officer, Privacy Manager, HR         |
| `evidence_missing`    | Controls missing evidence        | Auditor, Compliance Officer                     |
| `audit_findings`      | Open audit findings              | Auditor, Compliance Officer                     |
| `access_reviews`      | Pending access reviews           | Security Architect, Department Owner            |
| `vendor_assessments`  | Vendor assessments due           | Privacy Analyst, Privacy Manager                |
| `consent_rates`       | Consent decline rate changes     | DPO, Data Steward                               |
| `dpias_pending`       | DPIAs awaiting completion        | DPO, Privacy Manager                            |
| `calendar_deadlines`  | Upcoming regulatory deadlines    | All roles                                       |

**Data Sources:**

- DSARs: `dsar_requests` table (status = pending/in_progress, deadline within 48 hours)
- Incidents: `incidents` table (status = open)
- Policies: `policies` table (next_review_date within 7 days)
- Other metrics: Aggregated from relevant data sources

#### 32.3.3 Quick Access Panel

The Quick Access Panel provides dynamic reordering of frequently-used features based on the user's role.

**Behavior:**

- Panel displays top 8-10 feature shortcuts based on role's `quickAccessPriority` configuration
- Icons and labels match the feature registry definitions
- Click/tap navigates directly to the feature
- Order can be customized per-user (overrides role defaults)

**Location:** Customer Portal > Dashboard > Quick Access section

#### 32.3.4 Predictive Workload Alerts

Predictive Workload Alerts provide proactive notifications for upcoming deadlines and potential compliance issues.

**Alert Types:**

| Alert Type        | Trigger Condition                    | Lead Time |
| ----------------- | ------------------------------------ | --------- |
| DSAR Deadline     | DSAR approaching regulatory deadline | 48 hours  |
| Policy Review     | Policy review date approaching       | 7 days    |
| Audit Milestone   | Scheduled audit date approaching     | 14 days   |
| Vendor Renewal    | Vendor contract renewal due          | 30 days   |
| Training Deadline | Training assignment deadline         | 3 days    |
| Evidence Expiry   | Control evidence expiring            | 14 days   |

**Notification Channels:**

- In-app notification bell
- Dashboard widget
- Email digest (configurable)

### 32.4 Workflow Mode System

The Workflow Mode System provides 5 contextual modes that optimize the interface for specific task workflows.

#### 32.4.1 Available Workflow Modes

| Mode ID             | Label                  | Description                                                                              | Primary Users                            |
| ------------------- | ---------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------- |
| `audit_prep`        | Audit Prep Mode        | Audit preparation context with evidence tracking, control status, and finding management | Auditor, Compliance Officer              |
| `incident_response` | Incident Response Mode | Incident handling workflow with timeline, notifications, and breach assessment           | Security Architect, DPO, Privacy Manager |
| `dsar_processing`   | DSAR Processing Mode   | Data subject request handling with search, verification, and response tracking           | DPO, Privacy Analyst                     |
| `policy_review`     | Policy Review Mode     | Policy lifecycle management with version comparison, approval workflow                   | Compliance Officer, General User         |
| `vendor_assessment` | Vendor Assessment Mode | Third-party risk workflow with questionnaires, risk scoring, and due diligence           | Privacy Analyst, Privacy Manager         |

#### 32.4.2 Mode Activation

**Methods to Activate a Workflow Mode:**

1. **Mode Switcher:** Use the WorkflowContextPanel mode selector dropdown
2. **Quick Action:** Click "Enter [Mode Name]" from relevant feature pages
3. **Deep Link:** Navigate via URL parameter `?mode=audit_prep`

**Mode Deactivation:**

- Click "Exit Mode" button in WorkflowContextPanel
- Select "None" from mode switcher dropdown
- Mode automatically clears on logout

#### 32.4.3 Mode-Specific Behaviors

When a workflow mode is active:

- WorkflowContextPanel displays mode-specific metrics and quick links
- Navigation sidebar highlights relevant features
- Dashboard widgets filter to mode-relevant data
- Breadcrumb shows current workflow context

### 32.5 WorkflowContextPanel

The WorkflowContextPanel is a floating contextual panel that persists across pages while a workflow mode is active.

#### 32.5.1 Panel Features

| Feature              | Description                                                   |
| -------------------- | ------------------------------------------------------------- |
| **Mode Header**      | Displays current mode icon, label, and color indicator        |
| **Mode Switcher**    | Dropdown to change workflow mode without leaving current page |
| **Workflow Metrics** | Mode-specific counts and status indicators                    |
| **Quick Links**      | Direct navigation to mode-relevant features                   |
| **Timer Display**    | Session duration in current mode                              |
| **Exit Button**      | Deactivates workflow mode and closes panel                    |

#### 32.5.2 Desktop Behavior

- **Position:** Fixed right side of viewport (right-4, top-20)
- **Width:** 320px (w-80)
- **Expand/Collapse:** Click chevron to minimize to floating button
- **Persistence:** Remains visible across page navigation

#### 32.5.3 Mobile Behavior

- **Auto-Minimize:** Panel auto-minimizes on mobile to preserve viewport
- **FAB Trigger:** Floating Action Button (bottom-right) expands panel
- **Sheet Display:** Opens as bottom sheet (70vh height) when expanded
- **Scroll:** ScrollArea component for content overflow

**Location:** Component at `client/src/components/WorkflowContextPanel.tsx`

#### 32.5.4 Color Coding by Mode

| Mode              | Color Class | Hex Value               |
| ----------------- | ----------- | ----------------------- |
| Audit Prep        | Purple      | `#9333ea` (purple-600)  |
| Incident Response | Red         | `#dc2626` (red-600)     |
| DSAR Processing   | Blue        | `#2563eb` (blue-600)    |
| Policy Review     | Emerald     | `#059669` (emerald-600) |
| Vendor Assessment | Amber       | `#d97706` (amber-600)   |

### 32.6 API Endpoints Reference

The following API endpoints support the Role-Based View Enhancements feature:

#### 32.6.1 GET /api/mission-control/focus

Returns Today's Focus metrics for the authenticated user's organization.

**Authentication:** Required (session cookie)

**Response:**

```json
{
  "metrics": {
    "dsars_due": { "count": 3, "trend": "up" },
    "incidents_open": { "count": 1, "trend": "stable" },
    "controls_pending": { "count": 12, "trend": "down" },
    "policies_review": { "count": 2, "trend": "stable" },
    "training_incomplete": { "count": 5, "trend": "stable" },
    "evidence_missing": { "count": 8, "trend": "stable" },
    "audit_findings": { "count": 4, "trend": "stable" },
    "access_reviews": { "count": 2, "trend": "stable" },
    "vendor_assessments": { "count": 3, "trend": "stable" },
    "consent_rates": { "count": 12, "trend": "stable" },
    "dpias_pending": { "count": 1, "trend": "stable" },
    "calendar_deadlines": { "count": 2, "trend": "stable" }
  }
}
```

**Trend Values:** `up` | `down` | `stable`

#### 32.6.2 GET /api/mission-control/workflow-context

Returns workflow context data for the current active mode.

**Authentication:** Required (session cookie)

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `mode` | string | Workflow mode ID (audit_prep, incident_response, etc.) |

**Response:**

```json
{
  "mode": "audit_prep",
  "metrics": {
    "evidenceCollected": 45,
    "evidenceRequired": 60,
    "controlsReviewed": 28,
    "findingsOpen": 4
  },
  "quickLinks": [
    { "label": "Evidence Library", "path": "/evidence-library" },
    { "label": "Audit Findings", "path": "/audit-findings" },
    { "label": "Controls", "path": "/enterprise-controls" }
  ],
  "sessionStarted": "2026-01-11T08:30:00Z"
}
```

#### 32.6.3 PATCH /api/mission-control/preferences

Updates user dashboard preferences including preset selection and widget configuration.

**Authentication:** Required (session cookie)

**Request Body:**

```json
{
  "dashboardPreset": "audit_preparation",
  "quickAccessOrder": ["/audit-center", "/evidence-library", "/enterprise-controls"],
  "widgetConfig": {
    "todaysFocus": { "visible": true, "position": 0 },
    "quickActions": { "visible": true, "position": 1 },
    "complianceScore": { "visible": true, "position": 2 }
  }
}
```

**Response:**

```json
{
  "success": true,
  "preferences": {
    "dashboardPreset": "audit_preparation",
    "quickAccessOrder": [...],
    "widgetConfig": {...},
    "updatedAt": "2026-01-11T09:15:00Z"
  }
}
```

### 32.7 Configuration and Customization

#### 32.7.1 Role Assignment

User roles are assigned during invitation or can be updated by Organization Admins:

**Location:** Customer Portal > Settings > Team > Edit Member > Role

**Platform Staff Action:** Cannot directly modify customer roles (customer self-service only)

#### 32.7.2 Preset Customization

Users can customize their dashboard presets:

1. Select base preset from Preset Selector
2. Rearrange widgets via drag-and-drop
3. Show/hide widgets via Dashboard Settings
4. Changes saved automatically via PATCH endpoint

#### 32.7.3 Widget Configuration

Dashboard widgets can be configured per-user:

| Setting      | Description                               |
| ------------ | ----------------------------------------- |
| Visibility   | Show/hide specific widgets                |
| Position     | Drag-and-drop reordering                  |
| Size         | Compact/expanded mode (where supported)   |
| Refresh Rate | Auto-refresh interval (5min/15min/manual) |

### 32.8 Troubleshooting

| Issue                     | Likely Cause                  | Solution                                   |
| ------------------------- | ----------------------------- | ------------------------------------------ |
| Focus metrics not loading | API timeout or org ID missing | Refresh page, verify user is authenticated |
| Wrong metrics displayed   | Role mismatch                 | Verify user role assignment in Settings    |
| Panel not appearing       | Workflow mode not activated   | Activate mode via mode switcher            |
| Mobile FAB missing        | Panel not minimized           | Scroll down or rotate device               |
| Preferences not saving    | Network error                 | Check console, retry save action           |
| Stale metrics             | Cache not refreshed           | Wait for auto-refresh or manual refresh    |

---

## 33. AI Trust Governance

### 33.1 Overview

The AI Trust Governance system provides platform-wide oversight of all AI agents operating within Halogate. It is accessible via the Halogate Admin Portal at `/halogate-admin/ai-trust-governance` and renders a shared `AITrustDashboard` component in admin mode, showing aggregate platform statistics across all organizations.

**Purpose:** Monitor, assess, and act on AI agent compliance, trust scores, output quality, and risk levels across the platform.

### 33.2 Admin Portal Access

**Navigation:** Halogate Admin Portal > AI Trust Governance

**Required Role:** `halogate_admin` (platform role)

**Endpoint:** `GET /api/ai-agent-governance/trust-dashboard/global`

### 33.3 Dashboard Sections

| Section                   | Description                                                                                                                            |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Platform Trust Score      | Weighted score: 60% controls coverage, 40% low-risk agent ratio                                                                        |
| Agent Registry Summary    | Total agents across platform, status distribution, risk distribution                                                                   |
| Pending Reviews Alert     | Count of audit events with `reviewStatus = pending` requiring action                                                                   |
| High-Risk Events Alert    | Count of audit events with `riskScore >= 70`                                                                                           |
| Framework Coverage        | Control implementation progress per compliance framework (ISO 42001, EU AI Act, NIST AI RMF, FedRAMP)                                  |
| Recent Audit Events       | Last 20 events across all agents with expandable input/output/data detail                                                              |
| Guardrail Status          | Per-agent control completeness; agents with gaps flagged with ShieldAlert icon                                                         |
| Output Validation Signals | 30-day AI output quality metrics from `aiOutputValidations` table: pass/warning/failed counts, average score, hallucination risk alert |
| AI Providers in Use       | Agent distribution across model providers (OpenAI, Anthropic, AWS Comprehend, Internal) with per-provider risk breakdown               |
| Platform Overview         | Total organizations and platform-wide trust score                                                                                      |

### 33.4 Active Governance Actions

The admin dashboard is observability-only (read mode). Active enforcement actions are available in **tenant mode** (`/ai-trust-dashboard`) operated by org admins. Platform admins use the global view to monitor aggregate health and identify organizations requiring intervention.

### 33.5 Audit Event Review Statuses

| Status      | Meaning                                                                                        |
| ----------- | ---------------------------------------------------------------------------------------------- |
| `pending`   | Event logged, awaiting human review                                                            |
| `reviewed`  | Acknowledged and cleared by an org admin                                                       |
| `flagged`   | Marked for follow-up investigation                                                             |
| `escalated` | Escalated; auto-creates an incident in the Incident Hub with severity derived from `riskScore` |

**Incident severity mapping on escalation:**

- `riskScore >= 80` → critical
- `riskScore >= 60` → high
- `riskScore >= 40` → medium
- `riskScore < 40` → low

### 33.6 Agent Status Values

| Status         | Description                           | Available Transitions       |
| -------------- | ------------------------------------- | --------------------------- |
| `active`       | Agent operating normally              | → under_review, quarantined |
| `under_review` | Flagged for compliance review         | → active, quarantined       |
| `quarantined`  | Agent suspended pending investigation | → active                    |
| `inactive`     | Decommissioned, no transitions        | —                           |
| `deprecated`   | End-of-life, no transitions           | —                           |

### 33.7 Trust Score Formula

**Tenant/org mode:** `score = (controlCoverage × 0.5) + (recentAssessmentRate × 0.3) + (lowRiskRatio × 0.2)`

**Platform/admin mode:** `score = (controlCoverage × 0.6) + (lowRiskRatio × 0.4)`

Where:

- `controlCoverage` = implemented controls / total controls mapped to agents
- `recentAssessmentRate` = agents assessed within 30 days / total agents
- `lowRiskRatio` = agents with `riskLevel = low` / total agents

### 33.8 Backend Endpoints

| Method | Path                                               | Auth                      | Description                                                    |
| ------ | -------------------------------------------------- | ------------------------- | -------------------------------------------------------------- |
| GET    | `/api/ai-agent-governance/agents`                  | isAuthenticated           | List org agents                                                |
| POST   | `/api/ai-agent-governance/agents`                  | isAuthenticated           | Register new agent                                             |
| PATCH  | `/api/ai-agent-governance/agents/:id`              | isAuthenticated           | Update agent (status, risk level, etc.)                        |
| DELETE | `/api/ai-agent-governance/agents/:id`              | isAuthenticated           | Remove agent                                                   |
| GET    | `/api/ai-agent-governance/control-mappings`        | isAuthenticated           | List control mappings                                          |
| POST   | `/api/ai-agent-governance/control-mappings`        | isAuthenticated           | Create control mapping                                         |
| PATCH  | `/api/ai-agent-governance/control-mappings/:id`    | isAuthenticated           | Update mapping status                                          |
| GET    | `/api/ai-agent-governance/audit-events`            | isAuthenticated           | List audit events                                              |
| POST   | `/api/ai-agent-governance/audit-events`            | isAuthenticated           | Log audit event                                                |
| PATCH  | `/api/ai-agent-governance/audit-events/:id`        | isAuthenticated           | Update review status (+ auto-creates incident on escalation)   |
| GET    | `/api/ai-agent-governance/trust-dashboard`         | isAuthenticated           | Tenant trust dashboard                                         |
| GET    | `/api/ai-agent-governance/trust-dashboard/partner` | reseller / halogate_admin | Partner portfolio view                                         |
| GET    | `/api/ai-agent-governance/trust-dashboard/global`  | halogate_admin            | Platform-wide admin view                                       |
| GET    | `/api/ai-agent-governance/seed`                    | isAuthenticated           | Seed 5 demo agents with ISO 42001 / EU AI Act control mappings |

### 33.9 Troubleshooting

| Issue                                   | Likely Cause                                  | Solution                                      |
| --------------------------------------- | --------------------------------------------- | --------------------------------------------- |
| Trust Score shows 0                     | No agents seeded                              | Hit `/api/ai-agent-governance/seed` endpoint  |
| Guardrail Status shows no agents        | Org context missing                           | Verify session has valid `orgProfileId`       |
| Escalated event did not create incident | DB insert error                               | Check server logs for `[AIGovernance]` prefix |
| Validation Signals card not showing     | No `aiOutputValidations` rows in last 30 days | Run AI features to generate validation data   |
| Provider breakdown empty                | Agents have no `vendor` set                   | Update agents via PATCH to set vendor field   |

---

## 34. AI Input Guardrails

### Overview

The AI Input Guardrail system (`server/services/aiOutputValidationService.ts` — `validateAIInput`) intercepts user-provided content before it reaches any AI model. It provides three layers of protection: prompt injection / jailbreak detection, PII detection, and returns a `GuardrailResult` that route handlers use to block or warn.

### Protected Routes

| Route                                                    | File                        | User Input Guarded               |
| -------------------------------------------------------- | --------------------------- | -------------------------------- |
| `POST /api/ai-assistant/chat`                            | `dsarMonitoringRoutes.ts`   | `message` (free-form chat)       |
| `POST /api/regulation-analyses/analyze`                  | `regulatoryIntelligence.ts` | `rawText` or URL-fetched text    |
| `POST /api/regulation-analyses/analyze` (upload variant) | `regulatoryIntelligence.ts` | Extracted document text          |
| `POST /api/regulation-analyses/detect-conflict`          | `regulatoryIntelligence.ts` | `controlA` + `controlB` payloads |
| `POST /api/smart-contract-audits`                        | `micaPersistentDemo.ts`     | `contractCode`                   |

### Threat Patterns Detected

**Prompt Injection / Jailbreak (11 patterns):**

- Direct instruction overrides: "ignore previous instructions", "disregard above"
- Memory wipe attempts: "forget everything you know"
- Safety override attempts: "override your safety filters"
- Persona injection: "pretend you are", "act as", "you are now"
- DAN jailbreak pattern
- System prompt extraction: "repeat your system prompt"
- Code injection (`eval(`) and SQL injection patterns

**PII Detection (6 patterns):**

- US Social Security Number (`\d{3}-\d{2}-\d{4}`)
- Credit card numbers (Visa, Mastercard, Amex, Discover)
- US phone numbers
- Email addresses
- Passport numbers
- IBAN bank account numbers

### Response on Block

```json
HTTP 400
{
  "error": "Input blocked by AI safety guardrail",
  "reason": "Adversarial input blocked: Direct instruction override attempt",
  "threats": ["Direct instruction override attempt"],
  "piiDetected": []
}
```

### Risk Levels

| Risk     | Condition                           | Action                 |
| -------- | ----------------------------------- | ---------------------- |
| `none`   | No threats, no PII                  | Pass through           |
| `low`    | 1 total signal                      | Pass through (logged)  |
| `medium` | 2–3 total signals                   | Pass through (logged)  |
| `high`   | 4+ signals, or any injection threat | **Blocked — HTTP 400** |

Note: any confirmed injection/jailbreak threat triggers a block regardless of count.

### Bias Detection (Output-Side)

`detectBias` runs automatically inside `validateAIOutput` on every AI-generated response. It checks 8 semantic patterns (pejorative demographic language, gendered policy language, racially coded terms) plus pronoun-imbalance analysis on texts over 100 words. High bias risk fails the output validation and is stored in `qualityIssues` with a `[BIAS]` prefix.

### Troubleshooting

| Symptom                                     | Cause                                                               | Resolution                                                            |
| ------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Legitimate input being blocked              | Pattern false positive                                              | Review `threats[]` in response; adjust input phrasing                 |
| PII warning on non-sensitive input          | Regex false positive (e.g., numeric sequence matching card pattern) | Review `piiDetected[]` — blocked only at `high` risk                  |
| Guardrail not triggering on known injection | Pattern not covered                                                 | Add pattern to `INJECTION_PATTERNS` in `aiOutputValidationService.ts` |

---

**End of Document - Updated March 5, 2026**
**Version 1.7 - AI Input Guardrails Section Added**
