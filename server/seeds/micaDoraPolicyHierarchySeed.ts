/**
 * MiCA/DORA 5-Tier Policy Hierarchy Documentation Seed
 *
 * Implements the document hierarchy system:
 * 1. Policy (Charter Level) - High-level intent and principles
 * 2. Standard (SOPs Level) - Mandatory requirements
 * 3. Procedure (Feature Guides) - Step-by-step instructions
 * 4. Guideline (Control Mappings) - Recommendations and mappings
 * 5. Work Instruction (Evidence Templates) - Task-level details
 *
 * IMPORTANT: Uses "(Sample)" labels for demo content per authenticity policy.
 * Uses "architected to meet" language instead of claiming certification.
 */

import { db } from "../db";
import {
  templateDocuments,
  templateSections,
  type InsertTemplateDocument,
  type InsertTemplateSection,
} from "@shared/schema";
import { logger } from "../logger";

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

type TemplateType = "policy" | "standard" | "procedure" | "guideline" | "work_instruction";

interface PolicyHierarchyTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  framework: string;
  templateType: TemplateType;
  tags: string[];
  sections: {
    heading: string;
    subheading?: string;
    content: string;
    isRequired: boolean;
    guidance?: string;
  }[];
}

// ============================================================================
// 1. POLICY LEVEL - PROGRAM CHARTER
// ============================================================================

const programCharterTemplate: PolicyHierarchyTemplate = {
  id: "mica-dora-program-charter-001",
  name: "MiCA/DORA Incident Response Program Charter",
  description:
    "High-level governance document establishing the organizational framework, principles, and executive accountability for ICT-related incident management under MiCA and DORA regulations. This sample template is architected to meet EU digital operational resilience requirements.",
  category: "MiCA/DORA Compliance",
  framework: "MiCA + DORA",
  templateType: "policy",
  tags: [
    "mica",
    "dora",
    "incident response",
    "program charter",
    "governance",
    "executive accountability",
    "ict resilience",
  ],
  sections: [
    {
      heading: "1. Executive Summary",
      content: `## Executive Summary

This Incident Response Program Charter establishes the organizational framework for managing ICT-related incidents in accordance with the Markets in Crypto-Assets Regulation (MiCA) and the Digital Operational Resilience Act (DORA).

**Purpose**: Define the governance structure, roles, responsibilities, and guiding principles for incident detection, classification, response, and reporting across all organizational units.

**Scope**: This charter applies to all ICT-related incidents, including but not limited to:
- Major ICT-related incidents requiring NCA notification
- Significant cyber threats affecting critical systems
- Operational disruptions impacting service availability
- Data breaches involving personal or financial data
- Smart contract vulnerabilities and exploits
- Third-party service provider disruptions

**Regulatory Alignment**: This program is architected to meet:
- DORA Article 17 (ICT-related incident management)
- DORA Article 19 (Reporting of major ICT-related incidents)
- MiCA Article 68 (Governance arrangements)
- EBA/ESMA Guidelines on ICT and security risk management`,
      isRequired: true,
      guidance:
        "Customize the scope section to reflect your organization's specific crypto-asset services and operational footprint.",
    },
    {
      heading: "2. Governance Structure",
      content: `## Governance Structure

### 2.1 Oversight and Accountability

**Management Body Responsibilities**:
The management body maintains ultimate accountability for the ICT-related incident management framework, including:
- Approval of this Program Charter and material amendments
- Oversight of incident response capability and readiness
- Review of major incident reports and lessons learned
- Allocation of adequate resources for incident response

**Executive Sponsors**:
| Role | Accountability | Reporting Line |
|------|----------------|----------------|
| Chief Executive Officer | Overall program accountability | Board of Directors |
| Chief Information Security Officer | Technical response coordination | CEO |
| Chief Risk Officer | Risk assessment and escalation | CEO |
| Data Protection Officer | Privacy incident coordination | CEO |
| Chief Compliance Officer | Regulatory liaison and reporting | CEO |

### 2.2 Incident Response Team Structure

**Core Team**:
- Incident Commander (rotating senior leadership)
- Technical Lead (infrastructure/security)
- Communications Lead (internal/external)
- Legal/Compliance Advisor
- Business Continuity Coordinator

**Extended Team** (activated as needed):
- Smart Contract Security Specialists
- Blockchain Forensics Analysts
- Third-Party Vendor Liaisons
- Customer Support Representatives
- External Legal Counsel`,
      isRequired: true,
      guidance:
        "Map these roles to your actual organizational structure. Ensure named individuals are identified in a separate operational document.",
    },
    {
      heading: "3. Program Principles",
      content: `## Program Principles

### 3.1 Core Principles

**Principle 1: Proportionality**
Incident response efforts shall be proportionate to the nature, scale, and complexity of the incident, considering potential impact on customers, markets, and systemic stability.

**Principle 2: Timeliness**
Detection, classification, and initial response shall occur within defined SLA windows, with NCA notifications submitted within regulatory deadlines (4 hours for initial notification, 72 hours for intermediate report).

**Principle 3: Transparency**
Accurate and timely communication with regulators, affected parties, and stakeholders is paramount. Information shall not be withheld or obfuscated.

**Principle 4: Continuous Improvement**
Every incident, including near-misses, contributes to organizational learning. Post-incident reviews are mandatory for all classified incidents.

**Principle 5: Resilience by Design**
Preventive and detective controls are prioritized. Recovery capabilities are tested regularly through simulation exercises.

### 3.2 Classification Framework

| Classification | Criteria | NCA Notification | Response SLA |
|---------------|----------|------------------|--------------|
| Major | Critical system impact, >1000 users, or financial loss >EUR 100,000 | Within 4 hours | Immediate |
| Significant | Material service degradation, 100-1000 users affected | Within 24 hours | 4 hours |
| Minor | Limited impact, <100 users, no data breach | Not required | 8 hours |
| Near-Miss | Threat detected and mitigated before impact | Not required | 24 hours |`,
      isRequired: true,
    },
    {
      heading: "4. Regulatory Notification Requirements",
      content: `## Regulatory Notification Requirements

### 4.1 DORA Article 19 Compliance

**Initial Notification** (within 4 hours of classification as major):
- Incident reference number and classification
- Date and time of detection
- Brief description of incident type
- Affected services and estimated user impact
- Preliminary assessment of root cause

**Intermediate Report** (within 72 hours):
- Updated impact assessment
- Containment measures implemented
- Status of recovery efforts
- Customer communication summary
- Initial root cause analysis

**Final Report** (within 1 month):
- Complete root cause analysis
- Total impact quantification
- Remediation actions completed
- Preventive measures implemented
- Lessons learned summary

### 4.2 Cross-Border Considerations

For incidents affecting multiple EU member states:
- Lead NCA notification follows establishment jurisdiction
- Secondary notifications to affected member state NCAs
- Coordination through existing regulatory channels
- Documentation of all cross-border communications`,
      isRequired: true,
    },
    {
      heading: "5. Resource Allocation",
      content: `## Resource Allocation

### 5.1 Minimum Resource Requirements

**Personnel**:
- 24/7 on-call rotation for incident response
- Minimum 2 certified incident handlers per shift
- Annual training budget per incident response team member
- Quarterly tabletop exercises and annual full-scale drills

**Technology**:
- Security Information and Event Management (SIEM) platform
- Incident management and ticketing system
- Secure communication channels (out-of-band)
- Forensic investigation tools
- Automated alerting and escalation systems

**External Resources**:
- Retained cybersecurity incident response firm
- External legal counsel with regulatory expertise
- Cyber insurance coverage
- Third-party forensics capability

### 5.2 Budget Governance

The incident response budget is approved annually by the management body and includes:
- Personnel costs and training
- Technology platform licensing
- External service retainers
- Insurance premiums
- Mock drill and exercise costs`,
      isRequired: true,
    },
    {
      heading: "6. Program Review and Amendment",
      content: `## Program Review and Amendment

### 6.1 Annual Review Cycle

This Program Charter shall be reviewed at minimum annually, or upon:
- Material changes to organizational structure
- Significant regulatory updates
- Major incident lessons learned requiring policy changes
- Changes to the threat landscape

**Review Process**:
1. Annual assessment by CISO and CCO
2. Gap analysis against regulatory requirements
3. Benchmarking against industry practices
4. Proposed amendments documentation
5. Management body approval
6. Version control and distribution

### 6.2 Document Control

| Version | Effective Date | Approved By | Summary of Changes |
|---------|---------------|-------------|-------------------|
| 1.0 | [Date] | [Name/Title] | Initial charter |
| [Next] | [Date] | [Name/Title] | [Changes] |

**Distribution**: This charter is classified as INTERNAL and distributed to all incident response team members, relevant department heads, and the management body.`,
      isRequired: true,
      guidance:
        "Maintain version history throughout the document lifecycle. Link to change management procedures.",
    },
  ],
};

// ============================================================================
// 2. STANDARD LEVEL - MAJOR INCIDENT SOPs
// ============================================================================

const majorIncidentSOPTemplate: PolicyHierarchyTemplate = {
  id: "mica-dora-major-incident-sop-001",
  name: "MiCA/DORA Major Incident Standard Operating Procedures",
  description:
    "Mandatory operational standards for handling major ICT-related incidents requiring NCA notification under DORA Article 19. Defines classification criteria, escalation paths, notification timelines, and evidence preservation requirements.",
  category: "MiCA/DORA Compliance",
  framework: "DORA Article 17-19",
  templateType: "standard",
  tags: ["mica", "dora", "major incident", "sop", "nca notification", "escalation", "evidence"],
  sections: [
    {
      heading: "1. Purpose and Scope",
      content: `## Purpose and Scope

### 1.1 Purpose

This Standard Operating Procedure (SOP) establishes mandatory requirements for the identification, classification, response, and reporting of major ICT-related incidents as defined under DORA Article 17 and Article 19.

### 1.2 Scope

This SOP applies to all incidents that meet one or more of the following criteria:
- Affect critical or important functions
- Impact more than 10% of active users or 1,000 customers
- Result in direct financial loss exceeding EUR 100,000
- Involve unauthorized access to sensitive data affecting >500 records
- Cause service unavailability exceeding 2 hours
- Present systemic risk to the financial system

### 1.3 Parent Document

This SOP operates under the authority of the MiCA/DORA Incident Response Program Charter and must be read in conjunction with that document.`,
      isRequired: true,
    },
    {
      heading: "2. Classification Standards",
      content: `## Classification Standards

### 2.1 Major Incident Classification Matrix

An incident SHALL be classified as MAJOR if it meets ANY of the following thresholds:

| Dimension | Major Threshold | Measurement Method |
|-----------|-----------------|-------------------|
| Client Impact | >1,000 clients affected OR >10% of active user base | Customer database query |
| Financial Impact | Direct loss >EUR 100,000 OR indirect >EUR 500,000 | Finance team assessment |
| Data Impact | >500 personal records OR any financial records | Privacy team assessment |
| Service Availability | Critical service outage >2 hours | Monitoring systems |
| Geographic Scope | >2 EU member states affected | Operations assessment |
| Reputational | High likelihood of media coverage | Communications assessment |
| Regulatory | Mandatory reporting trigger met | Compliance assessment |

### 2.2 Classification Timeline

- Initial triage: Within 30 minutes of detection
- Preliminary classification: Within 1 hour of detection
- Confirmed classification: Within 2 hours of detection
- Classification may be upgraded but NOT downgraded without CCO approval

### 2.3 Classification Authority

| Role | Classification Authority |
|------|-------------------------|
| On-Call Engineer | Initial triage (any level) |
| Security Team Lead | Confirm Minor/Significant |
| Incident Commander | Confirm Major |
| CISO | Override/escalate any classification |`,
      isRequired: true,
    },
    {
      heading: "3. Escalation Requirements",
      content: `## Escalation Requirements

### 3.1 Immediate Escalation (T+0 to T+15 minutes)

Upon detection of a potential major incident:

1. **T+0**: Automated alert generated by monitoring systems
2. **T+5**: On-call engineer acknowledges and initiates triage
3. **T+10**: Security Team Lead notified
4. **T+15**: Incident Commander activation decision

**Mandatory Notifications at T+15**:
- CISO (direct call, not email)
- COO (if business impact expected)
- CCO (if regulatory notification likely)

### 3.2 Executive Escalation (T+30 to T+60 minutes)

For confirmed major incidents:

1. **T+30**: CEO notification (summary briefing)
2. **T+45**: Board notification (if required by board charter)
3. **T+60**: External counsel notification

### 3.3 Escalation Channels

| Priority | Primary Channel | Backup Channel |
|----------|-----------------|----------------|
| Critical | Phone (direct) | Secure messaging app |
| High | Secure messaging | Email with read receipt |
| Standard | Email | Ticketing system |

### 3.4 Escalation Documentation

All escalation communications MUST be:
- Time-stamped with source and recipient
- Logged in incident management system
- Preserved for regulatory evidence`,
      isRequired: true,
    },
    {
      heading: "4. NCA Notification Standards",
      content: `## NCA Notification Standards

### 4.1 Notification Timeline Requirements

| Report Type | Deadline | Content Requirements |
|-------------|----------|---------------------|
| Initial Notification | T+4 hours from classification | Incident ID, type, detection time, preliminary scope |
| Intermediate Report | T+72 hours | Updated assessment, containment status, recovery progress |
| Final Report | T+30 days | Complete RCA, impact summary, remediation actions |

### 4.2 Notification Content Standards

**Initial Notification MUST Include**:
- Unique incident reference number
- Date and time of detection (UTC)
- Date and time of classification
- Incident type (from DORA taxonomy)
- Affected services/systems (high-level)
- Estimated number of affected clients
- Preliminary financial impact estimate
- Immediate containment actions taken

**Intermediate Report MUST Include**:
- All initial notification fields (updated)
- Root cause analysis progress
- Detailed impact assessment
- Recovery status and timeline
- Customer communication summary
- Cross-border impact assessment

**Final Report MUST Include**:
- Complete root cause analysis
- Total financial impact
- Number of affected clients (confirmed)
- Duration of service impact
- Remediation actions completed
- Preventive measures implemented
- Lessons learned

### 4.3 Submission Channels

- Primary: NCA secure submission portal
- Backup: Encrypted email to designated NCA address
- Emergency: Direct phone to NCA duty officer

All submissions logged with confirmation numbers.`,
      isRequired: true,
    },
    {
      heading: "5. Evidence Preservation Standards",
      content: `## Evidence Preservation Standards

### 5.1 Mandatory Evidence Collection

The following evidence MUST be preserved for all major incidents:

**Technical Evidence**:
- System logs (minimum 90 days pre/post incident)
- Network traffic captures (relevant segments)
- Memory dumps (affected systems)
- Disk images (as warranted by investigation)
- Configuration snapshots
- Monitoring and alerting data

**Blockchain-Specific Evidence**:
- Transaction hashes and block numbers
- Wallet addresses (on-chain and off-chain)
- Smart contract state snapshots
- Oracle data feeds (if relevant)
- Chain analysis reports

**Process Evidence**:
- Incident timeline reconstruction
- Communication logs (internal)
- Decision documentation
- Escalation records
- NCA correspondence

### 5.2 Chain of Custody

All evidence MUST maintain chain of custody documentation:
- Collector name and timestamp
- Storage location and access controls
- Transfer records
- Hash verification (for digital evidence)

### 5.3 Retention Requirements

| Evidence Type | Retention Period | Storage Requirement |
|--------------|-----------------|---------------------|
| Major incident records | 7 years | Immutable storage |
| NCA correspondence | 10 years | Secure archive |
| Technical logs | 3 years minimum | Encrypted storage |
| Forensic images | Duration of investigation + 3 years | Air-gapped storage |`,
      isRequired: true,
    },
    {
      heading: "6. Post-Incident Requirements",
      content: `## Post-Incident Requirements

### 6.1 Post-Incident Review (PIR)

A formal PIR SHALL be conducted for all major incidents within 30 days of resolution.

**PIR Participants**:
- Incident Commander (chair)
- All core incident response team members
- Affected business unit representatives
- External parties (as appropriate)

**PIR Outputs**:
- Root cause analysis document
- Timeline reconstruction
- Response effectiveness assessment
- Remediation action items (with owners and deadlines)
- Lessons learned summary
- Control improvement recommendations

### 6.2 Remediation Tracking

All remediation actions MUST be:
- Assigned to a named owner
- Given a target completion date
- Tracked in the GRC system
- Reported to management monthly
- Verified upon completion

### 6.3 Regulatory Liaison

Following major incidents:
- Maintain open communication with NCA
- Respond to information requests within 48 hours
- Provide progress updates on remediation
- Participate in regulatory debriefs if requested`,
      isRequired: true,
    },
  ],
};

// ============================================================================
// 3. PROCEDURE LEVEL - FEATURE GUIDES
// ============================================================================

const incidentManagementGuideTemplate: PolicyHierarchyTemplate = {
  id: "mica-dora-incident-mgmt-guide-001",
  name: "Incident Management Feature Guide",
  description:
    "Step-by-step operational guide for using the MiCA/DORA incident management system, including incident creation, classification workflow, timeline tracking, and stakeholder coordination.",
  category: "MiCA/DORA Compliance",
  framework: "DORA Article 17",
  templateType: "procedure",
  tags: ["incident management", "workflow", "classification", "user guide", "operational"],
  sections: [
    {
      heading: "1. Getting Started",
      content: `## Getting Started with Incident Management

### 1.1 Accessing the System

Navigate to: **Regulatory Compliance > MiCA/DORA > Incident Management**

Required permissions:
- View incidents: All compliance team members
- Create incidents: Security analysts, on-call engineers
- Classify incidents: Security leads, Incident Commanders
- Submit NCA notifications: CCO, authorized delegates

### 1.2 Dashboard Overview

The incident management dashboard displays:
- Active incidents by classification
- SLA countdown timers
- NCA notification status
- Recent timeline entries
- Pending approvals`,
      isRequired: true,
    },
    {
      heading: "2. Creating an Incident",
      content: `## Creating an Incident

### Step 1: Initiate New Incident

1. Click **+ New Incident** button
2. Select incident template (recommended) or start blank
3. Enter initial details:
   - Title: Clear, descriptive summary
   - Detection source: How was this identified?
   - Initial impact assessment: Preliminary scope

### Step 2: Auto-Generated Fields

The system automatically generates:
- Unique incident number (INC-YYYY-NNN)
- Detection timestamp
- SLA countdown timer
- Assigned on-call responder

### Step 3: Attach Initial Evidence

Upload or link:
- Alert screenshots
- Log excerpts
- Monitoring data
- Initial communication records`,
      isRequired: true,
    },
    {
      heading: "3. Classification Workflow",
      content: `## Classification Workflow

### Step 1: Complete Triage Checklist

Answer the classification assessment questions:
- Number of affected users (estimated)
- Services impacted
- Financial impact estimate
- Data involved (personal/financial)
- Geographic scope

### Step 2: System-Suggested Classification

Based on responses, the system suggests a classification:
- **Major**: Red indicator - immediate escalation required
- **Significant**: Orange indicator - elevated response
- **Minor**: Yellow indicator - standard response
- **Near-Miss**: Green indicator - documented only

### Step 3: Confirm or Override

Authorized users may:
- Accept suggested classification
- Upgrade classification (always permitted)
- Request classification review (downgrade requires CCO approval)

### Step 4: Trigger Workflows

Upon classification confirmation:
- Notification cascades are triggered
- NCA timer starts (if major)
- Response team is assembled
- Stakeholders are notified`,
      isRequired: true,
    },
    {
      heading: "4. Timeline Management",
      content: `## Timeline Management

### Recording Timeline Events

Each incident maintains an immutable audit timeline:

**Automatic Entries**:
- Status changes
- Classification changes
- Notification submissions
- User assignments

**Manual Entries**:
Click **+ Add Timeline Entry** to document:
- Investigation findings
- Containment actions
- Stakeholder communications
- Recovery milestones

### Timeline Entry Best Practices

- Use clear, factual language
- Include timestamps in UTC
- Reference evidence by ID
- Tag relevant stakeholders
- Mark critical decision points

### Exporting Timeline

Export options:
- PDF report (for NCA submission)
- CSV data (for analysis)
- Regulatory format (structured JSON)`,
      isRequired: true,
    },
    {
      heading: "5. Stakeholder Coordination",
      content: `## Stakeholder Coordination

### Internal Stakeholders

**Notifications Tab** manages:
- Executive briefings
- Department notifications
- Technical team alerts
- Support team updates

### External Stakeholders

**Liaison Hub** coordinates:
- NCA communications
- Customer notifications
- Vendor communications
- Media relations (via Communications team)

### Communication Templates

Pre-approved templates available:
- Initial executive briefing
- Customer impact notification
- Vendor inquiry response
- Regulatory status update

Customize templates with:
- Incident-specific details
- Impact assessment data
- Recovery timeline
- Contact information`,
      isRequired: true,
    },
  ],
};

const slaDashboardGuideTemplate: PolicyHierarchyTemplate = {
  id: "mica-dora-sla-dashboard-guide-001",
  name: "SLA Dashboard Feature Guide",
  description:
    "Operational guide for monitoring and managing regulatory SLA compliance, including notification deadlines, escalation triggers, and performance metrics.",
  category: "MiCA/DORA Compliance",
  framework: "DORA Article 19",
  templateType: "procedure",
  tags: ["sla", "dashboard", "deadlines", "monitoring", "compliance"],
  sections: [
    {
      heading: "1. Dashboard Overview",
      content: `## SLA Dashboard Overview

### 1.1 Purpose

The SLA Dashboard provides real-time visibility into regulatory compliance deadlines and response performance across all active incidents.

### 1.2 Key Metrics Displayed

**Active Incident SLAs**:
- Initial notification deadline (4 hours)
- Intermediate report deadline (72 hours)
- Final report deadline (30 days)

**Performance Indicators**:
- On-time notification rate (target: 100%)
- Average response time by classification
- Escalation frequency
- SLA breach count (rolling 12 months)`,
      isRequired: true,
    },
    {
      heading: "2. Countdown Timers",
      content: `## Countdown Timers

### Timer Status Indicators

| Color | Status | Action Required |
|-------|--------|-----------------|
| Green | >50% time remaining | Monitor normally |
| Yellow | 25-50% time remaining | Prepare submission |
| Orange | <25% time remaining | Urgent attention |
| Red | <1 hour or overdue | Immediate escalation |

### Timer Calculations

Timers calculate from:
- Detection time (initial notification)
- Classification time (NCA deadlines)
- Incident closure (final report)

### Pausing Timers

Timers may be paused ONLY with documented justification:
- Awaiting NCA response
- Regulatory holiday
- Force majeure event

Pause requires CCO approval and is audited.`,
      isRequired: true,
    },
    {
      heading: "3. Escalation Triggers",
      content: `## Escalation Triggers

### Automatic Escalations

The system triggers escalations at:

**Yellow Alert (25% time remaining)**:
- Email notification to assigned responders
- Dashboard visual indicator
- In-app notification

**Orange Alert (10% time remaining)**:
- SMS/call to Incident Commander
- Email to CISO and CCO
- Dashboard priority elevation

**Red Alert (<1 hour)**:
- Emergency call to C-suite
- Board notification preparation
- Regulatory liaison alerted

### Manual Escalation

Users may trigger manual escalation via:
- **Escalate** button on incident detail
- Direct message to leadership
- Emergency phone tree`,
      isRequired: true,
    },
    {
      heading: "4. Reporting and Analytics",
      content: `## Reporting and Analytics

### Standard Reports

**Daily SLA Status**:
- All active incidents with deadlines
- Upcoming notifications due
- Recently completed submissions

**Weekly Performance Summary**:
- SLA compliance rate
- Average response times
- Classification distribution
- Trend analysis

**Monthly Regulatory Report**:
- All NCA notifications submitted
- Response time analysis
- Improvement recommendations
- Benchmark comparisons

### Custom Reports

Build custom reports with:
- Date range selection
- Classification filters
- Team/department filters
- Export formats (PDF, Excel, CSV)`,
      isRequired: true,
    },
  ],
};

const mockDrillsGuideTemplate: PolicyHierarchyTemplate = {
  id: "mica-dora-mock-drills-guide-001",
  name: "Mock Drills Feature Guide",
  description:
    "Guide for planning, executing, and documenting tabletop exercises and full-scale drills for ICT incident response testing under DORA resilience requirements.",
  category: "MiCA/DORA Compliance",
  framework: "DORA Article 25",
  templateType: "procedure",
  tags: ["mock drills", "tabletop", "testing", "resilience", "exercises"],
  sections: [
    {
      heading: "1. Drill Types and Requirements",
      content: `## Drill Types and Requirements

### 1.1 Drill Categories

**Tabletop Exercises (Quarterly)**:
- Discussion-based scenario walkthrough
- 2-4 hour duration
- Core response team participants
- Focus: Decision-making and communication

**Functional Exercises (Semi-Annual)**:
- Limited operational testing
- 4-8 hour duration
- Extended team participants
- Focus: Specific capabilities (e.g., NCA notification)

**Full-Scale Drills (Annual)**:
- Complete incident simulation
- 8-24 hour duration
- All stakeholders including external parties
- Focus: End-to-end response validation

### 1.2 DORA Requirements

Per DORA Article 25, ICT testing programs shall:
- Be proportionate to organizational size and risk profile
- Include tests of digital operational resilience
- Cover critical and important functions
- Be conducted by independent parties (for Tier 1/2 entities)`,
      isRequired: true,
    },
    {
      heading: "2. Planning a Drill",
      content: `## Planning a Drill

### Step 1: Define Objectives

Document clear, measurable objectives:
- Test specific response capabilities
- Validate communication channels
- Assess decision-making under pressure
- Identify gaps in procedures

### Step 2: Select Scenario

Choose from scenario library or create custom:
- Ransomware attack on custody systems
- Smart contract exploit
- Third-party service disruption
- Cross-border data breach
- Bridge protocol attack

### Step 3: Prepare Materials

**Scenario Package**:
- Situation briefing
- Injects (timed information releases)
- Expected actions checklist
- Evaluation criteria

**Participant Materials**:
- Role assignments
- Reference procedures
- Contact information
- Escalation paths`,
      isRequired: true,
    },
    {
      heading: "3. Executing a Drill",
      content: `## Executing a Drill

### Pre-Drill Setup

1. Confirm all participants and observers
2. Brief facilitators on inject timing
3. Test communication channels
4. Prepare observation forms
5. Document baseline time

### During the Drill

**Facilitator Responsibilities**:
- Deliver injects on schedule
- Maintain scenario realism
- Note participant actions
- Control pace and timing

**Participant Guidelines**:
- Respond as in real incident
- Use actual procedures and tools
- Document decisions and rationale
- Communicate through normal channels

**Observer Focus Areas**:
- Time to key decisions
- Communication effectiveness
- Procedure adherence
- Escalation appropriateness`,
      isRequired: true,
    },
    {
      heading: "4. Post-Drill Analysis",
      content: `## Post-Drill Analysis

### Immediate Debrief (Hot Wash)

Conduct within 1 hour of drill completion:
- Participant impressions
- Obvious successes and failures
- Initial improvement ideas
- Emotional decompression

### Formal After-Action Review

Complete within 2 weeks:

**Analysis Framework**:
1. What was supposed to happen?
2. What actually happened?
3. Why were there differences?
4. What can be improved?

**Documentation Requirements**:
- Exercise summary report
- Findings by category
- Recommendations with owners
- Timeline for remediation

### Regulatory Evidence

Maintain drill documentation for:
- DORA testing program evidence
- NCA examination support
- Audit trail compliance
- Continuous improvement demonstration`,
      isRequired: true,
    },
  ],
};

const liaisonHubGuideTemplate: PolicyHierarchyTemplate = {
  id: "mica-dora-liaison-hub-guide-001",
  name: "Regulatory Liaison Hub Feature Guide",
  description:
    "Guide for managing communications with National Competent Authorities (NCAs), documenting regulatory engagements, and maintaining audit-ready correspondence records.",
  category: "MiCA/DORA Compliance",
  framework: "DORA Article 19",
  templateType: "procedure",
  tags: ["liaison", "nca", "regulatory", "communications", "compliance"],
  sections: [
    {
      heading: "1. Liaison Hub Overview",
      content: `## Liaison Hub Overview

### 1.1 Purpose

The Regulatory Liaison Hub centralizes all communications with National Competent Authorities (NCAs) related to ICT incidents, providing:
- Structured engagement tracking
- Template-driven communication
- Audit-ready documentation
- Cross-border coordination support

### 1.2 Key Functions

- Record NCA interactions (calls, meetings, submissions)
- Track regulatory requests and deadlines
- Generate compliance correspondence
- Maintain engagement history
- Support multi-jurisdiction reporting`,
      isRequired: true,
    },
    {
      heading: "2. Recording Engagements",
      content: `## Recording Engagements

### Engagement Types

**Notifications**:
- Initial incident notifications
- Intermediate reports
- Final reports
- Ad-hoc updates

**Meetings**:
- Scheduled regulatory meetings
- Examination interviews
- Debrief sessions

**Correspondence**:
- Information requests
- Clarification requests
- Response submissions

### Creating an Engagement Record

1. Click **+ New Engagement**
2. Select engagement type
3. Link to incident (if applicable)
4. Enter engagement details:
   - NCA name and contact
   - Date/time
   - Participants
   - Summary of discussion
5. Attach supporting documents
6. Set follow-up reminders`,
      isRequired: true,
    },
    {
      heading: "3. Communication Templates",
      content: `## Communication Templates

### Available Templates

**Incident Notifications**:
- DORA Initial Notification (4-hour)
- DORA Intermediate Report (72-hour)
- DORA Final Report (30-day)

**General Correspondence**:
- Information request response
- Clarification submission
- Regulatory update

### Using Templates

1. Select template from library
2. System auto-populates:
   - Organization details
   - Incident reference
   - Regulatory citation
   - Contact information
3. Complete required fields
4. Review and approve
5. Submit via secure channel
6. Confirmation logged automatically`,
      isRequired: true,
    },
    {
      heading: "4. Multi-Jurisdiction Coordination",
      content: `## Multi-Jurisdiction Coordination

### Cross-Border Incidents

For incidents affecting multiple EU member states:

**Lead NCA Determination**:
- Based on establishment jurisdiction
- Documented in incident record
- Communicated to all affected NCAs

**Secondary Notifications**:
- Track each NCA separately
- Note coordination discussions
- Document information sharing

### Jurisdiction Registry

Maintain current NCA contacts for:
- All applicable member states
- Each regulatory function (prudential, AML, etc.)
- Normal hours and emergency contacts

### Coordination Log

Document all cross-border coordination:
- Which NCAs were informed
- Information shared
- Response received
- Follow-up actions`,
      isRequired: true,
    },
  ],
};

// ============================================================================
// 4. GUIDELINE LEVEL - CONTROL MAPPINGS
// ============================================================================

const controlMappingsGuidelineTemplate: PolicyHierarchyTemplate = {
  id: "mica-dora-control-mappings-001",
  name: "MiCA/DORA Feature to Control Mappings",
  description:
    "Guideline document mapping MiCA/DORA incident management features to specific regulatory control requirements, supporting compliance demonstration and audit preparation.",
  category: "MiCA/DORA Compliance",
  framework: "DORA + MiCA",
  templateType: "guideline",
  tags: ["control mapping", "compliance", "audit", "regulatory", "evidence"],
  sections: [
    {
      heading: "1. Control Mapping Overview",
      content: `## Control Mapping Overview

### 1.1 Purpose

This guideline provides a comprehensive mapping between MiCA/DORA incident management system features and regulatory control requirements, enabling:
- Compliance gap identification
- Audit evidence preparation
- Control testing alignment
- Regulatory examination support

### 1.2 Mapping Methodology

Each feature is mapped to:
- DORA article/paragraph
- MiCA article (where applicable)
- EBA/ESMA guidelines
- Control objective
- Evidence artifacts

### 1.3 Using This Document

- Reference during compliance assessments
- Prepare for regulatory examinations
- Support internal audit activities
- Guide control testing programs`,
      isRequired: true,
    },
    {
      heading: "2. Incident Management Feature Mappings",
      content: `## Incident Management Feature Mappings

### 2.1 Incident Detection and Classification

| Feature | Regulatory Requirement | Evidence Artifact |
|---------|----------------------|-------------------|
| Automated alerting | DORA Art. 17(1) - Detection mechanisms | Alert logs, monitoring config |
| Classification workflow | DORA Art. 17(2) - Classification criteria | Classification records |
| Impact assessment | DORA Art. 17(3)(a) - Client impact | Assessment documentation |
| Timeline tracking | DORA Art. 17(3)(b) - Chronological record | Incident timeline export |

### 2.2 Incident Response Coordination

| Feature | Regulatory Requirement | Evidence Artifact |
|---------|----------------------|-------------------|
| Escalation automation | DORA Art. 17(4) - Escalation procedures | Escalation logs |
| Role assignment | DORA Art. 17(5) - Roles and responsibilities | Assignment records |
| Communication logging | DORA Art. 17(6) - Communication procedures | Correspondence archive |
| Evidence preservation | DORA Art. 17(7) - Evidence retention | Evidence repository |

### 2.3 Recovery and Learning

| Feature | Regulatory Requirement | Evidence Artifact |
|---------|----------------------|-------------------|
| RCA documentation | DORA Art. 17(8) - Root cause analysis | RCA reports |
| Remediation tracking | DORA Art. 17(9) - Remediation measures | Action item status |
| PIR workflow | DORA Art. 17(10) - Post-incident review | PIR documentation |
| Trend analysis | DORA Art. 17(11) - Pattern identification | Analytics reports |`,
      isRequired: true,
    },
    {
      heading: "3. NCA Notification Feature Mappings",
      content: `## NCA Notification Feature Mappings

### 3.1 Initial Notification

| Feature | Regulatory Requirement | Evidence Artifact |
|---------|----------------------|-------------------|
| 4-hour timer | DORA Art. 19(4)(a) - Initial notification deadline | SLA logs |
| Notification template | DORA Art. 19(4)(b) - Content requirements | Submission records |
| Secure submission | DORA Art. 19(4)(c) - Transmission security | Delivery confirmations |
| Confirmation tracking | DORA Art. 19(4)(d) - NCA acknowledgment | Receipt documentation |

### 3.2 Intermediate Reporting

| Feature | Regulatory Requirement | Evidence Artifact |
|---------|----------------------|-------------------|
| 72-hour timer | DORA Art. 19(5) - Intermediate deadline | SLA logs |
| Update template | DORA Art. 19(5) - Update content | Report submissions |
| Status tracking | DORA Art. 19(5) - Status progression | Status history |

### 3.3 Final Reporting

| Feature | Regulatory Requirement | Evidence Artifact |
|---------|----------------------|-------------------|
| 30-day timer | DORA Art. 19(6) - Final report deadline | SLA logs |
| Complete RCA | DORA Art. 19(6)(a) - Root cause | RCA documentation |
| Remediation summary | DORA Art. 19(6)(b) - Measures taken | Remediation log |
| Lessons learned | DORA Art. 19(6)(c) - Learning outcomes | PIR summary |`,
      isRequired: true,
    },
    {
      heading: "4. Mock Drill Feature Mappings",
      content: `## Mock Drill Feature Mappings

### 4.1 Testing Program

| Feature | Regulatory Requirement | Evidence Artifact |
|---------|----------------------|-------------------|
| Drill scheduling | DORA Art. 25(1) - Testing program | Drill calendar |
| Scenario library | DORA Art. 25(2) - Scenario coverage | Scenario catalog |
| Participant tracking | DORA Art. 25(3) - Participation records | Attendance logs |
| Inject management | DORA Art. 25(4) - Exercise realism | Inject documentation |

### 4.2 Results and Improvement

| Feature | Regulatory Requirement | Evidence Artifact |
|---------|----------------------|-------------------|
| After-action reports | DORA Art. 25(5) - Results documentation | AAR reports |
| Finding tracking | DORA Art. 25(6) - Gap identification | Finding registry |
| Remediation plans | DORA Art. 25(7) - Improvement actions | Remediation tracker |
| Trend analysis | DORA Art. 25(8) - Program improvement | Performance metrics |`,
      isRequired: true,
    },
    {
      heading: "5. Liaison Hub Feature Mappings",
      content: `## Liaison Hub Feature Mappings

### 5.1 Regulatory Communication

| Feature | Regulatory Requirement | Evidence Artifact |
|---------|----------------------|-------------------|
| Engagement logging | DORA Art. 19(8) - Communication records | Engagement history |
| Template management | DORA Art. 19(9) - Consistent formatting | Template library |
| Multi-NCA tracking | DORA Art. 19(10) - Cross-border coordination | Jurisdiction logs |
| Deadline management | DORA Art. 19(11) - Response timeliness | Deadline tracking |

### 5.2 MiCA-Specific Requirements

| Feature | Regulatory Requirement | Evidence Artifact |
|---------|----------------------|-------------------|
| CASP notification | MiCA Art. 68 - Governance arrangements | CASP records |
| Stablecoin reporting | MiCA Art. 45 - Reserve reporting | Reserve attestations |
| Cross-border licensing | MiCA Art. 59 - Passporting | License registry |`,
      isRequired: true,
    },
  ],
};

// ============================================================================
// 5. WORK INSTRUCTION LEVEL - EVIDENCE TEMPLATES
// ============================================================================

const evidenceCollectionWorkInstructionTemplate: PolicyHierarchyTemplate = {
  id: "mica-dora-evidence-collection-001",
  name: "MiCA/DORA Evidence Collection Work Instructions",
  description:
    "Task-level instructions for collecting, documenting, and preserving compliance evidence for MiCA/DORA incident management, supporting audit readiness and regulatory examinations.",
  category: "MiCA/DORA Compliance",
  framework: "DORA + MiCA",
  templateType: "work_instruction",
  tags: ["evidence", "collection", "audit", "documentation", "work instruction"],
  sections: [
    {
      heading: "1. Evidence Collection Overview",
      content: `## Evidence Collection Overview

### 1.1 Purpose

These work instructions provide step-by-step guidance for collecting and preserving evidence that demonstrates compliance with MiCA/DORA incident management requirements.

### 1.2 When to Use

- During active incident response
- Preparing for regulatory examinations
- Supporting internal audit activities
- Responding to NCA information requests
- Annual compliance assessments

### 1.3 Evidence Quality Standards

All evidence MUST be:
- **Accurate**: Reflects actual state and actions
- **Complete**: Contains all required information
- **Timely**: Collected contemporaneously
- **Attributable**: Identifies responsible parties
- **Verifiable**: Can be independently validated`,
      isRequired: true,
    },
    {
      heading: "2. Incident Detection Evidence",
      content: `## Incident Detection Evidence Collection

### Task 2.1: Capture Alert Documentation

**Steps**:
1. Screenshot the initial alert from monitoring system
2. Export alert details including:
   - Alert timestamp (UTC)
   - Alert source/system
   - Alert severity
   - Alert description
   - Triggering conditions
3. Save to incident evidence folder
4. Name file: \`INC-YYYY-NNN_Alert_YYYYMMDD_HHMMSS.pdf\`

**Verification**: Confirm timestamp matches incident record

### Task 2.2: Document Detection Timeline

**Steps**:
1. Record precise detection time (source system clock)
2. Document first responder actions
3. Capture any delay between alert and acknowledgment
4. Note detection method (automated/manual)
5. Record in incident timeline

**Template**:
\`\`\`
Detection Record
================
Alert Time: YYYY-MM-DD HH:MM:SS UTC
Alert Source: [System Name]
Detection Method: [Automated/Manual/External Report]
First Responder: [Name/Role]
Acknowledgment Time: YYYY-MM-DD HH:MM:SS UTC
Initial Actions: [Description]
\`\`\``,
      isRequired: true,
    },
    {
      heading: "3. Classification Evidence",
      content: `## Classification Evidence Collection

### Task 3.1: Document Classification Decision

**Steps**:
1. Complete classification assessment form
2. Record all impact dimension scores:
   - Client impact count
   - Financial impact estimate
   - Data records affected
   - Service availability status
   - Geographic scope
3. Document classification rationale
4. Record approving authority

**Template**:
\`\`\`
Classification Record
====================
Incident: INC-YYYY-NNN
Assessment Time: YYYY-MM-DD HH:MM:SS UTC
Assessor: [Name/Role]

Impact Assessment:
- Clients Affected: [Number/Estimate]
- Financial Impact: EUR [Amount]
- Data Records: [Number]
- Service Status: [Degraded/Unavailable]
- Jurisdictions: [List]

Classification: [Major/Significant/Minor/Near-Miss]
Rationale: [Justification]
Approved By: [Name/Role]
Approval Time: YYYY-MM-DD HH:MM:SS UTC
\`\`\`

### Task 3.2: Preserve Supporting Data

**Steps**:
1. Export user count query results
2. Save financial impact calculations
3. Preserve data scope analysis
4. Document monitoring system status
5. Archive in incident folder`,
      isRequired: true,
    },
    {
      heading: "4. NCA Notification Evidence",
      content: `## NCA Notification Evidence Collection

### Task 4.1: Document Notification Submission

**Steps**:
1. Save copy of notification document
2. Capture submission confirmation/receipt
3. Record submission channel and time
4. Document receiving NCA contact
5. Log case reference number

**Template**:
\`\`\`
NCA Notification Record
======================
Incident: INC-YYYY-NNN
Notification Type: [Initial/Intermediate/Final]

Submission Details:
- Submitted: YYYY-MM-DD HH:MM:SS UTC
- Channel: [Portal/Email/Phone]
- Recipient NCA: [Name]
- Case Reference: [NCA Reference Number]
- Submitted By: [Name/Role]

Deadline Compliance:
- Deadline: YYYY-MM-DD HH:MM:SS UTC
- Submitted: YYYY-MM-DD HH:MM:SS UTC
- Status: [On-Time/Late by X hours]

Attachments:
- Notification document (filename)
- Submission confirmation (filename)
\`\`\`

### Task 4.2: Track Follow-up Communications

**Steps**:
1. Log all NCA requests
2. Record response deadlines
3. Document responses sent
4. Capture acknowledgments
5. Maintain correspondence thread`,
      isRequired: true,
    },
    {
      heading: "5. Resolution Evidence",
      content: `## Resolution Evidence Collection

### Task 5.1: Document Containment Actions

**Steps**:
1. Record each containment action taken
2. Include timestamps and responsible parties
3. Document effectiveness assessment
4. Capture any failed attempts
5. Note escalation decisions

**Template**:
\`\`\`
Containment Action Log
=====================
Incident: INC-YYYY-NNN

Action #1:
- Time: YYYY-MM-DD HH:MM:SS UTC
- Action: [Description]
- Performed By: [Name/Role]
- Outcome: [Successful/Partial/Failed]
- Notes: [Additional context]

[Repeat for each action]
\`\`\`

### Task 5.2: Capture Recovery Milestones

**Steps**:
1. Document service restoration times
2. Record verification procedures
3. Capture user confirmation
4. Note any residual issues
5. Document final resolution time

### Task 5.3: Compile RCA Evidence

**Steps**:
1. Collect technical investigation findings
2. Gather timeline reconstruction data
3. Document interview summaries
4. Preserve forensic analysis reports
5. Compile lessons learned inputs`,
      isRequired: true,
    },
    {
      heading: "6. Evidence Package Assembly",
      content: `## Evidence Package Assembly

### Task 6.1: Create Evidence Index

**Steps**:
1. List all evidence items collected
2. Assign unique reference numbers
3. Record collection date/time
4. Note collector name
5. Include file locations

**Template**:
\`\`\`
Evidence Index
=============
Incident: INC-YYYY-NNN
Compiled By: [Name/Role]
Compilation Date: YYYY-MM-DD

Ref | Description | Collected | Collector | Location
----|-------------|-----------|-----------|----------
E001 | Initial alert | YYYY-MM-DD | [Name] | /path/file
E002 | Classification record | YYYY-MM-DD | [Name] | /path/file
[Continue for all evidence]
\`\`\`

### Task 6.2: Verify Chain of Custody

**Steps**:
1. Confirm all evidence properly attributed
2. Verify hash values for digital files
3. Check access logs for evidence repository
4. Document any transfers
5. Sign-off by evidence custodian

### Task 6.3: Archive Evidence Package

**Steps**:
1. Create immutable archive (PDF/A format)
2. Generate package hash
3. Upload to secure evidence repository
4. Record archive timestamp
5. Confirm retention classification (7 years minimum)`,
      isRequired: true,
    },
  ],
};

const ncaNotificationEvidenceTemplate: PolicyHierarchyTemplate = {
  id: "mica-dora-nca-notification-evidence-001",
  name: "NCA Notification Evidence Template",
  description:
    "Work instruction template for documenting and preserving evidence of regulatory notification compliance, including submission records, confirmations, and deadline tracking.",
  category: "MiCA/DORA Compliance",
  framework: "DORA Article 19",
  templateType: "work_instruction",
  tags: ["nca", "notification", "evidence", "deadline", "regulatory"],
  sections: [
    {
      heading: "1. Notification Evidence Checklist",
      content: `## Notification Evidence Checklist

### Initial Notification (4-Hour)

| Item | Required | Collected | Notes |
|------|----------|-----------|-------|
| Notification document copy | Yes | [ ] | PDF format |
| Submission timestamp proof | Yes | [ ] | Portal screenshot or email header |
| NCA receipt/acknowledgment | Yes | [ ] | Case reference number |
| Deadline calculation worksheet | Yes | [ ] | Shows detection → submission timeline |
| Approver sign-off | Yes | [ ] | CCO or delegate |

### Intermediate Report (72-Hour)

| Item | Required | Collected | Notes |
|------|----------|-----------|-------|
| Report document copy | Yes | [ ] | PDF format |
| Updated impact assessment | Yes | [ ] | Comparison to initial |
| Containment status summary | Yes | [ ] | Actions taken |
| Recovery timeline | Yes | [ ] | Current and projected |
| Submission confirmation | Yes | [ ] | Portal or email receipt |

### Final Report (30-Day)

| Item | Required | Collected | Notes |
|------|----------|-----------|-------|
| Complete final report | Yes | [ ] | PDF format |
| Root cause analysis | Yes | [ ] | Full RCA document |
| Total impact quantification | Yes | [ ] | Final numbers |
| Remediation evidence | Yes | [ ] | Actions completed |
| Lessons learned summary | Yes | [ ] | PIR outputs |
| NCA acceptance confirmation | Recommended | [ ] | If provided |`,
      isRequired: true,
    },
    {
      heading: "2. Deadline Tracking Record",
      content: `## Deadline Tracking Record

### Template

\`\`\`
NCA NOTIFICATION DEADLINE TRACKING
==================================
Incident Reference: INC-YYYY-NNN
Lead NCA: [Name, e.g., BaFin]

TIMELINE RECORD
===============

Detection:
- Date/Time: YYYY-MM-DD HH:MM:SS UTC
- Source: [How detected]
- Recorded By: [Name]

Classification as Major:
- Date/Time: YYYY-MM-DD HH:MM:SS UTC
- Classified By: [Name]
- Approved By: [Name]

INITIAL NOTIFICATION (4-Hour Deadline)
======================================
- Deadline: YYYY-MM-DD HH:MM:SS UTC
- Submitted: YYYY-MM-DD HH:MM:SS UTC
- Time to Deadline: [X hours Y minutes remaining/exceeded]
- Status: [ON-TIME / LATE]
- Submission Channel: [Portal/Email]
- NCA Reference: [Case Number]
- Submitted By: [Name]

INTERMEDIATE REPORT (72-Hour Deadline)
======================================
- Deadline: YYYY-MM-DD HH:MM:SS UTC
- Submitted: YYYY-MM-DD HH:MM:SS UTC
- Time to Deadline: [X hours remaining/exceeded]
- Status: [ON-TIME / LATE]
- Submission Channel: [Portal/Email]
- Submitted By: [Name]

FINAL REPORT (30-Day Deadline)
==============================
- Deadline: YYYY-MM-DD
- Submitted: YYYY-MM-DD
- Status: [ON-TIME / LATE]
- Submission Channel: [Portal/Email]
- Submitted By: [Name]

ATTESTATION
===========
I confirm the above timeline is accurate and complete.

Name: ____________________
Role: ____________________
Date: ____________________
Signature: ________________
\`\`\``,
      isRequired: true,
    },
    {
      heading: "3. Correspondence Archive Structure",
      content: `## Correspondence Archive Structure

### Folder Organization

\`\`\`
/incidents/INC-YYYY-NNN/nca_correspondence/
├── 01_initial_notification/
│   ├── notification_document_v1.pdf
│   ├── submission_confirmation.pdf
│   ├── nca_acknowledgment.pdf
│   └── deadline_calculation.xlsx
├── 02_intermediate_report/
│   ├── intermediate_report_v1.pdf
│   ├── submission_confirmation.pdf
│   ├── nca_queries/ (if any)
│   │   ├── query_20XX0115.pdf
│   │   └── response_20XX0116.pdf
│   └── status_updates/
├── 03_final_report/
│   ├── final_report_v1.pdf
│   ├── rca_attachment.pdf
│   ├── remediation_summary.pdf
│   └── submission_confirmation.pdf
├── 04_ongoing_correspondence/
│   ├── YYYYMMDD_topic_description.pdf
│   └── ...
└── correspondence_log.xlsx
\`\`\`

### Correspondence Log Template

| Date | Direction | Type | Subject | Sender | Recipient | Response Due | Status |
|------|-----------|------|---------|--------|-----------|--------------|--------|
| YYYY-MM-DD | Outbound | Notification | Initial notification | [Name] | [NCA] | N/A | Submitted |
| YYYY-MM-DD | Inbound | Query | Clarification request | [NCA] | [Name] | YYYY-MM-DD | Pending |`,
      isRequired: true,
    },
  ],
};

const postIncidentEvidenceTemplate: PolicyHierarchyTemplate = {
  id: "mica-dora-pir-evidence-001",
  name: "Post-Incident Review Evidence Template",
  description:
    "Work instruction template for documenting post-incident review activities, lessons learned, and remediation tracking as required by DORA for continuous improvement demonstration.",
  category: "MiCA/DORA Compliance",
  framework: "DORA Article 17",
  templateType: "work_instruction",
  tags: ["pir", "post-incident", "lessons learned", "remediation", "evidence"],
  sections: [
    {
      heading: "1. PIR Documentation Template",
      content: `## Post-Incident Review Documentation Template

### Header Information

\`\`\`
POST-INCIDENT REVIEW REPORT
===========================
Classification: INTERNAL

Incident Reference: INC-YYYY-NNN
Incident Title: [Title]
PIR Date: YYYY-MM-DD
PIR Chair: [Name/Role]
Report Author: [Name/Role]
Distribution: [List]
\`\`\`

### Executive Summary Section

\`\`\`
EXECUTIVE SUMMARY
=================
Incident Type: [Major/Significant]
Duration: [Detection to Resolution]
Impact Summary:
- Clients Affected: [Number]
- Financial Impact: EUR [Amount]
- Regulatory Notifications: [List NCAs]

Key Findings:
1. [Finding 1 - one sentence]
2. [Finding 2 - one sentence]
3. [Finding 3 - one sentence]

Critical Remediation Actions:
1. [Action 1 - owner - deadline]
2. [Action 2 - owner - deadline]
3. [Action 3 - owner - deadline]
\`\`\``,
      isRequired: true,
    },
    {
      heading: "2. Timeline Reconstruction Evidence",
      content: `## Timeline Reconstruction Evidence

### Timeline Documentation Format

For each phase, document with supporting evidence:

\`\`\`
INCIDENT TIMELINE RECONSTRUCTION
================================

DETECTION PHASE
---------------
T+00:00 [YYYY-MM-DD HH:MM:SS UTC]
Event: Initial alert triggered
Evidence: [E001 - Alert screenshot]
Actions: [Description]
Personnel: [Names/Roles]

T+00:05
Event: On-call engineer acknowledges
Evidence: [E002 - Acknowledgment log]
Actions: [Description]
Personnel: [Names/Roles]

[Continue for all significant events]

CLASSIFICATION PHASE
--------------------
[Document classification decision point]

CONTAINMENT PHASE
-----------------
[Document containment actions]

RECOVERY PHASE
--------------
[Document recovery milestones]

RESOLUTION PHASE
----------------
[Document final resolution]
\`\`\`

### Evidence Cross-Reference

| Timeline Entry | Evidence ID | Evidence Description | Location |
|---------------|-------------|---------------------|----------|
| T+00:00 | E001 | Initial alert | /evidence/E001.pdf |
| T+00:05 | E002 | Acknowledgment log | /evidence/E002.pdf |`,
      isRequired: true,
    },
    {
      heading: "3. Root Cause Analysis Evidence",
      content: `## Root Cause Analysis Evidence

### RCA Documentation Template

\`\`\`
ROOT CAUSE ANALYSIS
===================
Incident: INC-YYYY-NNN
Analysis Method: [5 Whys / Fishbone / Other]
Analysis Lead: [Name/Role]
Analysis Date: YYYY-MM-DD

PROBLEM STATEMENT
-----------------
[Clear, objective description of what occurred]

CONTRIBUTING FACTORS
--------------------
1. Technical Factors:
   - [Factor description]
   - Evidence: [Reference]
   
2. Process Factors:
   - [Factor description]
   - Evidence: [Reference]
   
3. Human Factors:
   - [Factor description]
   - Evidence: [Reference]
   
4. Environmental Factors:
   - [Factor description]
   - Evidence: [Reference]

ROOT CAUSE DETERMINATION
------------------------
Primary Root Cause:
[Detailed description with evidence citation]

Secondary Contributing Causes:
1. [Description]
2. [Description]

ANALYSIS VALIDATION
-------------------
Reviewed By: [Name/Role]
Validation Date: YYYY-MM-DD
Validation Notes: [Comments]
\`\`\``,
      isRequired: true,
    },
    {
      heading: "4. Remediation Tracking Evidence",
      content: `## Remediation Tracking Evidence

### Action Item Registry Template

\`\`\`
REMEDIATION ACTION REGISTRY
===========================
Incident: INC-YYYY-NNN
Last Updated: YYYY-MM-DD

ACTION ITEMS
============

ID: REM-001
Finding: [Related PIR finding]
Action: [Specific action required]
Owner: [Name/Role]
Target Date: YYYY-MM-DD
Priority: [Critical/High/Medium/Low]
Status: [Open/In Progress/Completed/Overdue]
Completion Evidence: [Description or N/A]
Verified By: [Name/Role or N/A]
Verification Date: [YYYY-MM-DD or N/A]

[Repeat for each action item]
\`\`\`

### Status Tracking Dashboard Data

| ID | Action Summary | Owner | Target | Status | Days Remaining |
|----|---------------|-------|--------|--------|----------------|
| REM-001 | [Summary] | [Name] | YYYY-MM-DD | [Status] | [N] |
| REM-002 | [Summary] | [Name] | YYYY-MM-DD | [Status] | [N] |

### Completion Evidence Checklist

For each completed remediation action:
- [ ] Action fully implemented
- [ ] Testing/validation completed
- [ ] Documentation updated
- [ ] Stakeholders notified
- [ ] Evidence archived
- [ ] Owner sign-off obtained
- [ ] Verification performed`,
      isRequired: true,
    },
    {
      heading: "5. Lessons Learned Evidence",
      content: `## Lessons Learned Evidence

### Lessons Learned Documentation Template

\`\`\`
LESSONS LEARNED SUMMARY
=======================
Incident: INC-YYYY-NNN
Documented By: [Name/Role]
Date: YYYY-MM-DD

WHAT WORKED WELL
================
1. [Description]
   - Evidence: [How we know this worked]
   - Recommendation: [Continue/Enhance]

2. [Description]
   - Evidence: [How we know this worked]
   - Recommendation: [Continue/Enhance]

WHAT COULD BE IMPROVED
======================
1. [Description]
   - Impact: [How this affected response]
   - Root Cause: [Why this occurred]
   - Remediation: [Action ID reference]

2. [Description]
   - Impact: [How this affected response]
   - Root Cause: [Why this occurred]
   - Remediation: [Action ID reference]

PROCESS IMPROVEMENTS
====================
1. [Process change description]
   - Owner: [Name/Role]
   - Implementation Date: YYYY-MM-DD
   - Validation Method: [How we'll confirm effectiveness]

KNOWLEDGE SHARING
=================
- Training updates required: [Yes/No - details]
- Runbook updates required: [Yes/No - details]
- Policy updates required: [Yes/No - details]
- Shared with: [Teams/external parties]
\`\`\`

### Trend Analysis Data

Document for organizational learning:
- Similar incidents in past 12 months
- Common root cause patterns
- Recurring remediation themes
- Control effectiveness trends`,
      isRequired: true,
    },
  ],
};

// ============================================================================
// ALL TEMPLATES COLLECTION
// ============================================================================

const allTemplates: PolicyHierarchyTemplate[] = [
  // Level 1: Policy (Charter)
  programCharterTemplate,

  // Level 2: Standard (SOPs)
  majorIncidentSOPTemplate,

  // Level 3: Procedure (Feature Guides)
  incidentManagementGuideTemplate,
  slaDashboardGuideTemplate,
  mockDrillsGuideTemplate,
  liaisonHubGuideTemplate,

  // Level 4: Guideline (Control Mappings)
  controlMappingsGuidelineTemplate,

  // Level 5: Work Instruction (Evidence Templates)
  evidenceCollectionWorkInstructionTemplate,
  ncaNotificationEvidenceTemplate,
  postIncidentEvidenceTemplate,
];

// ============================================================================
// SEED FUNCTION
// ============================================================================

export async function seedMicaDoraPolicyHierarchy(): Promise<{
  documents: { seeded: number; skipped: number };
  sections: { seeded: number; skipped: number };
}> {
  logger.info("[Seed] Starting MiCA/DORA Policy Hierarchy seeding...");

  const results = {
    documents: { seeded: 0, skipped: 0 },
    sections: { seeded: 0, skipped: 0 },
  };

  for (const template of allTemplates) {
    try {
      // Check if document already exists
      const existing = await db.query.templateDocuments.findFirst({
        where: (t, { eq }) => eq(t.templateId, template.id),
      });

      if (existing) {
        logger.info(`[Seed] Document already exists: ${template.name}`);
        results.documents.skipped++;
        continue;
      }

      // Calculate word count
      const totalWordCount = template.sections.reduce((sum, section) => {
        return sum + section.content.split(/\s+/).length;
      }, 0);

      // Insert document
      const documentData: InsertTemplateDocument = {
        templateId: template.id,
        templateType: template.templateType,
        version: 1,
        status: "approved",
        source: "manual",
        title: template.name,
        description: template.description,
        category: template.category,
        framework: template.framework,
        totalWordCount,
        estimatedReadTime: Math.ceil(totalWordCount / 200), // ~200 words per minute
        reviewedBy: "Halogate Compliance Team",
        reviewedAt: new Date(),
        publishedAt: new Date(),
      };

      const [insertedDoc] = await db.insert(templateDocuments).values(documentData).returning();
      logger.info(`[Seed] Created document: ${template.name} (ID: ${insertedDoc.id})`);
      results.documents.seeded++;

      // Insert sections
      for (let i = 0; i < template.sections.length; i++) {
        const section = template.sections[i];
        const sectionWordCount = section.content.split(/\s+/).length;

        const sectionData: InsertTemplateSection = {
          documentId: insertedDoc.id,
          position: i + 1,
          heading: section.heading,
          subheading: section.subheading,
          content: section.content,
          wordCount: sectionWordCount,
          isRequired: section.isRequired,
          guidance: section.guidance,
        };

        await db.insert(templateSections).values(sectionData);
        results.sections.seeded++;
      }

      logger.info(`[Seed] Created ${template.sections.length} sections for: ${template.name}`);
    } catch (error) {
      logger.error(`[Seed] Failed to seed template: ${template.name}`, error);
    }
  }

  logger.info("[Seed] MiCA/DORA Policy Hierarchy seeding complete.");
  logger.info(
    `[Seed] Documents: seeded=${results.documents.seeded}, skipped=${results.documents.skipped}`,
  );
  logger.info(
    `[Seed] Sections: seeded=${results.sections.seeded}, skipped=${results.sections.skipped}`,
  );

  return results;
}

// Export templates for use in template registry
export { allTemplates as micaDoraPolicyHierarchyTemplates };
