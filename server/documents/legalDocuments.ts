/**
 * Legal Documents Service for Halogate Admin Portal
 *
 * Provides enterprise-grade legal document templates for multi-tenant SaaS operations:
 * 1. Service Level Agreement (SLA) - Lean Team Edition
 * 2. Statement of Work (SOW) - Technical Lifecycle
 * 3. Master Services Agreement (MSA)
 * 4. Data Protection Agreement (DPA)
 * 5. Non-Disclosure Agreement (NDA)
 *
 * Texas governing law with maximum legal protection and defensibility.
 */

import crypto from "crypto";

export interface LegalDocumentTemplate {
  id: string;
  name: string;
  shortName: string;
  description: string;
  version: string;
  lastUpdated: string;
  category: "operational" | "commercial" | "compliance" | "confidential" | "partner";
  status: "active" | "draft" | "archived";
  sections: DocumentSection[];
  signatures: SignatureBlock[];
  notices: LegalNotice[];
  customizableFields: CustomizableField[];
}

export interface DocumentSection {
  id: string;
  title: string;
  number: string;
  content: string;
  subsections?: DocumentSection[];
  addendums?: Addendum[];
}

export interface Addendum {
  id: string;
  title: string;
  content: string;
}

export interface SignatureBlock {
  id: string;
  party: "provider" | "customer";
  title: string;
  fields: string[];
}

export interface LegalNotice {
  id: string;
  type:
    | "warranty_disclaimer"
    | "governing_law"
    | "dispute_resolution"
    | "severability"
    | "force_majeure"
    | "entire_agreement";
  title: string;
  content: string;
}

export interface CustomizableField {
  id: string;
  name: string;
  description: string;
  defaultValue: string;
  type: "text" | "date" | "number" | "select" | "multiline";
  options?: string[];
  required: boolean;
}

export interface GeneratedDocument {
  id: string;
  templateId: string;
  templateName: string;
  generatedAt: string;
  customizations: Record<string, string>;
  status: "draft" | "pending_signature" | "executed" | "expired";
}

// Texas governing law date format
const currentDate = new Date().toISOString().split("T")[0];

// SLA Template - Lean Team Edition
const slaTemplate: LegalDocumentTemplate = {
  id: "sla-lean-team-v1",
  name: "Service Level Agreement - Lean Team Edition",
  shortName: "SLA",
  description:
    "Defines service availability, response times, and support commitments optimized for small operational teams while maintaining enterprise standards.",
  version: "1.0.0",
  lastUpdated: currentDate,
  category: "operational",
  status: "active",
  customizableFields: [
    {
      id: "customer_name",
      name: "Customer Legal Name",
      description: "Full legal name of the customer organization",
      defaultValue: "",
      type: "text",
      required: true,
    },
    {
      id: "customer_address",
      name: "Customer Address",
      description: "Primary business address",
      defaultValue: "",
      type: "multiline",
      required: true,
    },
    {
      id: "effective_date",
      name: "Effective Date",
      description: "Date this agreement becomes effective",
      defaultValue: currentDate,
      type: "date",
      required: true,
    },
    {
      id: "subscription_tier",
      name: "Subscription Tier",
      description: "Customer's subscription level",
      defaultValue: "Professional",
      type: "select",
      options: ["Starter", "Growth", "Business", "Enterprise", "Institutional"],
      required: true,
    },
    {
      id: "uptime_target",
      name: "Uptime Target",
      description: "Target service availability percentage",
      defaultValue: "99.9%",
      type: "select",
      options: ["99.5%", "99.9%", "99.95%", "99.99%"],
      required: true,
    },
  ],
  sections: [
    {
      id: "sla-1",
      number: "1",
      title: "DEFINITIONS AND INTERPRETATION",
      content: `1.1 "Service" means the Halogate Enterprise Privacy Compliance Platform, a cloud-based multi-tenant software-as-a-service solution accessible via the internet.

1.2 "Scheduled Downtime" means planned maintenance windows occurring every Tuesday from 02:00 to 04:00 UTC, with forty-eight (48) hours advance notice provided via the Service dashboard and registered email addresses.

1.3 "Unscheduled Downtime" means any period during which the Service is unavailable that is not Scheduled Downtime and not attributable to factors outside Provider's reasonable control.

1.4 "Monthly Uptime Percentage" means the total number of minutes in a calendar month minus Unscheduled Downtime minutes, divided by the total number of minutes in that month, expressed as a percentage.

1.5 "Business Hours" means Monday through Friday, 9:00 AM to 6:00 PM Central Time (CT), excluding federal holidays observed in the State of Texas.

1.6 "Response Time" means the elapsed time between Provider's receipt of a properly submitted support request and Provider's initial acknowledgment of such request via the designated support channel.`,
      subsections: [
        {
          id: "sla-1-add",
          number: "1.7",
          title: "Interpretation",
          content: `Unless the context otherwise requires: (a) words importing the singular include the plural and vice versa; (b) headings are for convenience only and shall not affect interpretation; (c) references to statutes include any amendments, re-enactments, or successor legislation.`,
        },
      ],
    },
    {
      id: "sla-2",
      number: "2",
      title: "SERVICE AVAILABILITY COMMITMENT",
      content: `2.1 Provider commits to maintaining a Monthly Uptime Percentage of at least {{uptime_target}} ("Uptime Target") during each calendar month.

2.2 The following shall be excluded from Uptime calculations:
   (a) Scheduled Downtime as defined in Section 1.2;
   (b) Outages resulting from Customer's actions, equipment, or third-party services not within Provider's control;
   (c) Force Majeure events as defined in Section 8;
   (d) Beta, pilot, or sandbox environments;
   (e) API rate limiting applied in accordance with Customer's subscription tier.

2.3 Provider shall use commercially reasonable efforts to provide advance notice of any anticipated service interruptions via status page (status.halogate.io) and registered administrative email addresses.`,
      addendums: [
        {
          id: "sla-2-add-a",
          title: "Addendum A: Uptime Calculation Methodology",
          content: `Uptime shall be measured using Provider's third-party monitoring infrastructure conducting synthetic availability checks from geographically distributed points of presence at five (5) minute intervals. Customer acknowledges that brief connectivity interruptions shorter than five (5) minutes may not be captured in uptime calculations. Provider shall maintain monitoring logs for a minimum of twelve (12) months and shall make such logs available upon reasonable written request.`,
        },
      ],
    },
    {
      id: "sla-3",
      number: "3",
      title: "SUPPORT RESPONSE COMMITMENTS",
      content: `3.1 PRIORITY 1 (URGENT) - Complete Service Unavailability
   Definition: Total loss of Service functionality affecting all authenticated users; critical security vulnerability with active exploitation evidence.
   Response Time: Two (2) hours, 24/7/365
   Resolution Target: Best commercial efforts; status updates every two (2) hours until resolution
   Escalation: Automatic escalation to senior engineering within one (1) hour if unresolved

3.2 PRIORITY 2 (HIGH) - Significant Degradation
   Definition: Major feature unavailable or substantially degraded for multiple users; data processing failures affecting compliance reporting.
   Response Time: Four (4) Business Hours
   Resolution Target: Eight (8) Business Hours
   Escalation: Escalation to engineering lead after four (4) hours if unresolved

3.3 PRIORITY 3 (NORMAL) - Standard Issues
   Definition: Non-critical bugs; general product questions; feature clarification requests; single-user issues with available workaround.
   Response Time: Two (2) Business Days
   Resolution Target: Five (5) Business Days
   Escalation: Standard queue management

3.4 PRIORITY 4 (LOW) - Minor/Cosmetic
   Definition: Minor UI issues; documentation suggestions; feature requests; cosmetic defects.
   Response Time: Three (3) Business Days
   Resolution Target: Addressed in regular product cycle; no guaranteed timeline
   Note: Low-priority items may be batched for efficiency.

3.5 Provider reserves the right to reclassify priority levels based on objective assessment of impact and scope. Customer shall be notified of any reclassification with written justification.`,
      addendums: [
        {
          id: "sla-3-add-a",
          title: "Addendum B: Support Channel Procedures",
          content: `All support requests must be submitted via: (a) the in-application support portal; (b) email to support@halogate.io; or (c) for Enterprise/Institutional tiers, the dedicated Slack channel. Phone support is available exclusively for P1 issues affecting Enterprise and Institutional tier customers. Customer acknowledges that support requests submitted outside designated channels may experience delayed response times. Provider is not obligated to monitor or respond to communications via social media, third-party forums, or personal employee contact information.`,
        },
      ],
    },
    {
      id: "sla-4",
      number: "4",
      title: "SERVICE CREDITS",
      content: `4.1 If Provider fails to meet the Uptime Target in any calendar month, Customer shall be eligible for Service Credits according to the following schedule:

   Monthly Uptime Percentage        Service Credit
   99.0% - 99.9%                   10% of monthly fees
   95.0% - 98.99%                  25% of monthly fees
   90.0% - 94.99%                  50% of monthly fees
   Below 90.0%                     100% of monthly fees

4.2 To receive Service Credits, Customer must submit a written request within thirty (30) days following the month in which the failure occurred. Requests must include: (a) dates and times of observed outages; (b) affected features or functionality; (c) steps taken to report the issue.

4.3 Service Credits shall be applied to future invoices and shall not exceed the total fees paid for the affected month. Service Credits are Customer's sole and exclusive remedy for Provider's failure to meet Uptime Targets.

4.4 Service Credits shall not be payable where the failure results from: (a) Customer's breach of this Agreement; (b) Customer exceeding documented usage limits; (c) issues with Customer's internet connectivity or equipment.`,
    },
    {
      id: "sla-5",
      number: "5",
      title: "MAINTENANCE WINDOWS",
      content: `5.1 Scheduled Maintenance: Provider reserves the right to perform routine maintenance during designated maintenance windows (Tuesday 02:00-04:00 UTC) without such periods counting against Uptime calculations.

5.2 Emergency Maintenance: Provider may perform emergency maintenance outside scheduled windows when necessary to: (a) address critical security vulnerabilities; (b) prevent imminent service degradation; (c) comply with urgent regulatory requirements. Provider shall use commercially reasonable efforts to provide advance notice when feasible.

5.3 Major Updates: Significant platform updates requiring extended downtime shall be communicated at least seven (7) calendar days in advance, with Customer consultation for Enterprise and Institutional tiers regarding optimal timing.`,
    },
    {
      id: "sla-6",
      number: "6",
      title: "PERFORMANCE METRICS AND MONITORING",
      content: `6.1 Provider shall maintain real-time service health monitoring accessible via status.halogate.io, displaying:
   (a) Current operational status of core service components;
   (b) Scheduled maintenance notifications;
   (c) Incident history for the preceding ninety (90) days;
   (d) Historical uptime statistics.

6.2 Provider shall deliver monthly SLA compliance reports to Enterprise and Institutional tier customers, including:
   (a) Monthly Uptime Percentage calculation;
   (b) Summary of incidents affecting availability;
   (c) Response time compliance metrics;
   (d) Planned maintenance summary.

6.3 Customer may request an annual SLA review meeting to discuss performance trends and improvement opportunities.`,
    },
    {
      id: "sla-7",
      number: "7",
      title: "CUSTOMER RESPONSIBILITIES",
      content: `7.1 Customer shall: (a) maintain accurate contact information for support communications; (b) designate authorized personnel for priority classification decisions; (c) cooperate in good faith with troubleshooting requests; (d) implement Provider-recommended security configurations.

7.2 Customer acknowledges that failure to maintain supported browser versions, operating systems, or network configurations may impact service performance.

7.3 Customer shall not: (a) engage in activities that destabilize shared infrastructure ("Noisy Neighbor" behavior); (b) exceed documented API rate limits without prior arrangement; (c) use the Service for stress testing without prior written approval.`,
    },
    {
      id: "sla-8",
      number: "8",
      title: "FORCE MAJEURE",
      content: `Neither party shall be liable for delays or failures in performance resulting from circumstances beyond its reasonable control, including but not limited to: acts of God; natural disasters; pandemic or epidemic; war, terrorism, or civil unrest; government actions or regulations; failure of third-party telecommunications or cloud infrastructure providers (including but not limited to Amazon Web Services, Google Cloud Platform, Microsoft Azure regional outages); power outages affecting Provider's data centers; cyberattacks of unprecedented scale affecting global internet infrastructure.

Provider shall promptly notify Customer of any Force Majeure event and shall use commercially reasonable efforts to mitigate its impact and resume normal operations.`,
    },
    {
      id: "sla-9",
      number: "9",
      title: "TERM AND TERMINATION",
      content: `9.1 This SLA shall remain in effect for the duration of Customer's active subscription to the Service.

9.2 Provider may modify this SLA upon sixty (60) days' written notice. Continued use of the Service following such notice period constitutes acceptance of modified terms.

9.3 If Customer objects to modifications, Customer may terminate the subscription within the notice period and receive a pro-rated refund of prepaid fees.`,
    },
    {
      id: "sla-10",
      number: "10",
      title: "GOVERNING LAW AND DISPUTE RESOLUTION",
      content: `10.1 This Agreement shall be governed by and construed in accordance with the laws of the State of Texas, without regard to its conflict of laws principles.

10.2 Any dispute arising under or related to this Agreement shall be resolved through binding arbitration administered by the American Arbitration Association under its Commercial Arbitration Rules, with arbitration conducted in Dallas, Texas.

10.3 Each party shall bear its own costs and attorneys' fees unless the arbitrator determines that a party's claims or defenses were frivolous, in which case the non-prevailing party shall bear all costs.

10.4 Notwithstanding the foregoing, either party may seek injunctive relief in state or federal courts located in Dallas County, Texas, to protect confidential information or intellectual property rights.`,
    },
  ],
  signatures: [
    {
      id: "sig-provider",
      party: "provider",
      title: "HALOGATE",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
    {
      id: "sig-customer",
      party: "customer",
      title: "CUSTOMER",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
  ],
  notices: [
    {
      id: "notice-warranty",
      type: "warranty_disclaimer",
      title: "WARRANTY DISCLAIMER",
      content: `EXCEPT AS EXPRESSLY SET FORTH IN THIS AGREEMENT, THE SERVICE IS PROVIDED "AS IS" AND PROVIDER DISCLAIMS ALL WARRANTIES, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE, AND NON-INFRINGEMENT. PROVIDER DOES NOT WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED, ERROR-FREE, OR COMPLETELY SECURE.`,
    },
    {
      id: "notice-severability",
      type: "severability",
      title: "SEVERABILITY",
      content: `If any provision of this Agreement is held to be invalid, illegal, or unenforceable, the remaining provisions shall continue in full force and effect. The invalid provision shall be modified to the minimum extent necessary to make it valid and enforceable while preserving the parties' original intent.`,
    },
  ],
};

// SOW Template - Technical Lifecycle
const sowTemplate: LegalDocumentTemplate = {
  id: "sow-technical-lifecycle-v1",
  name: "Statement of Work - Technical Lifecycle",
  shortName: "SOW",
  description:
    "Defines project phases, deliverables, timelines, and acceptance criteria for privacy compliance platform implementation.",
  version: "1.0.0",
  lastUpdated: currentDate,
  category: "operational",
  status: "active",
  customizableFields: [
    {
      id: "customer_name",
      name: "Customer Legal Name",
      description: "Full legal name of the customer organization",
      defaultValue: "",
      type: "text",
      required: true,
    },
    {
      id: "project_name",
      name: "Project Name",
      description: "Name for this implementation project",
      defaultValue: "Privacy Compliance Platform Implementation",
      type: "text",
      required: true,
    },
    {
      id: "effective_date",
      name: "Effective Date",
      description: "Project start date",
      defaultValue: currentDate,
      type: "date",
      required: true,
    },
    {
      id: "estimated_completion",
      name: "Estimated Completion",
      description: "Target project completion date",
      defaultValue: "",
      type: "date",
      required: true,
    },
    {
      id: "total_project_fee",
      name: "Total Project Fee",
      description: "Total implementation fee in USD",
      defaultValue: "25,000",
      type: "text",
      required: true,
    },
    {
      id: "tenant_count",
      name: "Initial Tenant/User Count",
      description: "Number of users to onboard",
      defaultValue: "50",
      type: "number",
      required: true,
    },
  ],
  sections: [
    {
      id: "sow-1",
      number: "1",
      title: "PROJECT OVERVIEW AND OBJECTIVES",
      content: `1.1 This Statement of Work ("SOW") is entered into pursuant to the Master Services Agreement ("MSA") between Halogate ("Provider") and {{customer_name}} ("Customer") and describes the specific implementation services to be provided.

1.2 Project Name: {{project_name}}

1.3 Project Objectives:
   (a) Deploy and configure the Halogate Privacy Compliance Platform for Customer's multi-tenant environment;
   (b) Migrate existing privacy program data to the new compliant schema;
   (c) Configure automated compliance monitoring and alerting;
   (d) Train designated Customer personnel on platform administration;
   (e) Transition to steady-state operations under the Service Level Agreement.

1.4 This SOW incorporates by reference the terms and conditions of the MSA. In the event of conflict, this SOW shall govern with respect to the Services described herein.`,
    },
    {
      id: "sow-2",
      number: "2",
      title: "PHASE 1: DISCOVERY AND CONFIGURATION",
      content: `2.1 Duration: Weeks 1-2

2.2 Provider Deliverables:
   (a) Conduct kick-off meeting and stakeholder interviews (up to 8 hours);
   (b) Document current privacy program structure, data flows, and compliance requirements;
   (c) Configure tenant isolation and data classification schemas;
   (d) Establish integration connections with Customer's identity provider (SSO/SAML);
   (e) Deploy regulatory framework mappings (GDPR, CCPA, HIPAA as applicable);
   (f) Deliver Configuration Specification Document for Customer approval.

2.3 Customer Responsibilities:
   (a) Provide access to existing privacy documentation and policies;
   (b) Designate project lead and technical contact;
   (c) Provide identity provider configuration details and test credentials;
   (d) Review and approve Configuration Specification within five (5) Business Days.

2.4 Milestone: Configuration Specification Approval
2.5 Payment: 30% of Total Project Fee due upon milestone acceptance.`,
      addendums: [
        {
          id: "sow-2-add",
          title: "Addendum A: Configuration Scope Limitations",
          content: `Standard configuration includes: single SSO provider integration; up to 5 custom data classification labels; up to 3 regulatory framework mappings; standard role-based access control templates. Additional configuration items are subject to change order pricing at Provider's then-current professional services rates.`,
        },
      ],
    },
    {
      id: "sow-3",
      number: "3",
      title: "PHASE 2: DATA MIGRATION AND INTEGRATION",
      content: `3.1 Duration: Weeks 3-5

3.2 Provider Deliverables:
   (a) Develop data migration scripts for Customer's existing privacy records;
   (b) Execute test migration in staging environment;
   (c) Configure webhook integrations for specified third-party systems;
   (d) Implement automated data inventory synchronization;
   (e) Validate data integrity post-migration;
   (f) Deliver Migration Validation Report.

3.3 Customer Responsibilities:
   (a) Provide data exports in Provider-specified format (CSV, JSON, or via API);
   (b) Validate migrated data accuracy within three (3) Business Days of test migration;
   (c) Provide API credentials for integrated systems;
   (d) Execute User Acceptance Testing using provided test scripts.

3.4 Data Migration Scope:
   - Data Subject Records: Up to 100,000 records
   - DSAR History: Up to 500 requests
   - Policy Documents: Up to 50 documents
   - Additional records: Quoted separately

3.5 Milestone: Migration Validation Report Acceptance
3.6 Payment: 30% of Total Project Fee due upon milestone acceptance.`,
    },
    {
      id: "sow-4",
      number: "4",
      title: "PHASE 3: STRESS TESTING AND VALIDATION",
      content: `4.1 Duration: Week 6

4.2 Provider Deliverables:
   (a) Execute load testing with synthetic traffic simulating 2x projected peak usage;
   (b) Verify API response times under load meet SLA targets;
   (c) Validate multi-tenant isolation under concurrent access scenarios;
   (d) Test failover and disaster recovery procedures;
   (e) Deliver Performance Validation Report including:
       - API response time percentiles (p50, p95, p99);
       - Error rates under load;
       - Resource utilization metrics;
       - Recommendations for production scaling.

4.3 Customer Responsibilities:
   (a) Provide realistic usage projections and peak load estimates;
   (b) Participate in failover testing validation;
   (c) Accept or document exceptions within three (3) Business Days.

4.4 Milestone: Performance Validation Report Acceptance
4.5 Payment: 20% of Total Project Fee due upon milestone acceptance.`,
    },
    {
      id: "sow-5",
      number: "5",
      title: "PHASE 4: TRAINING AND OPERATIONAL HANDOVER",
      content: `5.1 Duration: Week 7-8

5.2 Provider Deliverables:
   (a) Conduct administrator training (up to 8 hours, delivered virtually);
   (b) Provide end-user training materials (recorded videos, documentation);
   (c) Configure monitoring dashboards and alerting rules;
   (d) Establish support escalation procedures;
   (e) Deliver Operations Runbook including:
       - System administration procedures;
       - Incident response workflows;
       - Backup and recovery procedures;
       - Contact information and escalation paths.

5.3 Customer Responsibilities:
   (a) Designate personnel for administrator training (up to 5 participants);
   (b) Distribute end-user training materials to applicable users;
   (c) Confirm operational readiness within five (5) Business Days.

5.4 Milestone: Operational Handover Acceptance
5.5 Payment: 20% of Total Project Fee due upon milestone acceptance.

5.6 Following Operational Handover, Customer transitions to "Monitor & Triage" steady-state phase governed by the SLA.`,
    },
    {
      id: "sow-6",
      number: "6",
      title: "OUT OF SCOPE",
      content: `6.1 The following items are expressly excluded from this SOW and require separate engagement:

   (a) Custom Feature Development: Any functionality not available in the standard Halogate platform as of the Effective Date;
   
   (b) On-Demand Manual Data Exports: Ad-hoc data extraction requests outside automated reporting capabilities (unless such exports are pre-configured during Phase 1);
   
   (c) Custom Integrations: Integration with systems not listed in Provider's supported connector catalog;
   
   (d) Historical Data Entry: Manual entry of historical compliance records not available in digital format for migration;
   
   (e) Third-Party System Remediation: Configuration or troubleshooting of Customer's third-party systems required for integration;
   
   (f) Extended Training: Training sessions beyond allocated hours or on-site training;
   
   (g) Post-Implementation Modifications: Changes to configuration or data schema after Operational Handover acceptance;
   
   (h) Regulatory Advisory: Legal advice regarding regulatory interpretation or compliance strategy (Customer should engage qualified legal counsel).

6.2 Out-of-scope items may be addressed via Change Order at Provider's then-current professional services rates.`,
    },
    {
      id: "sow-7",
      number: "7",
      title: "PROJECT GOVERNANCE",
      content: `7.1 Project Management: Provider shall assign a dedicated Project Manager to coordinate activities, track milestones, and serve as primary point of contact.

7.2 Status Reporting: Provider shall deliver weekly status reports via email including: completed activities, planned activities, risks/issues, and milestone tracking.

7.3 Steering Committee: For Enterprise/Institutional engagements, bi-weekly steering committee meetings shall include executive sponsors from both parties.

7.4 Change Control: Any changes to scope, schedule, or deliverables require written Change Order signed by authorized representatives of both parties. Change Orders shall specify impact on schedule, fees, and resources.

7.5 Issue Escalation:
   Level 1: Project Manager to Customer Project Lead
   Level 2: Provider Account Executive to Customer Executive Sponsor
   Level 3: Provider VP Operations to Customer C-Level Designee`,
    },
    {
      id: "sow-8",
      number: "8",
      title: "ACCEPTANCE CRITERIA AND PROCEDURES",
      content: `8.1 Each deliverable shall be subject to Customer review and acceptance according to the following procedure:

   (a) Provider delivers completed deliverable with acceptance criteria checklist;
   (b) Customer has period specified per milestone (typically 3-5 Business Days) to review;
   (c) Customer shall accept deliverable or provide written rejection with specific deficiencies;
   (d) Provider shall remediate documented deficiencies within five (5) Business Days;
   (e) Customer re-reviews remediated deliverable within three (3) Business Days.

8.2 If Customer fails to provide acceptance or rejection within the specified period, the deliverable shall be deemed accepted.

8.3 Acceptance shall not be unreasonably withheld. Rejection must identify specific, objective failures to meet documented acceptance criteria.`,
    },
    {
      id: "sow-9",
      number: "9",
      title: "FEES AND PAYMENT TERMS",
      content: `9.1 Total Project Fee: USD {{total_project_fee}}

9.2 Payment Schedule:
   - Phase 1 Completion: 30% ({{total_project_fee}} x 0.30)
   - Phase 2 Completion: 30% ({{total_project_fee}} x 0.30)
   - Phase 3 Completion: 20% ({{total_project_fee}} x 0.20)
   - Phase 4 Completion: 20% ({{total_project_fee}} x 0.20)

9.3 Invoices are due Net 30 from invoice date. Late payments accrue interest at 1.5% per month or the maximum rate permitted by Texas law, whichever is lower.

9.4 Travel and Expenses: This SOW assumes all services delivered remotely. On-site services, if requested, shall be invoiced at actual cost plus 15% administrative markup, with prior Customer approval for expenses exceeding $500.

9.5 Change Order Rates: Additional services are billed at $275/hour for Senior Engineer, $225/hour for Engineer, $175/hour for Analyst.`,
    },
    {
      id: "sow-10",
      number: "10",
      title: "TERM AND TERMINATION",
      content: `10.1 This SOW commences on the Effective Date and continues until completion of all deliverables or earlier termination.

10.2 Estimated Completion: {{estimated_completion}}

10.3 Either party may terminate this SOW:
   (a) For cause: Upon thirty (30) days' written notice if the other party materially breaches and fails to cure within such period;
   (b) For convenience: Upon sixty (60) days' written notice, with Customer obligated to pay for work completed through termination date.

10.4 Upon termination, Provider shall deliver all work product completed as of termination date, and Customer shall pay all undisputed amounts owed.`,
    },
  ],
  signatures: [
    {
      id: "sig-provider",
      party: "provider",
      title: "HALOGATE",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
    {
      id: "sig-customer",
      party: "customer",
      title: "CUSTOMER",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
  ],
  notices: [
    {
      id: "notice-entire",
      type: "entire_agreement",
      title: "ENTIRE AGREEMENT",
      content: `This SOW, together with the MSA and any exhibits or attachments, constitutes the entire agreement between the parties with respect to the Services described herein and supersedes all prior negotiations, representations, or agreements relating to this subject matter.`,
    },
  ],
};

// MSA Template - Master Services Agreement
const msaTemplate: LegalDocumentTemplate = {
  id: "msa-saas-v1",
  name: "Master Services Agreement",
  shortName: "MSA",
  description:
    "Governs the long-term commercial relationship between Provider and Customer for SaaS services, including key protective clauses for lean operations.",
  version: "1.0.0",
  lastUpdated: currentDate,
  category: "commercial",
  status: "active",
  customizableFields: [
    {
      id: "customer_name",
      name: "Customer Legal Name",
      description: "Full legal name of the customer organization",
      defaultValue: "",
      type: "text",
      required: true,
    },
    {
      id: "customer_address",
      name: "Customer Address",
      description: "Primary business address",
      defaultValue: "",
      type: "multiline",
      required: true,
    },
    {
      id: "effective_date",
      name: "Effective Date",
      description: "Date this agreement becomes effective",
      defaultValue: currentDate,
      type: "date",
      required: true,
    },
    {
      id: "initial_term",
      name: "Initial Term (months)",
      description: "Initial contract duration",
      defaultValue: "12",
      type: "select",
      options: ["12", "24", "36"],
      required: true,
    },
    {
      id: "subscription_tier",
      name: "Subscription Tier",
      description: "Customer's subscription level",
      defaultValue: "Professional",
      type: "select",
      options: ["Starter", "Growth", "Business", "Enterprise", "Institutional"],
      required: true,
    },
    {
      id: "monthly_fee",
      name: "Monthly Subscription Fee",
      description: "Monthly fee in USD",
      defaultValue: "2,499",
      type: "text",
      required: true,
    },
  ],
  sections: [
    {
      id: "msa-1",
      number: "1",
      title: "DEFINITIONS",
      content: `1.1 "Affiliate" means any entity that directly or indirectly controls, is controlled by, or is under common control with a party.

1.2 "Authorized User" means Customer's employees, contractors, and agents authorized to access the Service under Customer's account.

1.3 "Confidential Information" means any non-public information disclosed by either party, including technical data, business strategies, customer lists, pricing, and source code.

1.4 "Customer Data" means all data, content, and materials uploaded, submitted, or transmitted to the Service by Customer or Authorized Users.

1.5 "Documentation" means Provider's then-current user guides, training materials, and technical documentation for the Service.

1.6 "Order Form" means any ordering document specifying Services, pricing, and terms executed by the parties.

1.7 "Service" or "Services" means the Halogate Privacy Compliance Platform and related professional services as specified in Order Forms.

1.8 "Subscription Term" means the period during which Customer has access to the Service as specified in the applicable Order Form.`,
    },
    {
      id: "msa-2",
      number: "2",
      title: "SERVICES AND LICENSE GRANT",
      content: `2.1 Provider grants Customer a non-exclusive, non-transferable, limited license to access and use the Service during the Subscription Term solely for Customer's internal business purposes and in accordance with the Documentation.

2.2 Customer may permit Authorized Users to access the Service, provided Customer remains responsible for their compliance with this Agreement.

2.3 Customer may not: (a) sublicense, sell, or transfer rights to the Service; (b) modify, copy, or create derivative works; (c) reverse engineer, decompile, or disassemble the Service; (d) access the Service to build a competing product; (e) use the Service in violation of applicable law.

2.4 Provider retains all right, title, and interest in the Service, including all intellectual property rights, modifications, and derivative works.`,
    },
    {
      id: "msa-3",
      number: "3",
      title: "CUSTOMER DATA AND INTELLECTUAL PROPERTY",
      content: `3.1 Customer retains all right, title, and interest in Customer Data. Customer grants Provider a limited license to process Customer Data solely to provide the Service.

3.2 Provider may use aggregated, anonymized data derived from Customer's use of the Service for product improvement, benchmarking, and analytics, provided such data does not identify Customer or any individual.

3.3 Customer represents that it has all necessary rights to Customer Data and that processing Customer Data as contemplated by this Agreement does not violate any applicable law or third-party rights.

3.4 Any feedback, suggestions, or enhancement requests provided by Customer may be incorporated into the Service without obligation or compensation, provided such incorporation does not disclose Customer Confidential Information.

3.5 MACHINE LEARNING AND AI DATA USAGE: Provider may use anonymized, aggregated data derived from Customer's use of the Service to train, improve, and develop machine learning models and artificial intelligence features, subject to the following conditions:
   (a) Provider employs differential privacy techniques or equivalent privacy-preserving methods to prevent re-identification of Customer or individual data subjects;
   (b) Training data excludes Customer Confidential Information and personal data that has not been properly anonymized;
   (c) Model outputs are reviewed to prevent inadvertent disclosure of training data;
   (d) Customer may opt out of AI training data usage via the AI Data Preferences dashboard in the Service settings without affecting core Service functionality (note: opting out may limit access to certain AI-powered features);
   (e) Provider maintains a public AI Transparency Statement at halogate.io/ai-transparency describing AI features, data usage, and model training practices;
   (f) For Enterprise and Institutional tiers, Provider will provide advance notice of material changes to AI data usage practices.

3.6 THIRD-PARTY AI SERVICES: Where the Service utilizes third-party AI services (such as OpenAI), such usage is governed by the Data Processing Agreement and sub-processor provisions herein. Provider shall ensure that third-party AI providers are contractually prohibited from using Customer Data to train their general models unless Customer has provided explicit opt-in consent.`,
    },
    {
      id: "msa-4",
      number: "4",
      title: "FEES AND PAYMENT",
      content: `4.1 Customer shall pay fees as specified in the applicable Order Form. Unless otherwise stated, fees are quoted in United States Dollars (USD).

4.2 Invoices are due Net 30 from invoice date. Late payments accrue interest at the lesser of 1.5% per month or the maximum rate permitted by applicable law.

4.3 All fees are exclusive of taxes. Customer shall pay all applicable sales, use, VAT, or similar taxes, excluding taxes based on Provider's income.

4.4 Fees are non-refundable except as expressly provided in this Agreement or required by applicable law.

4.5 Provider may increase fees upon thirty (30) days' written notice prior to any Renewal Term, with increases not exceeding 7% annually absent extraordinary circumstances.`,
    },
    {
      id: "msa-5",
      number: "5",
      title: "TERM AND TERMINATION",
      content: `5.1 This Agreement commences on the Effective Date and continues until terminated.

5.2 Initial Subscription Term: {{initial_term}} months from Effective Date.

5.3 Automatic Renewal: The Subscription Term shall automatically renew for successive periods equal to the Initial Term unless either party provides written notice of non-renewal at least sixty (60) days prior to expiration.

5.4 Termination for Cause: Either party may terminate this Agreement upon thirty (30) days' written notice if the other party materially breaches and fails to cure within such period.

5.5 Termination for Insolvency: Either party may terminate immediately upon written notice if the other party: (a) becomes insolvent; (b) files for bankruptcy; (c) makes an assignment for benefit of creditors; or (d) ceases operations.

5.6 Effect of Termination:
   (a) Customer's access to the Service terminates immediately;
   (b) Customer shall pay all amounts due through termination date;
   (c) Upon written request within thirty (30) days, Provider shall export Customer Data in standard format;
   (d) Provider shall delete Customer Data within ninety (90) days unless legally required to retain;
   (e) Sections 1, 3, 6, 7, 8, 9, 10, 11, 12, and 13 survive termination.`,
    },
    {
      id: "msa-6",
      number: "6",
      title: "CONFIDENTIALITY",
      content: `6.1 Each party agrees to: (a) hold Confidential Information in strict confidence; (b) use Confidential Information only for purposes of this Agreement; (c) protect Confidential Information with at least the same degree of care used for its own confidential information, but no less than reasonable care; (d) limit disclosure to employees and contractors with a need to know who are bound by confidentiality obligations.

6.2 Confidential Information excludes information that: (a) is or becomes publicly available without breach; (b) was known to the receiving party without restriction prior to disclosure; (c) is independently developed without use of Confidential Information; (d) is rightfully obtained from a third party without restriction.

6.3 A party may disclose Confidential Information if required by law, provided the disclosing party: (a) gives prompt written notice if legally permitted; (b) cooperates with efforts to obtain protective treatment; (c) discloses only the minimum required.

6.4 Confidentiality obligations survive for five (5) years following disclosure, except for trade secrets which survive indefinitely.`,
    },
    {
      id: "msa-7",
      number: "7",
      title: "WARRANTIES AND DISCLAIMERS",
      content: `7.1 Provider Warranties: Provider warrants that:
   (a) The Service will perform materially in accordance with the Documentation during the Subscription Term;
   (b) The Service will substantially conform to industry-standard practices for SaaS compliance management platforms;
   (c) Provider has the authority to enter this Agreement;
   (d) Provider will not knowingly introduce viruses or malicious code into the Service;
   (e) Professional services will be performed in a professional and workmanlike manner consistent with industry standards;
   (f) Provider maintains commercially reasonable security measures appropriate for the processing of sensitive compliance data.

7.2 Customer Warranties: Customer warrants that:
   (a) Customer has the authority to enter this Agreement;
   (b) Customer's use of the Service will comply with applicable laws;
   (c) Customer Data does not infringe third-party rights.

7.3 COMPLIANCE FACILITATION DISCLAIMER: THE SERVICE PROVIDES TOOLS AND WORKFLOWS TO FACILITATE COMPLIANCE MANAGEMENT. PROVIDER DOES NOT WARRANT OR GUARANTEE THAT USE OF THE SERVICE WILL RESULT IN REGULATORY COMPLIANCE, AUDIT SUCCESS, CERTIFICATION APPROVAL, OR AVOIDANCE OF REGULATORY PENALTIES. CUSTOMER IS SOLELY RESPONSIBLE FOR ITS COMPLIANCE PROGRAMS AND REGULATORY OBLIGATIONS. THE SERVICE IS NOT A SUBSTITUTE FOR LEGAL, ACCOUNTING, OR AUDIT PROFESSIONAL SERVICES.

7.4 LIMITED WARRANTY DISCLAIMER: EXCEPT AS EXPRESSLY SET FORTH IN SECTION 7.1, PROVIDER DISCLAIMS ALL OTHER WARRANTIES, EXPRESS OR IMPLIED, INCLUDING IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE BEYOND THOSE DESCRIBED IN SECTION 7.1(b). PROVIDER DOES NOT WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED OR ERROR-FREE, BUT COMMITS TO COMMERCIALLY REASONABLE EFFORTS TO MAINTAIN SERVICE AVAILABILITY AND CORRECT MATERIAL DEFECTS. CUSTOMER'S REMEDY FOR BREACH OF THE WARRANTIES IN SECTION 7.1 IS SERVICE CORRECTION OR, IF PROVIDER CANNOT REASONABLY CORRECT THE BREACH, TERMINATION WITH PRO-RATED REFUND.`,
    },
    {
      id: "msa-8",
      number: "8",
      title: "LIMITATION OF LIABILITY",
      content: `8.1 EXCLUSION OF DAMAGES: TO THE MAXIMUM EXTENT PERMITTED BY LAW, NEITHER PARTY SHALL BE LIABLE FOR INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, EXEMPLARY, OR PUNITIVE DAMAGES, INCLUDING LOST PROFITS, LOST REVENUE, LOSS OF DATA, LOSS OF GOODWILL, OR COST OF SUBSTITUTE SERVICES, REGARDLESS OF WHETHER SUCH PARTY WAS ADVISED OF THE POSSIBILITY OF SUCH DAMAGES.

8.2 AGGREGATE LIABILITY CAP - TIERED BY SUBSCRIPTION: EXCEPT FOR THE CARVE-OUTS IN SECTION 8.3, EACH PARTY'S TOTAL CUMULATIVE LIABILITY ARISING FROM OR RELATED TO THIS AGREEMENT SHALL NOT EXCEED:
   (a) Starter and Growth Tiers: Fees paid or payable during the twelve (12) months immediately preceding the event;
   (b) Business Tier: Fees paid or payable during the eighteen (18) months immediately preceding the event;
   (c) Enterprise Tier: Fees paid or payable during the twenty-four (24) months immediately preceding the event;
   (d) Institutional Tier: The greater of (i) fees paid in the preceding thirty-six (36) months, or (ii) $1,000,000 USD, or as separately negotiated in writing.

8.3 CARVE-OUTS: The limitations in Sections 8.1 and 8.2 shall not apply to:
   (a) Breach of confidentiality obligations under Section 6;
   (b) Indemnification obligations under Section 9;
   (c) Gross negligence or willful misconduct;
   (d) Customer's payment obligations;
   (e) Infringement of intellectual property rights;
   (f) Data breaches resulting from Provider's failure to maintain commercially reasonable security measures.

8.4 For carve-out items, liability shall be capped at:
   (a) Starter/Growth/Business Tiers: Greater of (i) fees paid in the preceding twenty-four (24) months; or (ii) $500,000 USD
   (b) Enterprise Tier: Greater of (i) fees paid in the preceding thirty-six (36) months; or (ii) $2,000,000 USD
   (c) Institutional Tier: As separately negotiated in writing

8.5 INSURANCE DISCLOSURE: Provider maintains cyber liability and errors & omissions insurance with aggregate limits of $5,000,000 USD. Customer may request certificate of insurance upon written request. Higher coverage limits may be obtained for Enterprise and Institutional tiers upon request and with corresponding premium adjustments to subscription fees.

8.6 The parties acknowledge that these limitations reflect a reasonable allocation of risk based on subscription tier and pricing, and form an essential basis of the bargain.`,
      addendums: [
        {
          id: "msa-8-add",
          title: "Addendum: Liability and Risk Allocation",
          content: `Provider's liability limitations are structured to align with Customer's subscription tier and the corresponding service levels, features, and support commitments. Enterprise and Institutional tier customers receive enhanced liability caps reflecting their heightened operational dependencies and risk profiles. Provider maintains professional liability insurance as disclosed in Section 8.5. Custom liability arrangements may be negotiated for Institutional tier customers with unique risk requirements, subject to underwriting approval and premium adjustments.`,
        },
      ],
    },
    {
      id: "msa-9",
      number: "9",
      title: "INDEMNIFICATION",
      content: `9.1 Provider Indemnification: Provider shall defend, indemnify, and hold harmless Customer from third-party claims alleging that the Service, as provided by Provider, infringes a valid patent, copyright, or trademark, or misappropriates trade secrets, provided Customer: (a) promptly notifies Provider; (b) grants Provider sole control of defense and settlement; (c) provides reasonable cooperation.

9.2 If the Service is held to infringe, Provider may at its option: (a) obtain rights for continued use; (b) modify the Service to be non-infringing; or (c) terminate the affected Service with pro-rated refund.

9.3 Provider's obligations do not apply to claims arising from: (a) modifications by Customer; (b) combination with non-Provider products; (c) Customer's specifications; (d) use beyond scope of license.

9.4 Customer Indemnification: Customer shall defend, indemnify, and hold harmless Provider from third-party claims arising from: (a) Customer Data; (b) Customer's use of Service in violation of this Agreement; (c) Customer's violation of applicable laws.

9.5 This Section 9 states the indemnifying party's sole liability and the indemnified party's exclusive remedy for third-party infringement or misappropriation claims.`,
    },
    {
      id: "msa-10",
      number: "10",
      title: "SUSPENSION OF SERVICE",
      content: `10.1 Provider may suspend Customer's access to the Service, in whole or in part, without liability if:
   (a) Customer fails to pay undisputed amounts within fifteen (15) days of written notice of delinquency;
   (b) Customer's use threatens the security, integrity, or availability of the Service for other customers ("Noisy Neighbor" behavior);
   (c) Provider reasonably believes Customer is using the Service in violation of applicable law;
   (d) Required by governmental or regulatory authority.

10.2 Provider shall provide reasonable advance notice of suspension when practicable and shall restore access promptly upon resolution of the underlying cause.

10.3 Suspension does not relieve Customer of payment obligations accrued prior to suspension.`,
    },
    {
      id: "msa-11",
      number: "11",
      title: "NON-SOLICITATION",
      content: `11.1 During the Term and for twelve (12) months thereafter, neither party shall directly solicit for employment any employee of the other party who was materially involved in performing or receiving Services under this Agreement, without prior written consent.

11.2 This restriction does not apply to: (a) general employment advertising not specifically targeted at the other party's employees; (b) employees who initiate contact without solicitation; (c) employees who have been terminated by the other party.

11.3 If a party breaches this Section, the other party may recover liquidated damages equal to fifty percent (50%) of the hired employee's first-year total compensation, which the parties agree is a reasonable estimate of damages and not a penalty.`,
    },
    {
      id: "msa-12",
      number: "12",
      title: "FORCE MAJEURE",
      content: `12.1 Neither party shall be liable for delays or failures in performance resulting from circumstances beyond its reasonable control, including but not limited to:
   (a) Acts of God, natural disasters, fires, floods, earthquakes, or severe weather events;
   (b) Pandemic, epidemic, or public health emergencies, including government-mandated lockdowns, shelter-in-place orders, quarantine requirements, or restrictions on business operations;
   (c) War, terrorism, civil unrest, riots, insurrection, or acts of public enemies;
   (d) Government actions, regulations, embargoes, sanctions, or changes in law that materially impair performance;
   (e) Failure of third-party cloud infrastructure providers (Amazon Web Services, Microsoft Azure, Google Cloud Platform) including regional outages exceeding 24 hours;
   (f) Nationwide or regional power outages affecting Provider's data centers or Customer's access infrastructure;
   (g) Cyberattacks of unprecedented scale affecting global internet infrastructure, BGP routing, or DNS systems;
   (h) Blockchain network failures, hard forks, or consensus failures materially affecting Provider's infrastructure operations (where Provider has implemented industry-standard multi-chain redundancy);
   (i) Cryptocurrency network congestion, delayed block confirmations, or smart contract platform failures preventing Service delivery (where Provider has implemented commercially reasonable fallback mechanisms);
   (j) Mass employee unavailability due to illness, travel restrictions, or emergency conditions (provided Provider maintains cross-trained personnel and business continuity plans).

12.2 MITIGATION OBLIGATIONS: The affected party shall:
   (a) Promptly notify the other party of the Force Majeure event, its expected duration, and impact on performance;
   (b) Use commercially reasonable efforts to mitigate impact and resume performance, including implementation of alternate staffing, backup infrastructure, or workaround procedures;
   (c) Keep the other party regularly informed of mitigation progress with status updates at least weekly;
   (d) For Provider: Implement documented business continuity procedures including alternate vendor arrangements, geographic failover, and emergency staffing protocols.

12.3 SUPPLY CHAIN RESILIENCE: Provider shall maintain documented supplier diversification strategies to minimize single-point-of-failure risks from hardware, infrastructure, or critical service dependencies.

12.4 If a Force Majeure event prevents substantial performance for more than sixty (60) consecutive days, either party may terminate affected Services without liability. For partial service degradation, fees shall be adjusted proportionally for the affected period.

12.5 CRYPTOCURRENCY-SPECIFIC PROVISIONS: For Force Majeure events related to blockchain infrastructure (Section 12.1(h)-(i)), Provider's obligations are excused only if:
   (a) The event affects multiple major blockchain networks simultaneously; or
   (b) The event affects Provider's primary and backup blockchain infrastructure; and
   (c) Provider has implemented and documented industry-standard redundancy measures prior to the event.`,
    },
    {
      id: "msa-13",
      number: "13",
      title: "GENERAL PROVISIONS",
      content: `13.1 Governing Law: This Agreement shall be governed by and construed in accordance with the laws of the State of Texas, without regard to its conflict of laws principles. The United Nations Convention on Contracts for the International Sale of Goods does not apply.

13.2 Dispute Resolution: Any dispute arising under or related to this Agreement shall first be escalated to executive representatives for good-faith resolution. If unresolved within thirty (30) days, disputes shall be resolved through binding arbitration administered by the American Arbitration Association under its Commercial Arbitration Rules, conducted in Dallas, Texas.

13.3 Injunctive Relief: Notwithstanding Section 13.2, either party may seek injunctive relief in state or federal courts located in Dallas County, Texas, to protect confidential information or intellectual property rights.

13.4 Assignment: Neither party may assign this Agreement without prior written consent, except that either party may assign to an Affiliate or in connection with a merger, acquisition, or sale of substantially all assets. Any prohibited assignment is void.

13.5 Notices: Notices must be in writing and delivered by: (a) personal delivery; (b) certified mail, return receipt requested; (c) overnight courier; or (d) email with confirmation of receipt. Notices are effective upon receipt.

13.6 Waiver: Failure to enforce any right does not constitute waiver of that right. Waiver must be in writing.

13.7 Severability: If any provision is held unenforceable, the remaining provisions remain in effect. The unenforceable provision shall be modified to the minimum extent necessary to make it enforceable.

13.8 Entire Agreement: This Agreement, including all Order Forms, SOWs, and attachments, constitutes the entire agreement and supersedes all prior negotiations and agreements relating to this subject matter.

13.9 Amendments: This Agreement may be modified only by written instrument signed by authorized representatives of both parties.

13.10 Counterparts: This Agreement may be executed in counterparts, each of which is an original and all of which constitute one instrument. Electronic signatures are valid.`,
    },
  ],
  signatures: [
    {
      id: "sig-provider",
      party: "provider",
      title: "HALOGATE",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
    {
      id: "sig-customer",
      party: "customer",
      title: "CUSTOMER",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
  ],
  notices: [
    {
      id: "notice-governing-law",
      type: "governing_law",
      title: "NOTICE OF GOVERNING LAW",
      content: `This Agreement is governed by the laws of the State of Texas. By entering into this Agreement, Customer consents to the exclusive jurisdiction of state and federal courts located in Dallas County, Texas for any disputes not subject to arbitration.`,
    },
  ],
};

// DPA Template - Data Protection Agreement
const dpaTemplate: LegalDocumentTemplate = {
  id: "dpa-gdpr-ccpa-v1",
  name: "Data Processing Agreement",
  shortName: "DPA",
  description:
    "Comprehensive data protection agreement compliant with GDPR, CCPA, and other global privacy regulations for multi-tenant SaaS processing.",
  version: "1.0.0",
  lastUpdated: currentDate,
  category: "compliance",
  status: "active",
  customizableFields: [
    {
      id: "customer_name",
      name: "Customer Legal Name",
      description: "Full legal name of the customer (Controller)",
      defaultValue: "",
      type: "text",
      required: true,
    },
    {
      id: "customer_address",
      name: "Customer Address",
      description: "Primary business address",
      defaultValue: "",
      type: "multiline",
      required: true,
    },
    {
      id: "effective_date",
      name: "Effective Date",
      description: "Date this agreement becomes effective",
      defaultValue: currentDate,
      type: "date",
      required: true,
    },
    {
      id: "data_residency",
      name: "Primary Data Residency",
      description: "Region for data storage",
      defaultValue: "United States",
      type: "select",
      options: ["United States", "European Union", "United Kingdom", "Canada", "Australia"],
      required: true,
    },
    {
      id: "retention_period",
      name: "Retention Period (days)",
      description: "Days to retain data post-termination",
      defaultValue: "30",
      type: "number",
      required: true,
    },
  ],
  sections: [
    {
      id: "dpa-1",
      number: "1",
      title: "DEFINITIONS AND INTERPRETATION",
      content: `1.1 "Controller" means the entity that determines the purposes and means of Processing Personal Data. For purposes of this DPA, Customer is the Controller.

1.2 "Processor" means the entity that Processes Personal Data on behalf of the Controller. For purposes of this DPA, Provider is the Processor.

1.3 "Data Subject" means an identified or identifiable natural person whose Personal Data is Processed.

1.4 "Personal Data" means any information relating to an identified or identifiable natural person, including but not limited to name, identification number, location data, online identifiers, and factors specific to physical, physiological, genetic, mental, economic, cultural, or social identity.

1.5 "Processing" means any operation performed on Personal Data, whether by automated means, including collection, recording, organization, structuring, storage, adaptation, retrieval, consultation, use, disclosure, dissemination, alignment, combination, restriction, erasure, or destruction.

1.6 "Data Protection Laws" means all applicable laws relating to data protection and privacy, including but not limited to: (a) European Union General Data Protection Regulation 2016/679 ("GDPR"); (b) UK Data Protection Act 2018 and UK GDPR; (c) California Consumer Privacy Act as amended by CPRA ("CCPA"); (d) other U.S. state privacy laws; (e) applicable sector-specific laws.

1.7 "Personal Data Breach" means a breach of security leading to accidental or unlawful destruction, loss, alteration, unauthorized disclosure of, or access to, Personal Data.

1.8 "Standard Contractual Clauses" or "SCCs" means the standard contractual clauses approved by the European Commission for international data transfers.

1.9 "Sub-processor" means any third party engaged by Processor to Process Personal Data on behalf of Controller.`,
    },
    {
      id: "dpa-2",
      number: "2",
      title: "SCOPE AND APPLICABILITY",
      content: `2.1 This Data Processing Agreement ("DPA") is incorporated into and forms part of the Master Services Agreement ("Agreement") between Halogate ("Provider" or "Processor") and {{customer_name}} ("Customer" or "Controller").

2.2 This DPA applies to the Processing of Personal Data by Provider in connection with the Services described in the Agreement.

2.3 In the event of conflict between this DPA and the Agreement regarding data protection matters, this DPA shall prevail.

2.4 This DPA does not apply to Personal Data for which Provider is a Controller, such as Provider's employee data or marketing contacts.`,
    },
    {
      id: "dpa-3",
      number: "3",
      title: "DETAILS OF DATA PROCESSING",
      content: `3.1 Subject Matter: Processing of Personal Data to provide privacy compliance management services.

3.2 Duration: Processing shall continue for the duration of the Agreement plus any legally required retention period.

3.3 Nature and Purpose: Provider Processes Personal Data to enable Customer to:
   (a) Manage data subject access requests (DSARs);
   (b) Maintain data inventory and processing records;
   (c) Conduct privacy impact assessments;
   (d) Generate compliance reports and audit trails;
   (e) Administer consent and preference management.

3.4 Categories of Data Subjects:
   (a) Customer's employees and contractors;
   (b) Customer's customers and end users;
   (c) Customer's vendors and business partners;
   (d) Other individuals about whom Customer maintains compliance records.

3.5 Categories of Personal Data:
   (a) Contact information (name, email, phone, address);
   (b) Employment information (title, department, employer);
   (c) Technical identifiers (IP address, device ID, cookies);
   (d) Consent and preference records;
   (e) DSAR correspondence and supporting documentation.

3.6 Sensitive Personal Data: Customer shall not submit Sensitive Personal Data (special categories under GDPR Article 9) without prior written agreement and appropriate supplementary measures.`,
      addendums: [
        {
          id: "dpa-3-add",
          title: "Annex I: Processing Details",
          content: `This Annex describes the specific processing operations performed by Provider:

A. Operational Processing (required for service delivery):
   - System logging and performance monitoring
   - Error tracking and debugging
   - Security event monitoring
   - Backup and disaster recovery

B. Optional Processing (requires separate consent):
   - Product usage analytics
   - Feature adoption metrics
   - Benchmark data aggregation`,
        },
      ],
    },
    {
      id: "dpa-4",
      number: "4",
      title: "PROCESSOR OBLIGATIONS",
      content: `4.1 Instructions: Provider shall Process Personal Data only on documented instructions from Customer, unless required by law. If Provider believes an instruction infringes Data Protection Laws, it shall promptly notify Customer.

4.2 Confidentiality: Provider shall ensure that personnel authorized to Process Personal Data are bound by appropriate confidentiality obligations.

4.3 Security Measures: Provider shall implement and maintain appropriate technical and organizational security measures as described in Annex II, including:
   (a) Encryption of Personal Data at rest and in transit;
   (b) Access controls and authentication mechanisms;
   (c) Regular security testing and vulnerability assessments;
   (d) Incident detection and response capabilities;
   (e) Business continuity and disaster recovery procedures.

4.4 Sub-processing: Provider shall:
   (a) Maintain a list of Sub-processors at halogate.io/legal/subprocessors;
   (b) Notify Customer at least thirty (30) days before engaging new Sub-processors;
   (c) Ensure Sub-processors are bound by data protection obligations no less protective than this DPA;
   (d) Remain liable for Sub-processor compliance.

4.5 Data Subject Rights: Provider shall assist Customer in responding to Data Subject requests to exercise their rights under applicable Data Protection Laws, including access, rectification, erasure, portability, and objection.

4.6 Breach Notification: Provider shall notify Customer of any Personal Data Breach without undue delay, and in any event within forty-eight (48) hours of becoming aware, including:
   (a) Nature of the breach and categories of affected data;
   (b) Approximate number of affected records;
   (c) Contact point for further information;
   (d) Likely consequences and mitigation measures.

4.7 Data Protection Impact Assessments: Provider shall assist Customer in conducting DPIAs and prior consultations with supervisory authorities as required.

4.8 Audit Rights: Provider shall make available information necessary to demonstrate compliance and allow audits by Customer or Customer's designated auditor, subject to:
   (a) Thirty (30) days' advance written notice;
   (b) Reasonable scheduling to minimize disruption;
   (c) Annual frequency limitation (except for cause);
   (d) Customer bearing audit costs.`,
      addendums: [
        {
          id: "dpa-4-add",
          title: "Annex II: Technical and Organizational Measures",
          content: `Provider implements the following security measures:

1. Encryption: AES-256 encryption at rest; TLS 1.3 in transit
2. Access Control: Role-based access; multi-factor authentication; principle of least privilege
3. Network Security: Web application firewall; DDoS protection; network segmentation
4. Monitoring: 24/7 security monitoring; intrusion detection; log aggregation
5. Physical Security: SOC 2 Type II certified data centers
6. Personnel: Background checks; security training; NDAs
7. Incident Response: Documented procedures; regular testing; post-incident review
8. Business Continuity: Geographic redundancy; regular backups; tested recovery procedures`,
        },
      ],
    },
    {
      id: "dpa-5",
      number: "5",
      title: "TENANT ISOLATION AND MULTI-TENANCY",
      content: `5.1 Provider operates a multi-tenant SaaS architecture in which Customer Data is logically separated from other customers' data.

5.2 Isolation Mechanisms:
   (a) Tenant identification enforced at application and database layers;
   (b) Row-level security policies preventing cross-tenant data access;
   (c) Separate encryption keys per tenant where technically feasible;
   (d) Tenant-specific API authentication and authorization.

5.3 Cross-Contamination Prevention:
   (a) Automated testing validates tenant isolation;
   (b) Code reviews include security checks for tenant boundary enforcement;
   (c) Production access requires break-glass procedures with full audit logging.

5.4 Customer acknowledges the multi-tenant architecture and agrees that logical separation with documented security controls satisfies Customer's data isolation requirements.`,
    },
    {
      id: "dpa-6",
      number: "6",
      title: "INTERNATIONAL DATA TRANSFERS",
      content: `6.1 Primary Data Residency: Customer Data shall be stored in {{data_residency}} region.

6.2 Transfer Mechanisms: For transfers of Personal Data outside the European Economic Area, Provider relies on:
   (a) Standard Contractual Clauses (Module 2: Controller-to-Processor) incorporated by reference and available at halogate.io/legal/sccs;
   (b) UK International Data Transfer Addendum for UK transfers;
   (c) Adequacy decisions where applicable.

6.3 Transfer Impact Assessment: Provider has conducted transfer impact assessments and implemented supplementary measures where necessary, including:
   (a) Encryption in transit and at rest;
   (b) Access controls limiting personnel access;
   (c) Transparency reporting.

6.4 DISASTER RECOVERY AND TEMPORARY TRANSFERS: In the event of catastrophic failure of the designated data residency region (including but not limited to natural disasters, sustained infrastructure outages, or regional internet failures), Provider may temporarily transfer Customer Data to an alternate region with substantially equivalent or superior data protection standards under the following conditions:
   (a) The temporary transfer is necessary to maintain Service availability and data integrity;
   (b) The alternate region has adequate data protection under GDPR Article 45 or equivalent framework, OR is covered by Standard Contractual Clauses;
   (c) The temporary transfer shall not exceed seventy-two (72) hours for emergency failover, extendable to thirty (30) days for sustained regional outages;
   (d) Customer shall be notified within twenty-four (24) hours of any such transfer via email to the designated data protection contact and dashboard notification;
   (e) Provider shall document the transfer, including justification, duration, security measures, and return procedures;
   (f) Permanent relocation of the primary data residency region requires thirty (30) days' advance written notice and Customer consent.

6.5 CDN AND EDGE CACHING: Customer acknowledges that Content Delivery Network (CDN) services may cache non-personal data (such as static assets, anonymized analytics, and public content) across multiple geographic regions to improve performance. Personal Data subject to GDPR shall not be cached outside the designated data residency region without appropriate safeguards.

6.6 Customer may request Provider's current Transfer Impact Assessment documentation upon written request. Provider shall provide a summary of data residency practices, transfer mechanisms, and disaster recovery procedures within ten (10) business days of request.`,
    },
    {
      id: "dpa-7",
      number: "7",
      title: "DATA RETENTION AND DELETION",
      content: `7.1 Active Retention: Provider shall retain Personal Data for the duration of the Agreement.

7.2 Post-Termination:
   (a) Customer may request data export within thirty (30) days of termination in machine-readable format;
   (b) Provider shall delete Personal Data within {{retention_period}} days of termination unless legally required to retain;
   (c) Backup copies shall be deleted in accordance with regular backup rotation (not to exceed ninety (90) days).

7.3 Legal Holds: If Provider is required by law to retain Personal Data, Provider shall notify Customer (unless prohibited) and retain only the minimum required data.

7.4 Certification: Upon written request, Provider shall certify in writing that Personal Data has been deleted in accordance with this Section.`,
    },
    {
      id: "dpa-8",
      number: "8",
      title: "CCPA/CPRA PROVISIONS",
      content: `8.1 For purposes of the California Consumer Privacy Act as amended by the California Privacy Rights Act ("CCPA/CPRA"), Provider is a "Service Provider."

8.2 Provider certifies that it:
   (a) Shall not sell or share Personal Information as defined under CCPA/CPRA;
   (b) Shall not retain, use, or disclose Personal Information outside the direct business relationship;
   (c) Shall not combine Personal Information received from Customer with information from other sources except as permitted;
   (d) Understands the restrictions on its use of Personal Information under CCPA/CPRA and agrees to comply.

8.3 Provider shall notify Customer if it determines it can no longer meet CCPA/CPRA obligations.

8.4 Provider shall cooperate with Customer to respond to verifiable consumer requests within applicable timeframes.`,
    },
    {
      id: "dpa-9",
      number: "9",
      title: "SUB-PROCESSORS",
      content: `9.1 Customer provides general authorization for Provider to engage Sub-processors subject to the notification and objection procedures in this Section.

9.2 Current Sub-processors: Provider's current Sub-processor list is available at halogate.io/legal/subprocessors and includes:
   (a) Amazon Web Services (infrastructure)
   (b) Datadog (monitoring)
   (c) Slack (notifications, where enabled)
   (d) OpenAI (AI features, where enabled)
   (e) Stripe (payment processing)

9.3 Notification: Provider shall notify Customer at least thirty (30) days before engaging any new Sub-processor via email to the designated data protection contact.

9.4 Objection: Customer may object to a new Sub-processor by providing written notice within fourteen (14) days of notification, including specific data protection concerns. Provider shall not engage the Sub-processor until the parties resolve the objection in good faith.

9.5 If the parties cannot resolve an objection, Customer may terminate affected Services without penalty.

9.6 Provider shall ensure Sub-processors are bound by written data protection obligations no less protective than this DPA.`,
    },
    {
      id: "dpa-10",
      number: "10",
      title: "LIABILITY AND INDEMNIFICATION",
      content: `10.1 The liability limitations in the Agreement apply to this DPA.

10.2 Provider shall indemnify Customer for any fines, penalties, or damages arising from Provider's breach of this DPA or applicable Data Protection Laws, except to the extent caused by Customer's instructions, data, or breach.

10.3 Customer shall indemnify Provider for claims arising from Customer's breach of its Controller obligations or unlawful processing instructions.`,
    },
    {
      id: "dpa-11",
      number: "11",
      title: "GENERAL PROVISIONS",
      content: `11.1 Term: This DPA shall remain in effect for the duration of the Agreement plus any legally required retention period.

11.2 Amendments: Provider may update this DPA to reflect changes in Data Protection Laws upon thirty (30) days' notice. Material changes that reduce protections require Customer consent.

11.3 Conflicts: In the event of conflict between this DPA and Standard Contractual Clauses, the SCCs shall prevail.

11.4 Governing Law: This DPA is governed by the laws of the State of Texas, except that EU Data Protection Laws govern the interpretation of GDPR-related provisions.

11.5 Contact: Data protection inquiries should be directed to: privacy@halogate.io or the address in the Agreement.`,
    },
  ],
  signatures: [
    {
      id: "sig-provider",
      party: "provider",
      title: "HALOGATE (Processor)",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
    {
      id: "sig-customer",
      party: "customer",
      title: "CUSTOMER (Controller)",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
  ],
  notices: [
    {
      id: "notice-dpa-governing",
      type: "governing_law",
      title: "GOVERNING LAW NOTICE",
      content: `This DPA is governed by the laws of the State of Texas for general contractual matters. The interpretation of GDPR-specific provisions shall be governed by EU law. The Standard Contractual Clauses are governed as specified therein.`,
    },
  ],
};

// NDA Template - Non-Disclosure Agreement
const ndaTemplate: LegalDocumentTemplate = {
  id: "nda-mutual-v1",
  name: "Mutual Non-Disclosure Agreement",
  shortName: "NDA",
  description:
    "Protects confidential information exchanged between parties, including proprietary operational methodologies and automation logic.",
  version: "1.0.0",
  lastUpdated: currentDate,
  category: "confidential",
  status: "active",
  customizableFields: [
    {
      id: "customer_name",
      name: "Receiving Party Legal Name",
      description: "Full legal name of the receiving party",
      defaultValue: "",
      type: "text",
      required: true,
    },
    {
      id: "customer_address",
      name: "Receiving Party Address",
      description: "Primary business address",
      defaultValue: "",
      type: "multiline",
      required: true,
    },
    {
      id: "effective_date",
      name: "Effective Date",
      description: "Date this agreement becomes effective",
      defaultValue: currentDate,
      type: "date",
      required: true,
    },
    {
      id: "purpose",
      name: "Purpose",
      description: "Purpose for which confidential information is disclosed",
      defaultValue:
        "Evaluation of Halogate Privacy Compliance Platform for potential commercial engagement",
      type: "multiline",
      required: true,
    },
    {
      id: "term_years",
      name: "Confidentiality Term (years)",
      description: "Duration of confidentiality obligations",
      defaultValue: "5",
      type: "select",
      options: ["2", "3", "5", "7"],
      required: true,
    },
  ],
  sections: [
    {
      id: "nda-1",
      number: "1",
      title: "PARTIES AND RECITALS",
      content: `This Mutual Non-Disclosure Agreement ("Agreement") is entered into as of {{effective_date}} ("Effective Date") by and between:

Halogate, a sole proprietorship based in Dallas, Texas ("Halogate")

and

{{customer_name}}, with principal offices at:
{{customer_address}}
("Counterparty")

(each a "Party" and collectively the "Parties")

RECITALS:

WHEREAS, the Parties wish to explore a potential business relationship regarding {{purpose}} (the "Purpose");

WHEREAS, in connection with the Purpose, each Party may disclose certain confidential and proprietary information to the other Party;

WHEREAS, the Parties desire to protect such confidential information from unauthorized disclosure and use;

NOW, THEREFORE, in consideration of the mutual covenants and agreements contained herein and other good and valuable consideration, the receipt and sufficiency of which are hereby acknowledged, the Parties agree as follows:`,
    },
    {
      id: "nda-2",
      number: "2",
      title: "DEFINITION OF CONFIDENTIAL INFORMATION",
      content: `2.1 "Confidential Information" means any and all non-public information disclosed by either Party (the "Disclosing Party") to the other Party (the "Receiving Party"), whether disclosed orally, in writing, electronically, or by any other means, including but not limited to:

   (a) Technical Information: Software source code, algorithms, system architectures, API specifications, database schemas, security configurations, automation scripts, operational runbooks, infrastructure designs, and technical documentation;

   (b) Business Information: Business plans, strategies, customer lists, pricing information, financial data, marketing plans, product roadmaps, and partnership arrangements;

   (c) Operational Information: Operational methodologies, workflow automation logic, incident response procedures, scaling strategies, and efficiency techniques that enable small team operations;

   (d) Customer Data: Any data relating to either Party's customers, including Personal Data as defined under applicable privacy laws.

2.2 Confidential Information includes information disclosed prior to the Effective Date in connection with the Purpose.

2.3 Confidential Information that is disclosed orally or visually shall be identified as confidential at the time of disclosure and summarized in writing within thirty (30) days.`,
    },
    {
      id: "nda-3",
      number: "3",
      title: "EXCLUSIONS FROM CONFIDENTIAL INFORMATION",
      content: `3.1 Confidential Information shall not include information that:

   (a) Was publicly available at the time of disclosure or subsequently becomes publicly available through no fault of the Receiving Party;

   (b) Was rightfully known to the Receiving Party without restriction prior to disclosure, as demonstrated by written records;

   (c) Is rightfully obtained by the Receiving Party from a third party without restriction and without breach of any obligation of confidentiality;

   (d) Is independently developed by the Receiving Party without use of or reference to the Disclosing Party's Confidential Information, as demonstrated by documented evidence;

   (e) Is approved for release by prior written authorization of the Disclosing Party.

3.2 The following shall not be considered Confidential Information:

   (a) Generalized industry best practices and methodologies that are publicly known;

   (b) Open-source software and publicly available tools, even if used by the Disclosing Party;

   (c) Skills, knowledge, and general expertise developed by personnel during the course of work, provided such does not include specific Confidential Information.`,
    },
    {
      id: "nda-4",
      number: "4",
      title: "OBLIGATIONS OF RECEIVING PARTY",
      content: `4.1 Protection: The Receiving Party shall:

   (a) Hold Confidential Information in strict confidence using at least the same degree of care used to protect its own confidential information, but in no event less than reasonable care;

   (b) Use Confidential Information solely for the Purpose and not for any other purpose;

   (c) Limit disclosure of Confidential Information to its employees, contractors, and advisors ("Representatives") who have a need to know for the Purpose and who are bound by confidentiality obligations at least as protective as this Agreement;

   (d) Not disclose Confidential Information to any third party without prior written consent of the Disclosing Party;

   (e) Not copy or reproduce Confidential Information except as reasonably necessary for the Purpose;

   (f) Promptly notify the Disclosing Party of any unauthorized use or disclosure of Confidential Information.

4.2 The Receiving Party shall be responsible for any breach of this Agreement by its Representatives.

4.3 The Receiving Party shall not remove, obscure, or alter any proprietary notices on Confidential Information.`,
    },
    {
      id: "nda-5",
      number: "5",
      title: "COMPELLED DISCLOSURE",
      content: `5.1 If the Receiving Party is compelled by law, regulation, court order, or governmental authority to disclose Confidential Information, the Receiving Party shall:

   (a) Provide prompt written notice to the Disclosing Party (unless legally prohibited) to enable the Disclosing Party to seek protective treatment;

   (b) Cooperate with the Disclosing Party's efforts to obtain protective order or other remedy;

   (c) Disclose only the minimum Confidential Information legally required;

   (d) Use reasonable efforts to obtain assurances that disclosed information will be treated confidentially.

5.2 Disclosure pursuant to this Section shall not constitute a breach of this Agreement.`,
    },
    {
      id: "nda-6",
      number: "6",
      title: "RETURN AND DESTRUCTION",
      content: `6.1 Upon written request of the Disclosing Party or termination of discussions regarding the Purpose, the Receiving Party shall, at the Disclosing Party's option:

   (a) Promptly return all tangible materials containing Confidential Information; or

   (b) Destroy all tangible and electronic materials containing Confidential Information and certify such destruction in writing within thirty (30) days.

6.2 Notwithstanding the foregoing, the Receiving Party may retain:

   (a) Copies required by law, regulation, or bona fide document retention policies, subject to continued confidentiality obligations;

   (b) Archived electronic copies created automatically through standard backup procedures, provided such are not accessed except for disaster recovery;

   (c) Notes and analyses prepared by the Receiving Party that contain or reference Confidential Information, provided such remain subject to the confidentiality obligations herein.`,
    },
    {
      id: "nda-7",
      number: "7",
      title: "NO LICENSE OR RIGHTS GRANTED",
      content: `7.1 No License: Nothing in this Agreement grants the Receiving Party any license, right, title, or interest in or to any Confidential Information, intellectual property, patent, trademark, copyright, trade secret, or other proprietary right of the Disclosing Party.

7.2 Reservation of Rights: All Confidential Information and intellectual property rights therein remain the exclusive property of the Disclosing Party.

7.3 No Obligation: This Agreement does not obligate either Party to enter into any further agreement, transaction, or business relationship.

7.4 No Warranty: Confidential Information is provided "AS IS" without warranty of any kind. The Disclosing Party makes no representation regarding accuracy, completeness, or fitness for purpose.`,
    },
    {
      id: "nda-8",
      number: "8",
      title: "TERM AND SURVIVAL",
      content: `8.1 Term: This Agreement commences on the Effective Date and continues for a period of two (2) years unless earlier terminated by either Party upon thirty (30) days' written notice.

8.2 Survival: Notwithstanding termination of this Agreement, the confidentiality obligations herein shall survive for {{term_years}} years following disclosure of each item of Confidential Information.

8.3 Trade Secrets: With respect to Confidential Information that constitutes a trade secret under applicable law, confidentiality obligations shall continue for as long as such information remains a trade secret.`,
    },
    {
      id: "nda-9",
      number: "9",
      title: "REMEDIES",
      content: `9.1 Irreparable Harm: The Parties acknowledge that unauthorized disclosure or use of Confidential Information may cause irreparable harm for which monetary damages would be an inadequate remedy.

9.2 Injunctive Relief: In the event of actual or threatened breach, the Disclosing Party shall be entitled to seek injunctive or other equitable relief without the necessity of proving actual damages or posting bond, in addition to any other remedies available at law or in equity.

9.3 No Limitation: The remedies in this Section are in addition to, and not in lieu of, any other remedies available to the Parties under applicable law.`,
    },
    {
      id: "nda-10",
      number: "10",
      title: "GENERAL PROVISIONS",
      content: `10.1 Governing Law: This Agreement shall be governed by and construed in accordance with the laws of the State of Texas, without regard to its conflict of laws principles.

10.2 Dispute Resolution: Any dispute arising under this Agreement shall be resolved through binding arbitration administered by the American Arbitration Association under its Commercial Arbitration Rules, conducted in Dallas, Texas. Notwithstanding the foregoing, either Party may seek injunctive relief in state or federal courts located in Dallas County, Texas.

10.3 Assignment: Neither Party may assign this Agreement without prior written consent of the other Party, except in connection with a merger, acquisition, or sale of substantially all assets. Any prohibited assignment shall be void.

10.4 Severability: If any provision is held unenforceable, the remaining provisions shall continue in effect, and the unenforceable provision shall be modified to the minimum extent necessary to make it enforceable.

10.5 Waiver: No failure or delay in exercising any right shall constitute waiver thereof. Waiver must be in writing signed by the waiving Party.

10.6 Entire Agreement: This Agreement constitutes the entire agreement between the Parties regarding its subject matter and supersedes all prior negotiations and agreements, oral or written.

10.7 Amendments: This Agreement may be modified only by written instrument signed by authorized representatives of both Parties.

10.8 Counterparts: This Agreement may be executed in counterparts, including electronic signatures, each of which shall constitute an original.

10.9 Notices: Notices shall be in writing and delivered by certified mail, overnight courier, or email with confirmation to the addresses set forth herein or as updated in writing.`,
    },
  ],
  signatures: [
    {
      id: "sig-halogate",
      party: "provider",
      title: "HALOGATE",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
    {
      id: "sig-counterparty",
      party: "customer",
      title: "COUNTERPARTY",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
  ],
  notices: [
    {
      id: "notice-acknowledgment",
      type: "entire_agreement",
      title: "ACKNOWLEDGMENT",
      content: `By signing below, each Party acknowledges that: (a) it has read and understands this Agreement; (b) it has had the opportunity to consult with legal counsel; (c) it enters into this Agreement voluntarily; and (d) the individual signing has authority to bind the Party.`,
    },
  ],
};

// Encryption Key Management Policy Template
const ekmPolicyTemplate: LegalDocumentTemplate = {
  id: "ekm-policy-v1",
  name: "Encryption Key Management Policy",
  shortName: "EKM Policy",
  description:
    "Enterprise encryption key management policy covering AWS KMS integration, multi-tenant CMK hierarchy, key rotation, crypto-shredding, and emergency procedures.",
  version: "1.0.0",
  lastUpdated: currentDate,
  category: "compliance",
  status: "active",
  customizableFields: [
    {
      id: "customer_name",
      name: "Organization Legal Name",
      description: "Full legal name of the organization",
      defaultValue: "",
      type: "text",
      required: true,
    },
    {
      id: "effective_date",
      name: "Effective Date",
      description: "Date this policy becomes effective",
      defaultValue: currentDate,
      type: "date",
      required: true,
    },
    {
      id: "kms_provider",
      name: "KMS Provider",
      description: "Cloud KMS provider",
      defaultValue: "AWS KMS",
      type: "select",
      options: ["AWS KMS", "Azure Key Vault", "Google Cloud KMS", "HashiCorp Vault"],
      required: true,
    },
    {
      id: "rotation_period",
      name: "Key Rotation Period",
      description: "Annual rotation requirement",
      defaultValue: "365 days",
      type: "select",
      options: ["90 days", "180 days", "365 days"],
      required: true,
    },
    {
      id: "deletion_grace_period",
      name: "Deletion Grace Period",
      description: "Grace period before permanent key deletion",
      defaultValue: "30 days",
      type: "select",
      options: ["7 days", "14 days", "30 days", "60 days"],
      required: true,
    },
  ],
  sections: [
    {
      id: "ekm-1",
      number: "1",
      title: "PURPOSE AND SCOPE",
      content: `1.1 Purpose: This Encryption Key Management Policy ("Policy") establishes the requirements, procedures, and responsibilities for managing cryptographic keys used to protect {{customer_name}}'s data within the Halogate Enterprise Privacy Compliance Platform.

1.2 Scope: This Policy applies to all encryption keys used within the Halogate platform, including but not limited to:
   (a) System Master Keys (SMKs) used for platform-wide encryption
   (b) Customer Master Keys (CMKs) provisioned for tenant-specific data protection
   (c) Data Encryption Keys (DEKs) derived from CMKs for granular data encryption
   (d) Backup encryption keys and key recovery materials

1.3 Applicability: This Policy applies to all personnel, systems, and processes involved in the creation, distribution, storage, rotation, retirement, and destruction of cryptographic keys.

1.4 Regulatory Alignment: This Policy is designed to comply with GDPR Article 32, CCPA/CPRA security requirements, HIPAA Security Rule, SOC 2 Type II criteria, and industry best practices including NIST SP 800-57.`,
    },
    {
      id: "ekm-2",
      number: "2",
      title: "KEY MANAGEMENT ARCHITECTURE",
      content: `2.1 Multi-Tenant Key Hierarchy: Halogate implements a three-tier key hierarchy:
   (a) Tier 1 - System Master Key (SMK): Platform-wide key managed exclusively by Halogate, stored in FIPS 140-2 Level 3 validated Hardware Security Modules (HSMs)
   (b) Tier 2 - Customer Master Keys (CMKs): Tenant-specific keys that encrypt DEKs, with one CMK per tenant for cryptographic isolation
   (c) Tier 3 - Data Encryption Keys (DEKs): Ephemeral keys for individual data objects, encrypted under tenant CMKs

2.2 Cloud KMS Integration: All keys are managed through {{kms_provider}}, providing:
   (a) Hardware Security Module (HSM) protection meeting FIPS 140-2 Level 3 standards
   (b) Automatic key material protection and secure key storage
   (c) Comprehensive audit logging of all key operations
   (d) Geographic redundancy and disaster recovery capabilities

2.3 Key Specification:
   (a) Algorithm: AES-256-GCM for symmetric encryption
   (b) Key Length: 256 bits minimum for all master keys
   (c) Key Origin: Generated within {{kms_provider}} HSM, never exported in plaintext
   (d) Key Usage: Encrypt/Decrypt operations only, no external export capability`,
    },
    {
      id: "ekm-3",
      number: "3",
      title: "KEY LIFECYCLE MANAGEMENT",
      content: `3.1 Key Generation:
   (a) All CMKs are generated within {{kms_provider}} HSMs using cryptographically secure random number generators
   (b) Key generation is automatically triggered upon tenant provisioning
   (c) Each key is assigned a unique Key ID (KID) for tracking and audit purposes
   (d) Key metadata includes creation timestamp, tenant association, region, and SLA tier

3.2 Key Activation:
   (a) Keys are enabled immediately upon creation for operational use
   (b) Initial key rotation date is set to {{rotation_period}} from creation
   (c) Key status is tracked in real-time with automated monitoring

3.3 Key Rotation:
   (a) Automatic rotation occurs every {{rotation_period}} to limit cryptoperiod exposure
   (b) Rotation creates new key material while preserving ability to decrypt data encrypted with previous versions
   (c) Emergency rotation available within 4 hours for suspected key compromise
   (d) All rotation events are logged with reason, timestamp, and operator identification

3.4 Key Deactivation:
   (a) Keys may be disabled for investigation or tenant suspension without permanent data loss
   (b) Disabled keys prevent new encrypt operations but allow decrypt of existing data
   (c) Re-enablement requires platform administrator approval with documented justification`,
    },
    {
      id: "ekm-4",
      number: "4",
      title: "KEY DELETION AND CRYPTO-SHREDDING",
      content: `4.1 Scheduled Deletion:
   (a) Key deletion requests initiate a {{deletion_grace_period}} grace period
   (b) During the grace period, deletion may be cancelled if initiated in error
   (c) Scheduled deletion date and countdown are visible in the KMS Management console
   (d) Automated notifications are sent to tenant administrators at 7 days, 3 days, and 1 day before deletion

4.2 Permanent Deletion:
   (a) After the grace period expires, key material is permanently destroyed
   (b) Deletion is irreversible - all data encrypted under the key becomes permanently inaccessible
   (c) This constitutes "crypto-shredding" for GDPR erasure compliance

4.3 Crypto-Shredding for Data Subject Requests:
   (a) Crypto-shredding may be used to fulfill GDPR Article 17 erasure requests
   (b) When a CMK is destroyed, all tenant data encrypted under that key is rendered permanently inaccessible
   (c) Crypto-shredding provides verifiable data destruction for audit purposes
   (d) Certificate of destruction is generated upon successful key deletion

4.4 MANDATORY PRE-DELETION AUTHORIZATION CHECKLIST:
   Before any crypto-shredding operation may proceed, Customer must complete and submit the following authorization checklist, attesting under penalty of perjury:

   ☐ No pending or threatened litigation involving affected data
   ☐ No regulatory investigations or document preservation orders
   ☐ No active legal holds or preservation obligations
   ☐ Legal counsel has reviewed and approved deletion
   ☐ All applicable data retention obligations have been satisfied
   ☐ Customer has obtained any required consents from downstream processors
   ☐ Customer accepts sole responsibility for legal consequences
   ☐ Customer has verified that no financial, tax, or contractual records subject to retention are included
   ☐ Customer understands deletion is irreversible and waives all future data recovery claims

   Provider will NOT proceed with crypto-shredding without a completed, digitally signed checklist. Customer acknowledges that proceeding with crypto-shredding during litigation, regulatory investigation, or active preservation order may result in spoliation sanctions, obstruction charges, or professional malpractice liability for which Provider bears no responsibility.

4.5 Emergency Deletion:
   (a) In cases of confirmed data breach or legal requirement, keys may be destroyed without grace period
   (b) Emergency deletion requires dual authorization from Platform Administrator and Security Officer
   (c) Emergency deletion requires accelerated checklist completion within 4 hours with legal counsel attestation
   (d) Emergency deletion events trigger immediate incident documentation`,
    },
    {
      id: "ekm-5",
      number: "5",
      title: "ACCESS CONTROL AND AUTHORIZATION",
      content: `5.1 Role-Based Access Control:
   (a) Platform Administrator (halogate_admin): Full key lifecycle management, emergency procedures
   (b) Platform Support (halogate_support): Read-only access to key status and audit logs
   (c) Tenant Administrator: View tenant-specific key metadata, no direct key operations
   (d) Service Accounts: Encrypt/decrypt operations only, no key management capabilities

5.2 Principle of Least Privilege:
   (a) Key access is granted on a need-to-know basis
   (b) Service accounts have minimal permissions required for data operations
   (c) Administrative access requires multi-factor authentication (MFA)
   (d) Elevated privileges are time-limited and logged

5.3 Segregation of Duties:
   (a) Key creation and key deletion cannot be performed by the same individual
   (b) Emergency procedures require dual authorization
   (c) Audit log access is segregated from key operations

5.4 Access Review:
   (a) Key access permissions are reviewed quarterly
   (b) Unused or orphaned key grants are revoked within 30 days of identification
   (c) Access reviews are documented and retained for audit purposes`,
    },
    {
      id: "ekm-6",
      number: "6",
      title: "EMERGENCY PROCEDURES",
      content: `6.1 Emergency Types:
   (a) Suspected Key Compromise (P1): Potential unauthorized access to key material
   (b) Accidental Deletion (P2): Unintended key deletion request requiring cancellation
   (c) Tenant Escalation (P3): Tenant-reported encryption issues requiring investigation

6.2 Suspected Compromise Response:
   (a) Immediate key rotation triggered within 4 hours of confirmed suspicion
   (b) Affected key is rotated, not deleted, to preserve data accessibility
   (c) Forensic investigation initiated to determine scope of potential exposure
   (d) Customer notification within 72 hours per GDPR breach notification requirements

6.3 Accidental Deletion Recovery:
   (a) Within grace period: Cancel deletion request via KMS Management console
   (b) After grace period: Key material is unrecoverable; restore from backup if available

6.4 Incident Documentation:
   (a) All emergency events are logged with timestamp, type, severity, and resolution
   (b) Post-incident review conducted within 5 business days
   (c) Corrective actions documented and tracked to completion`,
    },
    {
      id: "ekm-7",
      number: "7",
      title: "AUDIT AND COMPLIANCE",
      content: `7.1 Comprehensive Audit Logging:
   (a) All key operations are logged with immutable timestamps
   (b) Log entries include: operation type, key ID, tenant ID, operator, IP address, result
   (c) Logs are retained for minimum 7 years for regulatory compliance
   (d) Log integrity is protected through cryptographic chaining

7.2 Audit Event Categories:
   (a) Key Lifecycle: create, rotate, enable, disable, delete, cancel_delete
   (b) Access Events: encrypt, decrypt, access_granted, access_denied
   (c) Administrative: policy_change, config_update, emergency_declared

7.3 Compliance Reporting:
   (a) Monthly KMS health reports generated automatically
   (b) Quarterly access reviews documented and archived
   (c) Annual policy review and update as required by regulatory changes

7.4 QUARTERLY BACKUP RECOVERY TESTING:
   (a) Backup key recovery procedures shall be tested quarterly on a documented schedule
   (b) Tests shall include full end-to-end recovery simulation from cold storage or backup HSMs
   (c) Recovery test results shall be documented including: test date, participants, recovery time actual vs. target, success/failure status, and any issues identified
   (d) Failed recovery tests trigger immediate remediation with re-test within 10 business days
   (e) Recovery test documentation shall be reviewed by the Security Officer and retained for audit purposes
   (f) Recovery procedures shall be updated based on test findings to ensure currency and effectiveness

7.5 Regulatory Compliance:
   (a) GDPR Article 32: Encryption as technical measure for data security
   (b) CCPA/CPRA: Reasonable security procedures for personal information
   (c) HIPAA: Encryption implementation specification for ePHI
   (d) SOC 2: Logical access controls and encryption criteria
   (e) PCI DSS: Key management requirements for cardholder data`,
    },
    {
      id: "ekm-7a",
      number: "7A",
      title: "POST-QUANTUM CRYPTOGRAPHY READINESS",
      content: `7A.1 QUANTUM THREAT MONITORING: Provider shall actively monitor developments in quantum computing and post-quantum cryptography standardization efforts, including:
   (a) NIST Post-Quantum Cryptography Standardization Project milestones and final standards;
   (b) Academic and industry research on quantum computing capabilities and timelines;
   (c) Cryptographic agility best practices from NIST, IETF, and industry consortia;
   (d) Vendor roadmaps for post-quantum algorithm support in cloud KMS platforms.

7A.2 MIGRATION ROADMAP: Provider commits to implementing NIST-approved post-quantum cryptographic algorithms within twenty-four (24) months of NIST final standard publication, subject to:
   (a) Availability of quantum-resistant algorithms in {{kms_provider}} with FIPS validation;
   (b) Backward compatibility considerations for existing encrypted data;
   (c) Performance impact assessment and capacity planning;
   (d) Customer notification and migration planning coordination.

7A.3 HYBRID CRYPTOGRAPHY APPROACH: During the migration period, Provider shall implement hybrid cryptographic schemes combining:
   (a) Current AES-256-GCM encryption (resistant to classical attacks);
   (b) Post-quantum algorithms (resistant to quantum attacks);
   (c) Ensuring protection against both classical and quantum threats during transition.

7A.4 CRYPTOGRAPHIC AGILITY: Provider's key management architecture is designed for cryptographic agility, enabling algorithm replacement without requiring customer data re-encryption through:
   (a) Key encapsulation mechanisms supporting multiple algorithms;
   (b) Versioned key metadata tracking algorithm identifiers;
   (c) Gradual key rotation to post-quantum algorithms as they become available.

7A.5 CUSTOMER COMMUNICATION: Provider shall communicate post-quantum migration plans at least twelve (12) months in advance, including:
   (a) Proposed migration timeline and approach;
   (b) Customer responsibilities and action items;
   (c) Testing and validation procedures;
   (d) Rollback procedures in case of issues.

7A.6 BLOCKCHAIN CONSIDERATIONS: Given the Platform's focus on blockchain compliance, Provider acknowledges that quantum threats to blockchain signature schemes (ECDSA, EdDSA) require industry-wide solutions beyond Provider's direct control. Provider shall advocate for and support adoption of quantum-resistant signature schemes in blockchain ecosystems.`,
    },
    {
      id: "ekm-8",
      number: "8",
      title: "POLICY GOVERNANCE",
      content: `8.1 Policy Ownership:
   (a) This Policy is owned by the Halogate Security Team
   (b) Day-to-day administration is delegated to Platform Administrators
   (c) Policy exceptions require written approval from the Chief Security Officer

8.2 Policy Review:
   (a) This Policy shall be reviewed annually or upon significant regulatory changes
   (b) Material changes require stakeholder notification 30 days in advance
   (c) Version history and change log are maintained in the policy repository

8.3 Training and Awareness:
   (a) All personnel with key management access receive annual training
   (b) Training covers key lifecycle, emergency procedures, and compliance requirements
   (c) Training completion is tracked and documented

8.4 Enforcement:
   (a) Violations of this Policy may result in disciplinary action
   (b) Security incidents resulting from policy violations are reported to management
   (c) Repeated violations may result in access revocation`,
    },
  ],
  signatures: [
    {
      id: "sig-cso",
      party: "provider",
      title: "HALOGATE CHIEF SECURITY OFFICER",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
    {
      id: "sig-customer-security",
      party: "customer",
      title: "CUSTOMER SECURITY OFFICER",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
  ],
  notices: [
    {
      id: "notice-ekm-compliance",
      type: "governing_law",
      title: "COMPLIANCE NOTICE",
      content: `This Encryption Key Management Policy is designed to meet the requirements of GDPR, CCPA/CPRA, HIPAA, SOC 2, PCI DSS, and other applicable data protection regulations. Organizations should consult with legal counsel to ensure this policy meets their specific regulatory obligations.`,
    },
    {
      id: "notice-ekm-crypto-shred",
      type: "warranty_disclaimer",
      title: "CRYPTO-SHREDDING NOTICE",
      content: `Crypto-shredding through key deletion is irreversible. Once a Customer Master Key (CMK) is permanently deleted, all data encrypted under that key becomes permanently inaccessible. Organizations should ensure appropriate backups and confirm deletion requests before the grace period expires.`,
    },
  ],
};

// Privacy Impact Assessment Template
const piaTemplate: LegalDocumentTemplate = {
  id: "pia-v1",
  name: "Privacy Impact Assessment",
  shortName: "PIA",
  description:
    "Comprehensive privacy impact assessment template for evaluating data processing activities and identifying privacy risks before implementation.",
  version: "1.0.0",
  lastUpdated: currentDate,
  category: "compliance",
  status: "active",
  customizableFields: [
    {
      id: "project_name",
      name: "Project/System Name",
      description: "Name of the project or system being assessed",
      defaultValue: "",
      type: "text",
      required: true,
    },
    {
      id: "project_owner",
      name: "Project Owner",
      description: "Name and title of the project owner",
      defaultValue: "",
      type: "text",
      required: true,
    },
    {
      id: "assessment_date",
      name: "Assessment Date",
      description: "Date of the privacy impact assessment",
      defaultValue: currentDate,
      type: "date",
      required: true,
    },
    {
      id: "dpo_name",
      name: "Data Protection Officer",
      description: "Name of the DPO conducting/reviewing the assessment",
      defaultValue: "",
      type: "text",
      required: true,
    },
    {
      id: "data_categories",
      name: "Data Categories Processed",
      description: "Categories of personal data involved",
      defaultValue: "",
      type: "multiline",
      required: true,
    },
  ],
  sections: [
    {
      id: "pia-1",
      number: "1",
      title: "PROJECT OVERVIEW",
      content: `1.1 Project Name: {{project_name}}

1.2 Project Description:
Provide a detailed description of the project, system, or processing activity, including its purpose and objectives.

1.3 Project Owner: {{project_owner}}

1.4 Assessment Conducted By: {{dpo_name}}

1.5 Assessment Date: {{assessment_date}}

1.6 Business Justification:
Explain the business need for the proposed processing activity and why it is necessary for legitimate organizational purposes.`,
    },
    {
      id: "pia-2",
      number: "2",
      title: "DATA PROCESSING DETAILS",
      content: `2.1 Categories of Data Subjects:
Identify all categories of individuals whose data will be processed (employees, customers, contractors, etc.).

2.2 Categories of Personal Data:
{{data_categories}}

2.3 Special Categories of Data:
Indicate if any special categories of data are processed (health, biometric, racial/ethnic origin, political opinions, religious beliefs, etc.).

2.4 Data Sources:
Describe how and from whom personal data will be collected (directly from data subjects, third parties, public sources, etc.).

2.5 Data Recipients:
List all parties who will have access to the personal data, including internal departments and external processors.

2.6 International Transfers:
Indicate if personal data will be transferred outside the EEA/UK and the legal basis for such transfers.`,
    },
    {
      id: "pia-3",
      number: "3",
      title: "LEGAL BASIS AND NECESSITY",
      content: `3.1 Legal Basis for Processing:
Identify the lawful basis under GDPR Article 6 (consent, contract, legal obligation, vital interests, public task, legitimate interests).

3.2 Legitimate Interests Assessment (if applicable):
If relying on legitimate interests, document the three-part test: (a) identify the legitimate interest; (b) necessity test; (c) balancing test.

3.3 Necessity and Proportionality:
Explain why the processing is necessary and proportionate to the stated purpose. Consider less intrusive alternatives.

3.4 Purpose Limitation:
Confirm that personal data will only be processed for the specified purposes and describe safeguards against purpose creep.`,
    },
    {
      id: "pia-4",
      number: "4",
      title: "RISK IDENTIFICATION AND ASSESSMENT",
      content: `4.1 Privacy Risks Identified:

| Risk ID | Risk Description | Likelihood | Severity | Risk Level |
|---------|------------------|------------|----------|------------|
| R-001   | [Describe risk]  | Low/Med/High | Low/Med/High | [Calculate] |
| R-002   | [Describe risk]  | Low/Med/High | Low/Med/High | [Calculate] |

4.2 Risk Categories to Consider:
- Unauthorized access or disclosure
- Data loss or corruption
- Excessive data collection
- Inaccurate or outdated data
- Insufficient transparency
- Difficulty exercising data subject rights
- Re-identification of anonymized data
- Function creep`,
    },
    {
      id: "pia-5",
      number: "5",
      title: "MITIGATION MEASURES",
      content: `5.1 Technical Measures:
- Encryption at rest and in transit
- Access controls and authentication
- Audit logging and monitoring
- Data minimization and pseudonymization
- Secure deletion procedures

5.2 Organizational Measures:
- Staff training and awareness
- Data protection policies and procedures
- Vendor due diligence and contracts
- Incident response procedures
- Regular audits and reviews

5.3 Residual Risk Assessment:
After implementing mitigation measures, assess the residual risk level for each identified risk.`,
    },
    {
      id: "pia-6",
      number: "6",
      title: "APPROVAL AND SIGN-OFF",
      content: `6.1 DPO Recommendation:
[ ] Approved - Processing may proceed as described
[ ] Approved with Conditions - See conditions below
[ ] Not Approved - Further mitigation required
[ ] Consultation Required - Supervisory authority consultation recommended

6.2 Conditions (if applicable):
[List any conditions that must be met before processing can commence]

6.3 Review Schedule:
This PIA should be reviewed: [ ] Annually [ ] Upon significant change [ ] Other: ________

6.4 Sign-Off:
DPO Signature: _________________________ Date: _____________
Project Owner Signature: ________________ Date: _____________`,
    },
  ],
  signatures: [
    {
      id: "sig-dpo",
      party: "provider",
      title: "DATA PROTECTION OFFICER",
      fields: ["Signature", "Printed Name", "Date"],
    },
    {
      id: "sig-owner",
      party: "customer",
      title: "PROJECT OWNER",
      fields: ["Signature", "Printed Name", "Date"],
    },
  ],
  notices: [
    {
      id: "notice-pia-reg",
      type: "governing_law",
      title: "REGULATORY COMPLIANCE",
      content: `This Privacy Impact Assessment template is designed to meet the requirements of GDPR Article 35 (Data Protection Impact Assessment), CCPA, and other applicable data protection regulations. A full DPIA may be required for high-risk processing activities.`,
    },
  ],
};

// GDPR Compliance Addendum Template
const gdprAddendumTemplate: LegalDocumentTemplate = {
  id: "gdpr-addendum-v1",
  name: "GDPR Compliance Addendum",
  shortName: "GDPR-ADD",
  description:
    "Addendum to existing agreements ensuring GDPR compliance for data processing activities involving EU/EEA personal data.",
  version: "1.0.0",
  lastUpdated: currentDate,
  category: "compliance",
  status: "active",
  customizableFields: [
    {
      id: "controller_name",
      name: "Data Controller Name",
      description: "Legal name of the data controller",
      defaultValue: "",
      type: "text",
      required: true,
    },
    {
      id: "processor_name",
      name: "Data Processor Name",
      description: "Legal name of the data processor",
      defaultValue: "Halogate",
      type: "text",
      required: true,
    },
    {
      id: "effective_date",
      name: "Effective Date",
      description: "Date this addendum becomes effective",
      defaultValue: currentDate,
      type: "date",
      required: true,
    },
    {
      id: "base_agreement_date",
      name: "Base Agreement Date",
      description: "Date of the underlying service agreement",
      defaultValue: "",
      type: "date",
      required: true,
    },
    {
      id: "supervisory_authority",
      name: "Lead Supervisory Authority",
      description: "The lead supervisory authority for the data controller",
      defaultValue: "",
      type: "text",
      required: false,
    },
  ],
  sections: [
    {
      id: "gdpr-1",
      number: "1",
      title: "DEFINITIONS AND INTERPRETATION",
      content: `1.1 In this Addendum, capitalized terms have the meanings given in the General Data Protection Regulation (EU) 2016/679 ("GDPR") and UK GDPR.

1.2 "Controller" means {{controller_name}}.

1.3 "Processor" means {{processor_name}}.

1.4 "Processing" means any operation performed on personal data, including collection, storage, use, disclosure, and deletion.

1.5 "Personal Data Breach" means a breach of security leading to accidental or unlawful destruction, loss, alteration, unauthorized disclosure of, or access to, personal data.

1.6 "Standard Contractual Clauses" or "SCCs" means the standard contractual clauses approved by the European Commission for international data transfers.

1.7 "Sub-processor" means any third party engaged by the Processor to process personal data on behalf of the Controller.`,
    },
    {
      id: "gdpr-2",
      number: "2",
      title: "SCOPE AND PURPOSE",
      content: `2.1 This Addendum supplements and forms part of the service agreement dated {{base_agreement_date}} between the parties (the "Base Agreement").

2.2 This Addendum applies to all processing of personal data that is subject to GDPR and/or UK GDPR by the Processor on behalf of the Controller.

2.3 The subject matter, nature and purpose of processing, types of personal data, and categories of data subjects are described in Annex A.

2.4 In the event of any conflict between this Addendum and the Base Agreement, this Addendum shall prevail to the extent of the conflict.`,
    },
    {
      id: "gdpr-3",
      number: "3",
      title: "PROCESSOR OBLIGATIONS",
      content: `3.1 The Processor shall:

   (a) Process personal data only on documented instructions from the Controller, including with regard to transfers to third countries, unless required by applicable law;

   (b) Ensure that persons authorized to process personal data have committed themselves to confidentiality or are under an appropriate statutory obligation of confidentiality;

   (c) Implement appropriate technical and organizational measures to ensure a level of security appropriate to the risk, including encryption, pseudonymization, and regular security testing;

   (d) Respect the conditions for engaging sub-processors as set forth in Section 4;

   (e) Assist the Controller in responding to data subject requests (access, rectification, erasure, portability, restriction, objection);

   (f) Assist the Controller in ensuring compliance with security, breach notification, and data protection impact assessment obligations;

   (g) Delete or return all personal data upon termination of services, unless retention is required by law;

   (h) Make available all information necessary to demonstrate compliance and allow for audits.`,
    },
    {
      id: "gdpr-4",
      number: "4",
      title: "SUB-PROCESSING",
      content: `4.1 The Controller provides general authorization for the Processor to engage sub-processors, subject to the conditions in this Section.

4.2 The Processor shall maintain a list of approved sub-processors at [https://halogate.io/subprocessors], which shall be updated at least thirty (30) days before engaging any new sub-processor.

4.3 The Controller may object to a new sub-processor within fourteen (14) days of notification. If the parties cannot resolve the objection, the Controller may terminate the affected services.

4.4 The Processor shall impose data protection obligations on sub-processors equivalent to those in this Addendum and shall remain liable for sub-processor compliance.`,
    },
    {
      id: "gdpr-5",
      number: "5",
      title: "INTERNATIONAL TRANSFERS",
      content: `5.1 Personal data shall not be transferred to a country outside the EEA/UK unless one of the following applies:

   (a) The destination country has an adequacy decision from the European Commission or UK Secretary of State;

   (b) Appropriate safeguards are in place (Standard Contractual Clauses, Binding Corporate Rules, approved certification, or approved code of conduct);

   (c) A derogation under GDPR Article 49 applies.

5.2 Where SCCs are required, the parties agree to be bound by the SCCs as set forth in Annex B, with the Controller as data exporter and the Processor as data importer.

5.3 The Processor shall cooperate with the Controller to conduct transfer impact assessments where required.`,
    },
    {
      id: "gdpr-6",
      number: "6",
      title: "DATA BREACH NOTIFICATION",
      content: `6.1 The Processor shall notify the Controller without undue delay (and in any event within 48 hours) after becoming aware of a Personal Data Breach affecting Controller data.

6.2 The notification shall include:
   (a) Description of the nature of the breach;
   (b) Categories and approximate number of data subjects affected;
   (c) Categories and approximate number of records affected;
   (d) Name and contact details of the Processor's DPO or contact point;
   (e) Likely consequences of the breach;
   (f) Measures taken or proposed to address the breach.

6.3 The Processor shall cooperate with the Controller in investigating, mitigating, and documenting the breach.`,
    },
    {
      id: "gdpr-7",
      number: "7",
      title: "AUDITS AND COMPLIANCE",
      content: `7.1 The Processor shall, upon reasonable notice, allow the Controller (or an appointed third-party auditor) to conduct audits to verify compliance with this Addendum, no more than once per calendar year unless a breach has occurred.

7.2 The Processor shall provide the Controller with copies of relevant certifications (e.g., SOC 2, ISO 27001) and audit reports upon request.

7.3 Lead Supervisory Authority: {{supervisory_authority}}`,
    },
  ],
  signatures: [
    {
      id: "sig-controller",
      party: "customer",
      title: "DATA CONTROLLER",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
    {
      id: "sig-processor",
      party: "provider",
      title: "DATA PROCESSOR",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
  ],
  notices: [
    {
      id: "notice-gdpr-scope",
      type: "governing_law",
      title: "GOVERNING LAW AND JURISDICTION",
      content: `This Addendum shall be governed by the laws of the State of Texas, except to the extent that GDPR or UK GDPR requires the application of the law of an EU/EEA member state or the United Kingdom. For EU data subjects, the courts of the Controller's member state shall have jurisdiction.`,
    },
    {
      id: "notice-gdpr-update",
      type: "entire_agreement",
      title: "REGULATORY UPDATES",
      content: `The parties agree to negotiate in good faith any amendments to this Addendum that may be required to maintain compliance with changes to applicable data protection law, including guidance from supervisory authorities.`,
    },
  ],
};

// Information Security Policy Template
const infosecPolicyTemplate: LegalDocumentTemplate = {
  id: "infosec-policy-v1",
  name: "Information Security Policy",
  shortName: "ISP",
  description:
    "Comprehensive information security policy defining organizational security controls, responsibilities, and procedures.",
  version: "1.0.0",
  lastUpdated: currentDate,
  category: "confidential",
  status: "active",
  customizableFields: [
    {
      id: "org_name",
      name: "Organization Name",
      description: "Name of the organization",
      defaultValue: "",
      type: "text",
      required: true,
    },
    {
      id: "effective_date",
      name: "Effective Date",
      description: "Date this policy becomes effective",
      defaultValue: currentDate,
      type: "date",
      required: true,
    },
    {
      id: "ciso_name",
      name: "CISO Name",
      description: "Name of the Chief Information Security Officer",
      defaultValue: "",
      type: "text",
      required: true,
    },
    {
      id: "review_frequency",
      name: "Review Frequency",
      description: "How often the policy is reviewed",
      defaultValue: "Annually",
      type: "select",
      options: ["Quarterly", "Semi-Annually", "Annually"],
      required: true,
    },
  ],
  sections: [
    {
      id: "isp-1",
      number: "1",
      title: "PURPOSE AND SCOPE",
      content: `1.1 Purpose: This Information Security Policy establishes the framework for protecting {{org_name}}'s information assets against unauthorized access, disclosure, modification, or destruction.

1.2 Scope: This policy applies to all employees, contractors, consultants, temporary workers, and other personnel who access organizational information systems and data.

1.3 Policy Owner: {{ciso_name}}, Chief Information Security Officer

1.4 Effective Date: {{effective_date}}

1.5 Review Frequency: {{review_frequency}}`,
    },
    {
      id: "isp-2",
      number: "2",
      title: "INFORMATION CLASSIFICATION",
      content: `2.1 All information assets shall be classified according to the following levels:

   (a) PUBLIC: Information intended for public disclosure
   (b) INTERNAL: Information for internal use only, not sensitive
   (c) CONFIDENTIAL: Sensitive business information requiring protection
   (d) RESTRICTED: Highly sensitive information (PII, financial, legal)

2.2 Information owners are responsible for classifying their information assets.

2.3 Handling requirements shall be documented for each classification level.`,
    },
    {
      id: "isp-3",
      number: "3",
      title: "ACCESS CONTROL",
      content: `3.1 Access to information systems shall be granted based on the principle of least privilege.

3.2 Multi-factor authentication (MFA) is required for all remote access and privileged accounts.

3.3 Access rights shall be reviewed quarterly and upon personnel changes.

3.4 Inactive accounts shall be disabled after 90 days of inactivity.

3.5 Privileged access requires additional approval and monitoring.`,
    },
    {
      id: "isp-4",
      number: "4",
      title: "INCIDENT RESPONSE",
      content: `4.1 All security incidents shall be reported immediately to the Security Operations team.

4.2 The incident response team shall classify and respond to incidents based on severity.

4.3 Post-incident reviews shall be conducted within 5 business days of resolution.

4.4 Lessons learned shall be documented and used to improve security controls.`,
    },
  ],
  signatures: [
    {
      id: "sig-ciso",
      party: "provider",
      title: "CHIEF INFORMATION SECURITY OFFICER",
      fields: ["Signature", "Date"],
    },
    {
      id: "sig-ceo",
      party: "provider",
      title: "CHIEF EXECUTIVE OFFICER",
      fields: ["Signature", "Date"],
    },
  ],
  notices: [
    {
      id: "notice-isp-compliance",
      type: "governing_law",
      title: "COMPLIANCE FRAMEWORKS",
      content: `This policy is designed to align with ISO 27001, SOC 2, NIST Cybersecurity Framework, and applicable regulatory requirements.`,
    },
  ],
};

// Reseller Master Services Agreement Template
const resellerMsaTemplate: LegalDocumentTemplate = {
  id: "reseller-msa-v1",
  name: "Reseller Master Services Agreement",
  shortName: "Reseller MSA",
  description:
    "Partnership framework for managed GRC services, establishing the Halogate platform as the System of Record for governance, risk, and compliance operations.",
  version: "1.0.0",
  lastUpdated: currentDate,
  category: "partner",
  status: "active",
  customizableFields: [
    {
      id: "reseller_name",
      name: "Reseller Legal Name",
      description: "Full legal name of the reseller organization",
      defaultValue: "",
      type: "text",
      required: true,
    },
    {
      id: "reseller_address",
      name: "Reseller Address",
      description: "Primary business address of the reseller",
      defaultValue: "",
      type: "multiline",
      required: true,
    },
    {
      id: "effective_date",
      name: "Effective Date",
      description: "Date this agreement becomes effective",
      defaultValue: currentDate,
      type: "date",
      required: true,
    },
    {
      id: "user_cap",
      name: "Active User Cap",
      description: "Maximum active users per client under base pricing",
      defaultValue: "100",
      type: "number",
      required: true,
    },
    {
      id: "wholesale_price",
      name: "Wholesale Price",
      description: "Monthly platform access fee in USD",
      defaultValue: "5000",
      type: "text",
      required: true,
    },
  ],
  sections: [
    {
      id: "rmsa-1",
      number: "1",
      title: "PURPOSE AND PLATFORM DESIGNATION",
      content: `1.1 This Reseller Master Services Agreement ("Agreement") establishes the terms under which {{reseller_name}} ("Reseller") may offer managed governance, risk, and compliance ("GRC") services to its clients ("End Users") utilizing the Halogate Enterprise Privacy Compliance Platform ("Platform").

1.2 SYSTEM OF RECORD DESIGNATION: The parties agree that the Platform shall serve as the authoritative System of Record for all GRC activities, including but not limited to:
   (a) Policy documentation and version control;
   (b) Risk assessment tracking and remediation workflows;
   (c) Compliance control mapping and evidence collection;
   (d) Data Subject Access Request (DSAR) management;
   (e) Audit preparation and evidence packaging;
   (f) Regulatory intelligence and deadline tracking.

1.3 Reseller acknowledges that the Platform is designed to support decentralized finance (DeFi), blockchain protocol, digital asset custodian, and digital infrastructure compliance requirements across multiple regulatory frameworks including but not limited to GDPR, CCPA, MiCA, DORA, and SOC 2.

1.4 The Platform does not replace professional legal, accounting, or audit services. Reseller shall communicate this limitation clearly to all End Users.`,
    },
    {
      id: "rmsa-2",
      number: "2",
      title: "LEVEL 1 SUPPORT - RESELLER RESPONSIBILITIES",
      content: `2.1 GOVERNANCE ADVISORY ROLE: Reseller shall provide Level 1 support to End Users, which includes:
   (a) Initial GRC program setup and configuration within the Platform;
   (b) Policy template customization and deployment guidance;
   (c) User training on Platform features and compliance workflows;
   (d) First-line response to End User questions regarding Platform functionality;
   (e) Escalation triage before routing issues to Provider;
   (f) Ongoing compliance advisory services as mutually agreed with End Users.

2.2 Reseller represents that it possesses adequate expertise in blockchain compliance, privacy regulations, and GRC program management to fulfill Level 1 support obligations.

2.3 Reseller shall maintain documented escalation procedures and shall not escalate issues to Provider that can reasonably be resolved through Platform documentation or Reseller's own expertise.

2.4 Reseller shall designate a primary technical contact and a backup contact for communications with Provider.`,
    },
    {
      id: "rmsa-3",
      number: "3",
      title: "LEVEL 2 SUPPORT - PROVIDER RESPONSIBILITIES",
      content: `3.1 MONITORING ENGINE AND AUDIT WORKFLOWS: Provider shall maintain and support the following Platform capabilities:
   (a) Continuous compliance monitoring engine with configurable scan intervals;
   (b) Real-time alert generation and notification routing;
   (c) Automated evidence collection and cryptographic timestamping;
   (d) Audit preparation workflows and evidence package generation;
   (e) Regulatory framework mapping and control crosswalks;
   (f) API integrations for third-party security and compliance tools.

3.2 Provider shall respond to Level 2 escalations from Reseller according to the following targets:
   - Critical (Platform-wide outage): 2 hours, 24/7
   - High (Major feature degradation): 4 Business Hours
   - Normal (Standard issues): 2 Business Days
   - Low (Enhancement requests): Addressed in product roadmap

3.3 Provider shall maintain the Platform in accordance with the GRC Service Level Agreement Exhibit attached hereto.

3.4 Provider shall provide Reseller with advance notice of material Platform changes, new feature releases, and deprecation schedules.`,
    },
    {
      id: "rmsa-4",
      number: "4",
      title: "NO AUDIT GUARANTEE",
      content: `4.1 AUDIT PREPARATION FACILITATION: The Platform provides tools and workflows to facilitate audit preparation, including:
   (a) Evidence collection and organization;
   (b) Control documentation and gap analysis;
   (c) Policy attestation tracking;
   (d) Risk register management;
   (e) Remediation workflow tracking;
   (f) Export packages formatted for common audit frameworks.

4.2 DISCLAIMER: NOTWITHSTANDING ANY OTHER PROVISION OF THIS AGREEMENT, NEITHER PROVIDER NOR RESELLER GUARANTEES THAT ANY END USER WILL PASS ANY AUDIT, CERTIFICATION ASSESSMENT, OR REGULATORY EXAMINATION.

4.3 The final determination of audit readiness, compliance sufficiency, and regulatory adherence rests solely with:
   (a) The End User's management and designated compliance personnel;
   (b) The End User's independent auditor, assessor, or examiner;
   (c) Applicable regulatory authorities.

4.4 Reseller shall prominently communicate this limitation to all End Users prior to onboarding and shall obtain written acknowledgment through the End User Disclaimer.

4.5 Provider and Reseller disclaim any liability for audit failures, regulatory penalties, or compliance deficiencies arising from End User's implementation decisions, control gaps, or operational failures.`,
    },
    {
      id: "rmsa-5",
      number: "5",
      title: "WHOLESALE PRICING AND USER CAPS",
      content: `5.1 WHOLESALE PLATFORM ACCESS: Reseller shall pay Provider a wholesale fee of \${{wholesale_price}} USD per month ("Wholesale Fee") for Platform access enabling Reseller to provision managed GRC services to End Users.

5.2 BASE USER CAP: The Wholesale Fee includes access for up to {{user_cap}} Active Users per End User client.

5.3 DEFINITION OF ACTIVE USER: An "Active User" is any unique login credential that has authenticated to the Platform at least once during the billing month. This includes:
   (a) End User employees and contractors;
   (b) Reseller personnel providing support services;
   (c) Auditors granted temporary access;
   (d) API service accounts generating authenticated requests.

5.4 OVERAGE PRICING: Active Users exceeding the Base Cap shall be billed at Provider's then-current per-user overage rate, currently $50 per Active User per month.

5.5 Reseller shall not resell Platform access at rates below the Wholesale Fee without prior written approval from Provider.

5.6 Payment terms: Net 30 days from invoice date. Late payments accrue interest at 1.5% per month.`,
    },
    {
      id: "rmsa-6",
      number: "6",
      title: "RESELLER BRANDING AND CO-MARKETING",
      content: `6.1 WHITE-LABEL RIGHTS: Subject to the terms of this Agreement, Reseller may present the Platform under Reseller's branding when delivering services to End Users, provided that:
   (a) Reseller does not misrepresent the Platform's capabilities;
   (b) Reseller maintains Provider's copyright notices in Platform documentation;
   (c) End Users acknowledge Provider as the underlying Platform operator.

6.2 CO-MARKETING: Provider may list Reseller as an authorized partner on Provider's website and marketing materials. Reseller may use Provider's "Certified Reseller" badge in accordance with Provider's brand guidelines.

6.3 REFERRAL TRACKING: Provider shall provide Reseller with unique tracking identifiers for lead attribution and commission calculation.`,
    },
    {
      id: "rmsa-7",
      number: "7",
      title: "DATA PROTECTION AND SECURITY",
      content: `7.1 Reseller acknowledges that End User data stored on the Platform may include personal data subject to GDPR, CCPA, and other privacy regulations.

7.2 Provider shall process End User data solely as a Data Processor on behalf of Reseller (or End User as Controller) in accordance with the Data Protection Agreement.

7.3 Reseller shall execute all required Data Protection Agreements with End Users prior to onboarding.

7.4 Provider maintains SOC 2 Type II certification and shall provide audit reports upon request.`,
    },
    {
      id: "rmsa-8",
      number: "8",
      title: "TERM AND TERMINATION",
      content: `8.1 This Agreement shall commence on the Effective Date and continue for an initial term of twelve (12) months, thereafter automatically renewing for successive twelve (12) month periods unless either party provides ninety (90) days' written notice of non-renewal.

8.2 Either party may terminate for material breach if the breaching party fails to cure within thirty (30) days of written notice.

8.3 Upon termination, Reseller shall:
   (a) Cease marketing Platform services to new End Users;
   (b) Cooperate with Provider to transition existing End Users;
   (c) Return or destroy Provider's confidential information.

8.4 Provider shall provide End User data export assistance for ninety (90) days following termination.`,
    },
    {
      id: "rmsa-9",
      number: "9",
      title: "GOVERNING LAW AND DISPUTE RESOLUTION",
      content: `9.1 This Agreement shall be governed by and construed in accordance with the laws of the State of Texas, without regard to its conflict of laws principles.

9.2 Any dispute arising under or related to this Agreement shall be resolved through binding arbitration administered by the American Arbitration Association under its Commercial Arbitration Rules, with arbitration conducted in Dallas, Texas.

9.3 Each party shall bear its own costs and attorneys' fees unless the arbitrator determines that a party's claims or defenses were frivolous.

9.4 Notwithstanding the foregoing, either party may seek injunctive relief in state or federal courts located in Dallas County, Texas, to protect confidential information or intellectual property rights.`,
    },
  ],
  signatures: [
    {
      id: "sig-provider-rmsa",
      party: "provider",
      title: "HALOGATE (Provider)",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
    {
      id: "sig-reseller",
      party: "customer",
      title: "{{reseller_name}} (Reseller)",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
  ],
  notices: [
    {
      id: "notice-rmsa-warranty",
      type: "warranty_disclaimer",
      title: "WARRANTY DISCLAIMER",
      content: `EXCEPT AS EXPRESSLY SET FORTH IN THIS AGREEMENT, THE PLATFORM IS PROVIDED "AS IS" AND PROVIDER DISCLAIMS ALL WARRANTIES, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT. PROVIDER DOES NOT WARRANT THAT USE OF THE PLATFORM WILL RESULT IN REGULATORY COMPLIANCE, AUDIT SUCCESS, OR AVOIDANCE OF LEGAL LIABILITY.`,
    },
    {
      id: "notice-rmsa-limitation",
      type: "entire_agreement",
      title: "LIMITATION OF LIABILITY",
      content: `IN NO EVENT SHALL PROVIDER'S TOTAL LIABILITY TO RESELLER EXCEED THE FEES PAID BY RESELLER IN THE TWELVE (12) MONTHS PRECEDING THE CLAIM. PROVIDER SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, CONSEQUENTIAL, SPECIAL, OR PUNITIVE DAMAGES, INCLUDING LOST PROFITS, LOST DATA, OR REPUTATIONAL HARM, REGARDLESS OF THE THEORY OF LIABILITY.`,
    },
  ],
};

// Partner Commission Schedule Agreement
const partnerCommissionScheduleTemplate: LegalDocumentTemplate = {
  id: "partner-commission-schedule-v1",
  name: "Partner Commission Schedule Agreement",
  shortName: "Commission Schedule",
  description:
    "Comprehensive commission structure defining bounty payments, residual commissions, tier-based rates, clawback provisions, and payment terms for reseller partners.",
  version: "1.0.0",
  lastUpdated: currentDate,
  category: "partner",
  status: "active",
  customizableFields: [
    {
      id: "partner_name",
      name: "Partner Legal Name",
      description: "Full legal name of the partner organization",
      defaultValue: "",
      type: "text",
      required: true,
    },
    {
      id: "partner_code",
      name: "Partner Code",
      description: "Unique partner identifier code",
      defaultValue: "",
      type: "text",
      required: true,
    },
    {
      id: "effective_date",
      name: "Effective Date",
      description: "Date this schedule becomes effective",
      defaultValue: currentDate,
      type: "date",
      required: true,
    },
    {
      id: "current_tier",
      name: "Current Partner Tier",
      description: "Partner's current tier level",
      defaultValue: "Registered",
      type: "select",
      options: ["Registered", "Silver", "Gold", "Platinum"],
      required: true,
    },
    {
      id: "bounty_rate",
      name: "Bounty Rate (%)",
      description: "One-time upfront commission rate on first-year contract value",
      defaultValue: "8",
      type: "number",
      required: true,
    },
    {
      id: "residual_rate",
      name: "Residual Rate (%)",
      description: "Ongoing renewal commission rate",
      defaultValue: "5",
      type: "number",
      required: true,
    },
  ],
  sections: [
    {
      id: "pcs-1",
      number: "1",
      title: "DEFINITIONS",
      content: `1.1 "Bounty Commission" means a one-time upfront payment calculated as a percentage of the first-year contract value for each new client successfully onboarded through Partner's referral.

1.2 "Residual Commission" means an ongoing commission calculated as a percentage of renewal contract value, payable for the lifetime of the client relationship.

1.3 "Qualified Referral" means a client referral that: (a) results in a signed contract within 180 days of deal registration; (b) completes payment for at least one billing cycle; (c) was not previously in Provider's pipeline.

1.4 "Clawback Period" means the 90-day period following client activation during which commissions may be subject to reversal.

1.5 "Active Client" means a client maintaining an active subscription with no outstanding balance exceeding 60 days past due.`,
    },
    {
      id: "pcs-2",
      number: "2",
      title: "COMMISSION STRUCTURE BY TIER",
      content: `2.1 TIER-BASED COMMISSION RATES:

   REGISTERED TIER (0-2 Active Clients):
   - Bounty Rate: 20% of first-year contract value
   - Residual Rate: 3% of renewal value
   - MDF Eligibility: None
   - Deal Registration Protection: 60 days

   SILVER TIER (3+ Clients, $150K+ ARR):
   - Bounty Rate: 25% of first-year contract value
   - Residual Rate: 4% of renewal value
   - MDF Eligibility: Up to 2% of ARR
   - Deal Registration Protection: 90 days

   GOLD TIER (8+ Clients, $400K+ ARR):
   - Bounty Rate: 30% of first-year contract value
   - Residual Rate: 5% of renewal value
   - MDF Eligibility: Up to 3% of ARR
   - Deal Registration Protection: 120 days
   - Named Account Manager assigned

   PLATINUM TIER (15+ Clients, $1M+ ARR):
   - Bounty Rate: 35% of first-year contract value
   - Residual Rate: 6% of renewal value
   - MDF Eligibility: Up to 5% of ARR
   - Deal Registration Protection: 180 days
   - White-label platform options
   - Roadmap input privileges

2.2 Partner's current tier is: {{current_tier}}
2.3 Partner's current Bounty Rate is: {{bounty_rate}}%
2.4 Partner's current Residual Rate is: {{residual_rate}}%`,
    },
    {
      id: "pcs-3",
      number: "3",
      title: "COMMISSION CALCULATION",
      content: `3.1 BOUNTY CALCULATION: Bounty Commission = (First Year Contract Value) × (Bounty Rate / 100)

3.2 RESIDUAL CALCULATION: Residual Commission = (Renewal Contract Value) × (Residual Rate / 100)

3.3 CONTRACT VALUE: Contract value shall be calculated as the total platform subscription fees, excluding:
   (a) One-time implementation or professional services fees;
   (b) Third-party pass-through costs;
   (c) Taxes, duties, or government fees;
   (d) Credits, refunds, or promotional discounts exceeding 25% of list price.

3.4 MULTI-YEAR CONTRACTS: For multi-year contracts:
   - Bounty is calculated on Year 1 value only;
   - Residual begins in Year 2 and applies to each subsequent renewal year;
   - Prepaid multi-year contracts are paid as earned (annually).

3.5 EXPANSION REVENUE: Partner shall receive residual commission on organic expansion (additional seats, tier upgrades) for existing referred clients at the current residual rate.`,
    },
    {
      id: "pcs-4",
      number: "4",
      title: "PAYMENT TERMS",
      content: `4.1 PAYMENT SCHEDULE:
   - Bounty Commissions: Payable within 30 days following client's first successful payment
   - Residual Commissions: Payable monthly, within 15 days following month-end close
   - Bonus Payments: Payable within 45 days of qualification

4.2 PAYMENT METHOD: All commissions shall be paid via:
   (a) ACH direct deposit (preferred); or
   (b) Wire transfer for amounts exceeding $10,000

4.3 MINIMUM PAYOUT: Provider reserves the right to hold payments below $100 until cumulative commissions exceed minimum threshold.

4.4 TAX DOCUMENTATION: Partner shall provide valid W-9 (US) or W-8BEN (non-US) prior to receiving any payments. Provider shall issue 1099-MISC forms for US partners receiving $600+ annually.

4.5 CURRENCY: All commissions are denominated and payable in US Dollars (USD).`,
    },
    {
      id: "pcs-5",
      number: "5",
      title: "CLAWBACK PROVISIONS",
      content: `5.1 CLAWBACK TRIGGERS: Bounty Commissions shall be subject to clawback if, within the Clawback Period (90 days from activation):
   (a) Client terminates subscription for any reason other than Provider breach;
   (b) Client's payment fails and account remains delinquent for 30+ days;
   (c) Client downgrades to a tier representing less than 50% of original contract value.

5.2 CLAWBACK CALCULATION: 
   - Termination within 30 days: 100% clawback
   - Termination within 31-60 days: 50% clawback
   - Termination within 61-90 days: 25% clawback

5.3 RECOVERY METHOD: Clawback amounts shall be deducted from future commission payments. If Partner terminates relationship with outstanding clawback balance, Provider may invoice Partner directly.

5.4 EXCEPTIONS: Clawback shall not apply if:
   (a) Termination results from documented Provider service failure;
   (b) Client was acquired by another company that maintains equivalent subscription;
   (c) Provider approves an exception in writing.`,
    },
    {
      id: "pcs-6",
      number: "6",
      title: "PERFORMANCE BONUSES",
      content: `6.1 QUARTERLY ACCELERATORS: Partner may earn additional bonuses for exceeding quarterly targets:
   - 125% of target: 5% bonus on quarter's commissions
   - 150% of target: 10% bonus on quarter's commissions
   - 200% of target: 15% bonus on quarter's commissions

6.2 ANNUAL PERFORMANCE BONUS: Partners achieving annual revenue targets receive:
   - $250K ARR milestone: $5,000 bonus
   - $500K ARR milestone: $12,500 bonus
   - $1M ARR milestone: $30,000 bonus

6.3 NEW TIER BONUS: Upon qualifying for a new tier, Partner receives a one-time advancement bonus:
   - Silver Tier: $2,500
   - Gold Tier: $7,500
   - Platinum Tier: $25,000`,
    },
    {
      id: "pcs-7",
      number: "7",
      title: "REPORTING AND TRANSPARENCY",
      content: `7.1 COMMISSION DASHBOARD: Partner shall have real-time access to the Partner Portal commission dashboard displaying:
   (a) Pending commissions awaiting client payment;
   (b) Approved commissions pending payout;
   (c) Paid commission history;
   (d) Clawback adjustments;
   (e) Bonus qualification progress.

7.2 MONTHLY STATEMENTS: Provider shall deliver monthly commission statements by the 10th business day of each month, detailing:
   (a) Client-by-client commission breakdown;
   (b) Rate applied to each transaction;
   (c) Any adjustments or clawbacks;
   (d) Running balance and payout amount.

7.3 DISPUTES: Partner must raise commission disputes within 60 days of statement date. Provider shall investigate and respond within 15 business days.`,
    },
  ],
  signatures: [
    {
      id: "sig-provider-pcs",
      party: "provider",
      title: "HALOGATE",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
    {
      id: "sig-partner-pcs",
      party: "customer",
      title: "{{partner_name}}",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
  ],
  notices: [
    {
      id: "notice-pcs-modification",
      type: "entire_agreement",
      title: "SCHEDULE MODIFICATION",
      content: `Provider reserves the right to modify this Commission Schedule upon 60 days' written notice. Existing commission rates shall apply to deals registered prior to the modification effective date. Partner's continued participation following modification constitutes acceptance.`,
    },
    {
      id: "notice-pcs-relationship",
      type: "governing_law",
      title: "INDEPENDENT CONTRACTOR",
      content: `This Schedule does not create an employment, agency, or joint venture relationship. Partner is an independent contractor solely responsible for their own taxes, insurance, and compliance with applicable laws.`,
    },
  ],
};

// Partner Tier Advancement Addendum
const partnerTierAdvancementTemplate: LegalDocumentTemplate = {
  id: "partner-tier-advancement-v1",
  name: "Partner Tier Advancement Addendum",
  shortName: "Tier Advancement",
  description:
    "Documents partner tier advancement, new benefit levels, updated commission rates, and tier protection provisions.",
  version: "1.0.0",
  lastUpdated: currentDate,
  category: "partner",
  status: "active",
  customizableFields: [
    {
      id: "partner_name",
      name: "Partner Legal Name",
      description: "Full legal name of the partner",
      defaultValue: "",
      type: "text",
      required: true,
    },
    {
      id: "partner_code",
      name: "Partner Code",
      description: "Partner identifier code",
      defaultValue: "",
      type: "text",
      required: true,
    },
    {
      id: "effective_date",
      name: "Effective Date",
      description: "Date tier advancement becomes effective",
      defaultValue: currentDate,
      type: "date",
      required: true,
    },
    {
      id: "previous_tier",
      name: "Previous Tier",
      description: "Partner's previous tier",
      defaultValue: "Registered",
      type: "select",
      options: ["Registered", "Silver", "Gold"],
      required: true,
    },
    {
      id: "new_tier",
      name: "New Tier",
      description: "Partner's new tier",
      defaultValue: "Silver",
      type: "select",
      options: ["Silver", "Gold", "Platinum"],
      required: true,
    },
    {
      id: "qualifying_arr",
      name: "Qualifying ARR",
      description: "ARR that qualified partner for advancement",
      defaultValue: "150000",
      type: "number",
      required: true,
    },
    {
      id: "qualifying_clients",
      name: "Qualifying Client Count",
      description: "Active clients that qualified partner for advancement",
      defaultValue: "3",
      type: "number",
      required: true,
    },
  ],
  sections: [
    {
      id: "pta-1",
      number: "1",
      title: "TIER ADVANCEMENT CONFIRMATION",
      content: `1.1 This Addendum confirms the advancement of {{partner_name}} (Partner Code: {{partner_code}}) from {{previous_tier}} Tier to {{new_tier}} Tier, effective {{effective_date}}.

1.2 QUALIFYING METRICS:
   - Active Clients at Advancement: {{qualifying_clients}}
   - Annual Recurring Revenue (ARR): USD {{qualifying_arr}}

1.3 This advancement was earned through Partner's demonstrated performance and is subject to the terms of the Reseller Master Services Agreement and Commission Schedule Agreement.`,
    },
    {
      id: "pta-2",
      number: "2",
      title: "NEW TIER BENEFITS",
      content: `2.1 Effective immediately, Partner is entitled to all benefits associated with {{new_tier}} Tier, including but not limited to:

SILVER TIER BENEFITS:
- 25% Bounty Commission (up from 20%)
- 4% Residual Commission (up from 3%)
- 90-day Deal Registration Protection
- Marketing Development Funds (up to 2% of ARR)
- Priority Support Queue
- Partner Badge for Website Use

GOLD TIER BENEFITS (in addition to Silver):
- 30% Bounty Commission
- 5% Residual Commission
- 120-day Deal Registration Protection
- Marketing Development Funds (up to 3% of ARR)
- Named Account Manager
- Quarterly Business Reviews
- Early Access to New Features
- Co-Marketing Opportunities

PLATINUM TIER BENEFITS (in addition to Gold):
- 35% Bounty Commission
- 6% Residual Commission
- 180-day Deal Registration Protection
- Marketing Development Funds (up to 5% of ARR)
- White-Label Platform Options
- Product Roadmap Input
- Annual Partner Summit Invitation
- Executive Sponsor Access`,
    },
    {
      id: "pta-3",
      number: "3",
      title: "TIER PROTECTION",
      content: `3.1 GRACE PERIOD: Partner shall maintain {{new_tier}} Tier status for a minimum of 6 months from the Effective Date, regardless of temporary fluctuations in qualifying metrics (Tier Protection Period).

3.2 REVIEW PROCESS: Following the Tier Protection Period, tier status shall be reviewed quarterly based on trailing 12-month performance.

3.3 TIER REGRESSION WARNING: If Partner's metrics fall below {{new_tier}} Tier thresholds for two consecutive quarters following the Tier Protection Period, Provider shall issue a 60-day Tier Regression Warning.

3.4 REGRESSION PREVENTION: During the warning period, Partner may:
   (a) Submit a remediation plan for Provider approval;
   (b) Request a one-time 90-day extension;
   (c) Accept regression to the appropriate tier.

3.5 GRANDFATHERED DEALS: Existing deal registrations and active client commissions shall maintain their current rates for 12 months following any tier regression.`,
    },
    {
      id: "pta-4",
      number: "4",
      title: "ADVANCEMENT BONUS",
      content: `4.1 In recognition of Partner's achievement, Provider shall pay a one-time Tier Advancement Bonus:
   - Silver Tier Advancement: $2,500
   - Gold Tier Advancement: $7,500
   - Platinum Tier Advancement: $25,000

4.2 The Advancement Bonus shall be paid within 30 days of this Addendum's execution.

4.3 This bonus is non-refundable and not subject to clawback provisions.`,
    },
  ],
  signatures: [
    {
      id: "sig-provider-pta",
      party: "provider",
      title: "HALOGATE",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
    {
      id: "sig-partner-pta",
      party: "customer",
      title: "{{partner_name}}",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
  ],
  notices: [
    {
      id: "notice-pta-integration",
      type: "entire_agreement",
      title: "AGREEMENT INTEGRATION",
      content: `This Addendum is incorporated into and forms part of the Reseller Master Services Agreement between the parties. In case of conflict, the terms of this Addendum shall prevail regarding tier status and benefits.`,
    },
  ],
};

// Partner Confidentiality and Non-Compete Agreement
const partnerConfidentialityTemplate: LegalDocumentTemplate = {
  id: "partner-confidentiality-v1",
  name: "Partner Confidentiality and Non-Compete Agreement",
  shortName: "Partner NDA",
  description:
    "Comprehensive confidentiality agreement for reseller partners covering trade secrets, client data, competitive restrictions, and post-termination obligations.",
  version: "1.0.0",
  lastUpdated: currentDate,
  category: "partner",
  status: "active",
  customizableFields: [
    {
      id: "partner_name",
      name: "Partner Legal Name",
      description: "Full legal name of the partner",
      defaultValue: "",
      type: "text",
      required: true,
    },
    {
      id: "effective_date",
      name: "Effective Date",
      description: "Date this agreement becomes effective",
      defaultValue: currentDate,
      type: "date",
      required: true,
    },
    {
      id: "territory",
      name: "Restricted Territory",
      description: "Geographic scope of non-compete restrictions",
      defaultValue: "United States",
      type: "text",
      required: true,
    },
    {
      id: "non_compete_months",
      name: "Non-Compete Period (Months)",
      description: "Duration of post-termination restrictions",
      defaultValue: "12",
      type: "number",
      required: true,
    },
  ],
  sections: [
    {
      id: "pnda-1",
      number: "1",
      title: "CONFIDENTIAL INFORMATION DEFINED",
      content: `1.1 "Confidential Information" means any non-public information disclosed by either party, including but not limited to:
   (a) Product roadmaps, feature specifications, and technical architecture;
   (b) Pricing, discount structures, and commission schedules;
   (c) Client lists, prospect databases, and pipeline information;
   (d) Marketing strategies and competitive intelligence;
   (e) Financial projections, business plans, and strategic initiatives;
   (f) Source code, algorithms, and proprietary methodologies;
   (g) Personnel information and organizational structures.

1.2 EXCLUSIONS: Confidential Information does not include information that:
   (a) Was publicly available prior to disclosure;
   (b) Becomes publicly available through no fault of the receiving party;
   (c) Was independently developed without use of Confidential Information;
   (d) Was lawfully obtained from a third party without restriction;
   (e) Is required to be disclosed by law or regulatory authority.`,
    },
    {
      id: "pnda-2",
      number: "2",
      title: "CONFIDENTIALITY OBLIGATIONS",
      content: `2.1 PROTECTION STANDARD: Each party shall protect the other's Confidential Information using at least the same degree of care used to protect its own confidential information, but in no event less than reasonable care.

2.2 PERMITTED USE: Confidential Information may be used solely for purposes of performing obligations under the Reseller Master Services Agreement.

2.3 DISCLOSURE RESTRICTIONS: Neither party shall disclose Confidential Information to any third party except:
   (a) To employees and contractors with a need to know, bound by equivalent confidentiality obligations;
   (b) To professional advisors (legal, accounting) under professional duty of confidentiality;
   (c) As required by applicable law, with prompt notice to the disclosing party when permitted.

2.4 SECURITY MEASURES: Partner shall implement appropriate technical and organizational measures to protect Provider's Confidential Information, including:
   (a) Access controls limiting information to authorized personnel;
   (b) Encryption for electronic transmission and storage;
   (c) Secure destruction upon request or termination.`,
    },
    {
      id: "pnda-3",
      number: "3",
      title: "NON-COMPETE PROVISIONS",
      content: `3.1 DURING PARTNERSHIP: During the term of the partnership, Partner agrees not to:
   (a) Directly market, sell, or promote competing GRC/privacy compliance platforms;
   (b) Develop proprietary software substantially similar to the Platform;
   (c) Induce Provider employees to terminate their employment;
   (d) Solicit Provider's direct clients for competing services.

3.2 POST-TERMINATION RESTRICTIONS: For a period of {{non_compete_months}} months following termination, Partner agrees not to:
   (a) Solicit clients originally referred through the partnership for competing services;
   (b) Use Provider's Confidential Information to benefit any competitor;
   (c) Represent or imply continued affiliation with Provider.

3.3 GEOGRAPHIC SCOPE: These restrictions apply within {{territory}}.

3.4 ACKNOWLEDGMENT: Partner acknowledges that these restrictions are reasonable and necessary to protect Provider's legitimate business interests, including goodwill, client relationships, and confidential information.`,
    },
    {
      id: "pnda-4",
      number: "4",
      title: "CLIENT DATA HANDLING",
      content: `4.1 OWNERSHIP: All client data accessed through the Platform remains the property of the respective clients or Provider. Partner acquires no ownership interest in client data.

4.2 USE RESTRICTIONS: Partner shall:
   (a) Access client data only as necessary to provide agreed services;
   (b) Never export, copy, or retain client data outside the Platform;
   (c) Never use client data for marketing purposes without explicit consent;
   (d) Immediately report any suspected data breach.

4.3 TERMINATION: Upon termination of the partnership, Partner shall:
   (a) Cease all access to the Platform and client data;
   (b) Return or destroy all materials containing Provider Confidential Information;
   (c) Certify in writing that all Confidential Information has been returned or destroyed.`,
    },
    {
      id: "pnda-5",
      number: "5",
      title: "REMEDIES",
      content: `5.1 INJUNCTIVE RELIEF: Partner acknowledges that breach of this Agreement may cause irreparable harm for which monetary damages would be inadequate. Provider shall be entitled to seek injunctive relief without posting bond.

5.2 DAMAGES: In addition to injunctive relief, Provider may recover:
   (a) Actual damages including lost profits and client value;
   (b) Disgorgement of benefits obtained through breach;
   (c) Reasonable attorneys' fees and costs.

5.3 SURVIVAL: Confidentiality obligations shall survive for 5 years following termination. Non-compete obligations shall survive for {{non_compete_months}} months following termination.`,
    },
  ],
  signatures: [
    {
      id: "sig-provider-pnda",
      party: "provider",
      title: "HALOGATE",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
    {
      id: "sig-partner-pnda",
      party: "customer",
      title: "{{partner_name}}",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
  ],
  notices: [
    {
      id: "notice-pnda-governing",
      type: "governing_law",
      title: "GOVERNING LAW",
      content: `This Agreement shall be governed by the laws of the State of Texas. Any disputes shall be resolved through binding arbitration in Dallas, Texas, except that either party may seek injunctive relief in state or federal courts in Dallas County, Texas.`,
    },
  ],
};

// White-Label Authorization Agreement
const whiteLabelAuthorizationTemplate: LegalDocumentTemplate = {
  id: "white-label-authorization-v1",
  name: "White-Label Authorization Agreement",
  shortName: "White-Label Auth",
  description:
    "Authorization for Platinum partners to offer white-labeled Halogate platform services under their own branding, including customization rights, quality standards, and liability provisions.",
  version: "1.0.0",
  lastUpdated: currentDate,
  category: "partner",
  status: "active",
  customizableFields: [
    {
      id: "partner_name",
      name: "Partner Legal Name",
      description: "Full legal name of the Platinum partner",
      defaultValue: "",
      type: "text",
      required: true,
    },
    {
      id: "partner_brand",
      name: "Partner Brand Name",
      description: "Brand name to be used for white-labeled platform",
      defaultValue: "",
      type: "text",
      required: true,
    },
    {
      id: "effective_date",
      name: "Effective Date",
      description: "Date authorization becomes effective",
      defaultValue: currentDate,
      type: "date",
      required: true,
    },
    {
      id: "custom_domain",
      name: "Custom Domain",
      description: "Partner's custom domain for white-label portal",
      defaultValue: "",
      type: "text",
      required: true,
    },
    {
      id: "support_email",
      name: "Partner Support Email",
      description: "Email address for white-label support inquiries",
      defaultValue: "",
      type: "text",
      required: true,
    },
  ],
  sections: [
    {
      id: "wla-1",
      number: "1",
      title: "AUTHORIZATION GRANT",
      content: `1.1 Subject to the terms of this Agreement, Halogate ("Provider") hereby grants {{partner_name}} ("Partner") a non-exclusive, non-transferable license to offer the Halogate Platform ("Platform") to Partner's clients under Partner's branding ("{{partner_brand}}").

1.2 This authorization is contingent upon Partner maintaining Platinum Tier status. Tier regression shall automatically suspend white-label privileges.

1.3 Provider retains all intellectual property rights in the Platform. This Agreement grants no ownership interest to Partner.

1.4 Partner may not sublicense, assign, or transfer this authorization without Provider's prior written consent.`,
    },
    {
      id: "wla-2",
      number: "2",
      title: "BRANDING AND CUSTOMIZATION",
      content: `2.1 PERMITTED CUSTOMIZATIONS:
   (a) Custom logo and brand colors throughout client-facing portal;
   (b) Custom domain: {{custom_domain}};
   (c) Branded email communications from {{support_email}};
   (d) Custom login page with Partner branding;
   (e) Partner-branded PDF report templates;
   (f) Custom favicon and browser title.

2.2 REQUIRED DISCLOSURES: Partner must maintain the following disclosures in a reasonably visible location:
   (a) "Powered by Halogate" footer badge on all pages;
   (b) Link to Halogate privacy policy in portal footer;
   (c) Halogate copyright notice in generated documents.

2.3 PROHIBITED MODIFICATIONS:
   (a) Removing or obscuring "Powered by Halogate" attribution;
   (b) Modifying Platform functionality or security features;
   (c) Misrepresenting Platform origin or ownership;
   (d) Using Halogate trademarks in a way that suggests endorsement without written approval.`,
    },
    {
      id: "wla-3",
      number: "3",
      title: "QUALITY AND SUPPORT STANDARDS",
      content: `3.1 SERVICE LEVEL MAINTENANCE: Partner shall provide Tier 1 support to white-label clients, including:
   (a) Initial inquiry response within 4 business hours;
   (b) Basic troubleshooting and user guidance;
   (c) Escalation to Provider for Tier 2/3 issues.

3.2 ESCALATION PATH: Partner shall escalate to Provider:
   (a) Platform bugs or outages;
   (b) Security incidents;
   (c) Feature requests requiring Platform modification;
   (d) Issues unresolved after 24 hours.

3.3 CLIENT COMMUNICATION: Partner is solely responsible for communicating with white-label clients regarding:
   (a) Pricing and billing;
   (b) Contract terms and renewals;
   (c) Training and onboarding.

3.4 QUALITY STANDARDS: Partner shall maintain professional service standards and not engage in conduct that would damage Provider's reputation or the Platform's market position.`,
    },
    {
      id: "wla-4",
      number: "4",
      title: "FINANCIAL TERMS",
      content: `4.1 WHITE-LABEL FEE: Partner shall pay a monthly White-Label Platform Fee as set forth in the applicable Commission Schedule, currently:
   - Base Platform Fee: As specified in Reseller MSA
   - White-Label Customization Fee: $500/month per active white-label instance

4.2 CLIENT PRICING: Partner has full discretion over pricing charged to white-label clients, subject to:
   (a) Not pricing below 80% of Provider's list price without written approval;
   (b) Not making representations about Provider's pricing to clients.

4.3 REVENUE SHARING: Standard commission rates apply to white-label clients as specified in the Commission Schedule Agreement.

4.4 SETUP FEES: One-time white-label setup and customization: $2,500 (non-refundable).`,
    },
    {
      id: "wla-5",
      number: "5",
      title: "LIABILITY AND INDEMNIFICATION",
      content: `5.1 PARTNER LIABILITY: Partner shall be solely liable to white-label clients for:
   (a) Pricing disputes and billing issues;
   (b) Sales representations made by Partner;
   (c) Service level commitments beyond Provider's standard SLA;
   (d) Partner's marketing materials and claims.

5.2 PROVIDER LIABILITY: Provider maintains responsibility for:
   (a) Platform availability per standard SLA;
   (b) Security of the Platform infrastructure;
   (c) Regulatory compliance of Platform features.

5.3 INDEMNIFICATION: Partner shall indemnify and hold Provider harmless from claims arising from:
   (a) Partner's marketing activities;
   (b) Partner's breach of this Agreement;
   (c) Partner's failure to meet service commitments to clients;
   (d) Misuse of Provider's intellectual property.

5.4 INSURANCE: Partner shall maintain professional liability insurance of at least $1,000,000 per occurrence.`,
    },
    {
      id: "wla-6",
      number: "6",
      title: "TERMINATION AND TRANSITION",
      content: `6.1 TERMINATION TRIGGERS: This Authorization terminates automatically upon:
   (a) Termination of the underlying Reseller MSA;
   (b) Partner's regression from Platinum Tier;
   (c) Material breach not cured within 30 days of notice.

6.2 TRANSITION PERIOD: Upon termination, a 90-day transition period shall apply during which:
   (a) Partner must notify all white-label clients of the transition;
   (b) Clients may elect to transition to direct Halogate accounts or another reseller;
   (c) Partner must cooperate with data migration requests.

6.3 POST-TERMINATION: Following the transition period:
   (a) All white-label branding must be removed;
   (b) Custom domains shall be redirected or deactivated;
   (c) Partner shall cease representing any Halogate affiliation.`,
    },
  ],
  signatures: [
    {
      id: "sig-provider-wla",
      party: "provider",
      title: "HALOGATE",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
    {
      id: "sig-partner-wla",
      party: "customer",
      title: "{{partner_name}}",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
  ],
  notices: [
    {
      id: "notice-wla-intellectual",
      type: "entire_agreement",
      title: "INTELLECTUAL PROPERTY RESERVATION",
      content: `All intellectual property rights in the Platform, including but not limited to software, documentation, and trademarks, remain the exclusive property of Halogate. This Authorization grants only a limited license to use the Platform under Partner's branding and does not transfer any ownership interest.`,
    },
    {
      id: "notice-wla-audit",
      type: "governing_law",
      title: "AUDIT RIGHTS",
      content: `Provider reserves the right to audit Partner's use of white-label privileges upon 30 days' notice to ensure compliance with this Agreement. Partner shall cooperate fully with any such audit.`,
    },
  ],
};

// Reseller Service Level Agreement Exhibit Template
const grcSlaExhibitTemplate: LegalDocumentTemplate = {
  id: "reseller-sla-exhibit-v1",
  name: "Reseller Service Level Agreement Exhibit",
  shortName: "Reseller SLA",
  description:
    "Alert and Uptime SLA for reseller partners, defining dashboard availability, scan intervals, and evidence package integrity requirements.",
  version: "1.0.0",
  lastUpdated: currentDate,
  category: "operational",
  status: "active",
  customizableFields: [
    {
      id: "scan_interval_seconds",
      name: "Scan Interval (Seconds)",
      description: "Minimum interval between compliance scans",
      defaultValue: "60",
      type: "number",
      required: true,
    },
    {
      id: "uptime_target",
      name: "Uptime Target",
      description: "Target dashboard availability percentage",
      defaultValue: "99.9%",
      type: "select",
      options: ["99.5%", "99.9%", "99.95%", "99.99%"],
      required: true,
    },
  ],
  sections: [
    {
      id: "grc-sla-1",
      number: "1",
      title: "DASHBOARD AVAILABILITY",
      content: `1.1 UPTIME COMMITMENT: Provider commits to maintaining {{uptime_target}} availability for the GRC Dashboard and all core Platform functionality during each calendar month.

1.2 AVAILABILITY MEASUREMENT: Uptime shall be calculated as:
   (Total Minutes in Month - Unscheduled Downtime Minutes) / Total Minutes in Month × 100

1.3 EXCLUSIONS: The following shall not count as Unscheduled Downtime:
   (a) Scheduled maintenance windows (Tuesday 02:00-04:00 UTC with 48-hour notice);
   (b) Emergency maintenance for critical security patches;
   (c) Outages caused by customer actions or third-party services;
   (d) Force majeure events;
   (e) Beta or sandbox environments.

1.4 MONITORING: Provider shall monitor Platform availability using third-party synthetic monitoring from geographically distributed points at five (5) minute intervals.

1.5 STATUS PAGE: Real-time availability status shall be published at status.halogate.io.`,
    },
    {
      id: "grc-sla-2",
      number: "2",
      title: "MONITORING CONTINUITY",
      content: `2.1 SCAN INTERVAL COMMITMENT: The continuous compliance monitoring engine shall execute scans at intervals not exceeding {{scan_interval_seconds}} seconds during normal operations.

2.2 SCOPE OF MONITORING: Continuous monitoring includes:
   (a) Data inventory synchronization checks;
   (b) Policy attestation deadline tracking;
   (c) Control effectiveness validation;
   (d) Third-party integration health verification;
   (e) DSAR deadline and SLA tracking;
   (f) Regulatory deadline monitoring.

2.3 SCAN QUEUE MANAGEMENT: Provider shall maintain scan queue depth such that 95% of scans complete within 2x the configured interval.

2.4 DEGRADED MODE: If monitoring engine degradation exceeds 30 minutes, Provider shall:
   (a) Publish status update within 15 minutes;
   (b) Execute manual monitoring procedures for critical clients;
   (c) Provide post-incident report within 48 hours.`,
    },
    {
      id: "grc-sla-3",
      number: "3",
      title: "ALERT RESPONSE",
      content: `3.1 REAL-TIME ALERTS: The Platform shall generate alerts within sixty (60) seconds of detecting:
   (a) Compliance control failures or gaps;
   (b) Policy attestation expirations;
   (c) DSAR deadline approaches (configurable thresholds);
   (d) Third-party integration failures;
   (e) Evidence collection anomalies;
   (f) Regulatory deadline approaches.

3.2 NOTIFICATION ROUTING: Alerts shall be delivered via configured channels including:
   (a) In-application notification center;
   (b) Email to designated recipients;
   (c) Webhook integrations for SIEM and ticketing systems;
   (d) Slack/Teams integrations (where configured);
   (e) SMS for critical priority alerts (Enterprise tier).

3.3 ALERT ACKNOWLEDGMENT: Unacknowledged critical alerts shall automatically escalate after:
   - 30 minutes: Re-notification to primary contact
   - 60 minutes: Escalation to secondary contact
   - 120 minutes: Escalation to emergency contact list

3.4 ALERT SUPPRESSION: Configurable suppression windows shall prevent alert fatigue during known maintenance or migration activities.`,
    },
    {
      id: "grc-sla-4",
      number: "4",
      title: "AUDIT PREP EXPORTS",
      content: `4.1 EXPORT FORMATS: Evidence packages shall be exportable in the following formats:
   (a) CSV: Tabular data with standardized column headers;
   (b) PDF: Formatted reports with Platform branding and timestamps;
   (c) JSON: Machine-readable format for automated processing;
   (d) ZIP: Consolidated packages containing multiple artifacts.

4.2 CRYPTOGRAPHIC HASHING: All exported evidence packages shall include:
   (a) SHA-256 hash of package contents;
   (b) Cryptographic timestamp from a trusted timestamp authority;
   (c) Chain of custody metadata documenting export requester, date, and purpose;
   (d) Platform version and configuration snapshot at time of export.

4.3 EXPORT CONTENTS: Audit prep packages may include:
   (a) Policy documents and version history;
   (b) Control documentation and test results;
   (c) Risk assessment records and remediation evidence;
   (d) DSAR processing logs and completion certificates;
   (e) User access logs and privilege change records;
   (f) Third-party vendor assessment documentation.

4.4 REGULATORY FORMATTING: Pre-configured export templates shall be available for common audit frameworks including SOC 2, ISO 27001, GDPR, and MiCA.`,
    },
    {
      id: "grc-sla-5",
      number: "5",
      title: "EVIDENCE PACKAGE INTEGRITY",
      content: `5.1 SHA-256 HASH VERIFICATION: Every evidence package shall include:
   (a) Manifest file listing all included artifacts with individual SHA-256 hashes;
   (b) Master hash of the complete package contents;
   (c) Verification instructions for independent hash validation;
   (d) Public key or certificate chain for signature verification.

5.2 TAMPER DETECTION: Evidence packages shall be structured such that any modification to contents will result in hash verification failure.

5.3 AUDIT TRAIL: The Platform shall maintain an immutable log of:
   (a) Evidence package generation requests;
   (b) Export execution timestamps;
   (c) Requesting user identity and authorization;
   (d) Download and access events;
   (e) Hash verification attempts.

5.4 RETENTION: Evidence packages and associated audit trails shall be retained for a minimum of seven (7) years or as required by applicable regulations, whichever is longer.

5.5 LEGAL ADMISSIBILITY: Evidence packages are designed to support legal and regulatory proceedings by providing verifiable chain of custody and integrity assurance.`,
    },
    {
      id: "grc-sla-6",
      number: "6",
      title: "SERVICE CREDITS",
      content: `6.1 If Provider fails to meet the Uptime Target in any calendar month, Customer shall be eligible for Service Credits:

   Monthly Uptime                  Service Credit
   99.0% - {{uptime_target}}       10% of monthly fees
   95.0% - 98.99%                  25% of monthly fees
   90.0% - 94.99%                  50% of monthly fees
   Below 90.0%                     100% of monthly fees

6.2 Service Credit requests must be submitted within thirty (30) days of the affected month.

6.3 Service Credits are the sole remedy for failure to meet SLA commitments.`,
    },
  ],
  signatures: [
    {
      id: "sig-provider-grc",
      party: "provider",
      title: "HALOGATE",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
    {
      id: "sig-customer-grc",
      party: "customer",
      title: "CUSTOMER",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date"],
    },
  ],
  notices: [
    {
      id: "notice-grc-measurement",
      type: "governing_law",
      title: "MEASUREMENT METHODOLOGY",
      content: `Provider's third-party monitoring data shall be the authoritative source for uptime calculations. Customer may request access to raw monitoring data upon reasonable written request.`,
    },
  ],
};

// End User Disclaimer Template
const endUserDisclaimerTemplate: LegalDocumentTemplate = {
  id: "end-user-disclaimer-v1",
  name: "Governance & Audit Disclaimer",
  shortName: "End User Disclaimer",
  description:
    "Mandatory disclosure for end-users of reseller-managed services clarifying platform limitations regarding legal advice, audit guarantees, and professional services.",
  version: "1.0.0",
  lastUpdated: currentDate,
  category: "compliance",
  status: "active",
  customizableFields: [
    {
      id: "end_user_name",
      name: "End User Legal Name",
      description: "Full legal name of the end user organization",
      defaultValue: "",
      type: "text",
      required: true,
    },
    {
      id: "governing_law",
      name: "Governing Law",
      description: "State whose laws govern this disclaimer",
      defaultValue: "Texas",
      type: "text",
      required: true,
    },
  ],
  sections: [
    {
      id: "eud-1",
      number: "1",
      title: "GRC PROGRAM FRAMEWORK",
      content: `1.1 NATURE OF PLATFORM: The Halogate Enterprise Privacy Compliance Platform ("Platform") is a software tool designed to assist organizations in building, managing, and documenting governance, risk, and compliance ("GRC") programs.

1.2 PROGRAM BUILD-OUT TOOL: The Platform provides:
   (a) Policy templates and documentation frameworks;
   (b) Risk assessment methodologies and tracking;
   (c) Control mapping and evidence collection workflows;
   (d) Regulatory deadline and task management;
   (e) Audit preparation and reporting tools.

1.3 NOT LEGAL ADVICE: THE PLATFORM AND ALL ASSOCIATED SERVICES DO NOT CONSTITUTE LEGAL ADVICE. The templates, frameworks, and recommendations provided are for informational and organizational purposes only.

1.4 {{end_user_name}} ("End User") acknowledges that:
   (a) Platform outputs require review by qualified professionals;
   (b) Regulatory requirements vary by jurisdiction and business context;
   (c) Compliance obligations are ultimately End User's responsibility;
   (d) No software tool can guarantee legal compliance.`,
    },
    {
      id: "eud-2",
      number: "2",
      title: "IMPLEMENTATION RESPONSIBILITY",
      content: `2.1 MANAGEMENT ACCOUNTABILITY: End User's management is solely responsible for:
   (a) Determining which regulatory frameworks apply to End User's operations;
   (b) Selecting and customizing policies appropriate for End User's risk profile;
   (c) Implementing controls and ensuring operational effectiveness;
   (d) Training personnel on compliance obligations;
   (e) Enforcing policies and addressing non-compliance;
   (f) Making resource allocation decisions for compliance activities.

2.2 OPERATIONAL EXECUTION: The Platform facilitates documentation and tracking, but End User must:
   (a) Actually implement the controls documented in the Platform;
   (b) Maintain evidence of control operation beyond Platform records;
   (c) Address gaps identified through Platform assessments;
   (d) Ensure accuracy of data entered into the Platform.

2.3 CONTINUOUS IMPROVEMENT: End User acknowledges that compliance is an ongoing process requiring regular review and adaptation as regulations, business operations, and risk environments evolve.`,
    },
    {
      id: "eud-3",
      number: "3",
      title: "PROFESSIONAL SERVICES DISCLAIMER",
      content: `3.1 NOT A PROFESSIONAL SERVICES FIRM: Neither the Platform provider ("Halogate") nor authorized resellers are:
   (a) Certified Public Accountants (CPA) or accounting firms;
   (b) Law firms or licensed attorneys;
   (c) Licensed auditors or assessors;
   (d) Registered investment advisors;
   (e) Regulatory agencies or authorities.

3.2 NO PROFESSIONAL-CLIENT RELATIONSHIP: Use of the Platform does not create an attorney-client, accountant-client, or other professional services relationship.

3.3 SEEK QUALIFIED PROFESSIONALS: End User should engage qualified professionals for:
   (a) Legal interpretation of regulatory requirements;
   (b) Audit and attestation services;
   (c) Tax and accounting advice;
   (d) Regulatory filings and submissions;
   (e) Incident response requiring legal privilege.

3.4 RESELLER SERVICES: If End User receives advisory services from a reseller, such services are provided by the reseller independently and are governed by End User's agreement with that reseller.`,
    },
    {
      id: "eud-4",
      number: "4",
      title: "AUDIT PREP FEATURE LIMITATIONS",
      content: `4.1 DATA ORGANIZATION TOOL: The audit preparation features within the Platform are designed to:
   (a) Organize documentation for efficient auditor review;
   (b) Track control evidence and attestations;
   (c) Generate formatted reports and evidence packages;
   (d) Provide cryptographic integrity verification of exports;
   (e) Maintain chain of custody documentation.

4.2 NO AUDIT GUARANTEE: THE PLATFORM DOES NOT GUARANTEE THAT END USER WILL PASS ANY AUDIT, CERTIFICATION, OR REGULATORY EXAMINATION.

4.3 AUDITOR INDEPENDENCE: The final determination of:
   (a) Audit readiness;
   (b) Control effectiveness;
   (c) Evidence sufficiency;
   (d) Compliance with applicable standards;
   rests solely with End User and End User's independent auditor or assessor.

4.4 AUDITOR DISCRETION: Auditors may require additional evidence, apply different interpretations, or identify issues not detected by Platform assessments. End User should budget time and resources for auditor requests beyond Platform outputs.`,
    },
    {
      id: "eud-5",
      number: "5",
      title: "LIABILITY LIMITATION",
      content: `5.1 NO GUARANTEE OF REGULATORY COMPLIANCE: Neither the Platform provider nor any reseller guarantees that End User will achieve or maintain compliance with any law, regulation, or standard.

5.2 LIMITATION OF DAMAGES: IN NO EVENT SHALL THE PLATFORM PROVIDER OR RESELLER BE LIABLE FOR:
   (a) Regulatory fines, penalties, or sanctions;
   (b) Audit failures or certification denials;
   (c) Legal judgments or settlements;
   (d) Reputational harm or lost business;
   (e) Costs of remediation beyond Platform fees;
   (f) Any indirect, incidental, consequential, or punitive damages.

5.3 MAXIMUM LIABILITY: Total liability shall not exceed fees paid by End User in the twelve (12) months preceding the claim.

5.4 ESSENTIAL PURPOSE: End User acknowledges that these limitations are essential to the pricing and provision of the Platform and services.`,
    },
    {
      id: "eud-6",
      number: "6",
      title: "ACKNOWLEDGMENT AND ACCEPTANCE",
      content: `6.1 By using the Platform, End User acknowledges that:
   (a) End User has read and understood this Disclaimer;
   (b) End User accepts the limitations described herein;
   (c) End User will communicate these limitations to its personnel;
   (d) End User will not rely solely on Platform outputs for compliance determinations.

6.2 This Disclaimer shall be governed by the laws of the State of {{governing_law}}.

6.3 End User agrees to provide this acknowledgment to its auditors upon request.`,
    },
  ],
  signatures: [
    {
      id: "sig-end-user",
      party: "customer",
      title: "{{end_user_name}} (End User)",
      fields: ["Authorized Signature", "Printed Name", "Title", "Date", "Email Address"],
    },
  ],
  notices: [
    {
      id: "notice-eud-prominent",
      type: "warranty_disclaimer",
      title: "IMPORTANT NOTICE",
      content: `THIS DISCLAIMER CONTAINS IMPORTANT LIMITATIONS ON WARRANTIES, LIABILITIES, AND PROFESSIONAL SERVICES. END USER IS ENCOURAGED TO REVIEW THIS DOCUMENT WITH LEGAL COUNSEL BEFORE SIGNING.`,
    },
    {
      id: "notice-eud-severability",
      type: "severability",
      title: "SEVERABILITY",
      content: `If any provision of this Disclaimer is held to be invalid or unenforceable, the remaining provisions shall continue in full force and effect.`,
    },
  ],
};

// Limited Auditor Access Policy Template
const auditorAccessPolicyTemplate: LegalDocumentTemplate = {
  id: "auditor-access-policy-v1",
  name: "Limited Auditor Access Policy",
  shortName: "Auditor Access",
  description:
    "Terms for read-only auditor access to the GRC platform, defining access scope, user counting, duration, confidentiality, and data export restrictions.",
  version: "1.0.0",
  lastUpdated: currentDate,
  category: "compliance",
  status: "active",
  customizableFields: [
    {
      id: "auditor_name",
      name: "Auditor Name",
      description: "Name of the individual auditor receiving access",
      defaultValue: "",
      type: "text",
      required: true,
    },
    {
      id: "audit_firm",
      name: "Audit Firm",
      description: "Name of the auditing firm or organization",
      defaultValue: "",
      type: "text",
      required: true,
    },
    {
      id: "access_start_date",
      name: "Access Start Date",
      description: "Date auditor access begins",
      defaultValue: currentDate,
      type: "date",
      required: true,
    },
    {
      id: "access_duration_days",
      name: "Access Duration (Days)",
      description: "Number of days access will be valid",
      defaultValue: "30",
      type: "number",
      required: true,
    },
  ],
  sections: [
    {
      id: "aap-1",
      number: "1",
      title: "ACCESS SCOPE",
      content: `1.1 READ-ONLY ACCESS: {{auditor_name}} of {{audit_firm}} ("Auditor") is granted read-only access to the Halogate Enterprise Privacy Compliance Platform ("Platform") for the sole purpose of conducting audit or assessment activities.

1.2 PERMITTED ACCESS: Auditor may view:
   (a) GRC Program documentation including policies, procedures, and standards;
   (b) Risk assessments and control documentation;
   (c) Compliance monitoring logs and alert history;
   (d) Evidence artifacts and attestation records;
   (e) DSAR processing logs (with PII redacted as configured);
   (f) User access logs and privilege assignments;
   (g) Audit preparation reports and evidence packages.

1.3 PROHIBITED ACTIONS: Auditor shall NOT:
   (a) Modify, delete, or create any Platform records;
   (b) Access administrative or configuration functions;
   (c) Provision additional user accounts;
   (d) Access other clients' or tenants' data;
   (e) Attempt to escalate privileges or bypass access controls;
   (f) Use Platform access for any purpose other than the designated audit.

1.4 AUDIT-SPECIFIC VIEWS: Platform administrators may configure Auditor access to specific modules or date ranges as appropriate for the audit scope.`,
    },
    {
      id: "aap-2",
      number: "2",
      title: "USER COUNTING",
      content: `2.1 ACTIVE USER INCLUSION: Each Auditor login credential counts as one (1) Active User toward the organization's Base Cap as defined in the applicable subscription or reseller agreement.

2.2 AUTHENTICATION TRACKING: An Auditor becomes an Active User upon first authentication during a billing period, regardless of subsequent login frequency.

2.3 PLANNING CONSIDERATIONS: Organizations should account for anticipated Auditor access when planning user capacity:
   (a) Annual SOC 2 audits typically require 2-4 auditor accounts;
   (b) ISO certification audits may require 1-3 auditor accounts;
   (c) Regulatory examinations vary by agency requirements.

2.4 OVERAGE BILLING: Auditor accounts exceeding the Base Cap shall be subject to per-user overage charges at the then-current rate.

2.5 ACCOUNT DEACTIVATION: To avoid continued user counting, Auditor accounts should be deactivated promptly upon audit completion.`,
    },
    {
      id: "aap-3",
      number: "3",
      title: "DURATION",
      content: `3.1 ACCESS PERIOD: Auditor access shall be valid for {{access_duration_days}} days commencing on {{access_start_date}} ("Access Period").

3.2 AUTOMATIC EXPIRATION: Access shall automatically terminate at 11:59 PM UTC on the final day of the Access Period without further notice.

3.3 EXTENSION REQUESTS: Extensions beyond the initial Access Period require:
   (a) Written request from the organization's Platform administrator;
   (b) Updated acknowledgment from Auditor;
   (c) Adjustment to user cap if applicable.

3.4 EARLY TERMINATION: The organization may terminate Auditor access at any time by deactivating the Auditor's account.

3.5 POST-TERMINATION: Upon access termination, Auditor shall:
   (a) Cease all access attempts;
   (b) Delete any cached credentials;
   (c) Retain only evidence obtained in accordance with this Policy.`,
    },
    {
      id: "aap-4",
      number: "4",
      title: "CONFIDENTIALITY",
      content: `4.1 NDA INCORPORATION: Auditor access is subject to and governed by the confidentiality provisions of any existing Non-Disclosure Agreement ("NDA") between:
   (a) The organization and {{audit_firm}}; or
   (b) The organization and Auditor individually.

4.2 CONFIDENTIAL INFORMATION: All information accessed through the Platform constitutes Confidential Information, including but not limited to:
   (a) Policies, procedures, and internal controls;
   (b) Risk assessments and vulnerability information;
   (c) Personal data of employees, customers, or third parties;
   (d) Business strategies and competitive information;
   (e) Security configurations and access controls.

4.3 PERMITTED DISCLOSURE: Auditor may include Platform information in audit workpapers and reports as necessary to complete the designated audit engagement, subject to:
   (a) Professional standards governing audit confidentiality;
   (b) Applicable regulatory confidentiality requirements;
   (c) Organization's prior approval for public disclosures.

4.4 BREACH NOTIFICATION: Auditor shall immediately notify the organization of any suspected or actual breach of confidentiality.`,
    },
    {
      id: "aap-5",
      number: "5",
      title: "DATA EXPORT RESTRICTIONS",
      content: `5.1 NO BULK EXPORT: Auditor shall NOT conduct bulk data exports from the Platform without prior written permission from the organization's designated Privacy Officer or Compliance Lead.

5.2 DEFINITION OF BULK EXPORT: "Bulk export" means any download, extraction, or transfer of:
   (a) More than one hundred (100) records in a single operation;
   (b) Complete data inventories or user lists;
   (c) Raw database exports or API data dumps;
   (d) Automated or scripted data extraction.

5.3 PERMITTED EXPORTS: Auditor may, without additional permission:
   (a) View and print individual records for workpaper documentation;
   (b) Download pre-configured audit evidence packages generated by the Platform;
   (c) Take screenshots of specific views for evidence purposes;
   (d) Export summary reports and dashboards.

5.4 EXPORT REQUEST PROCESS: Bulk export requests shall:
   (a) Be submitted in writing to the organization's Platform administrator;
   (b) Specify the scope and purpose of the requested export;
   (c) Be approved or denied within two (2) business days;
   (d) Be logged in the Platform's audit trail.

5.5 DATA RETENTION: Any data exported by Auditor shall be subject to {{audit_firm}}'s data retention policies and applicable professional standards, with a maximum retention period of seven (7) years unless required otherwise by law.`,
    },
    {
      id: "aap-6",
      number: "6",
      title: "ACKNOWLEDGMENT",
      content: `6.1 By accepting Platform access credentials, Auditor acknowledges:
   (a) Receipt and understanding of this Limited Auditor Access Policy;
   (b) Agreement to comply with all access restrictions and confidentiality requirements;
   (c) Understanding that access is logged and monitored;
   (d) Responsibility to safeguard credentials and report any suspected compromise.

6.2 Violations of this Policy may result in:
   (a) Immediate access termination;
   (b) Notification to {{audit_firm}};
   (c) Legal action for breach of confidentiality;
   (d) Reporting to professional licensing authorities where applicable.`,
    },
  ],
  signatures: [
    {
      id: "sig-auditor",
      party: "customer",
      title: "AUDITOR ACKNOWLEDGMENT",
      fields: ["Auditor Signature", "Printed Name", "Title", "Audit Firm", "Date"],
    },
    {
      id: "sig-org-admin",
      party: "provider",
      title: "ORGANIZATION AUTHORIZATION",
      fields: ["Administrator Signature", "Printed Name", "Title", "Date"],
    },
  ],
  notices: [
    {
      id: "notice-aap-monitoring",
      type: "governing_law",
      title: "ACCESS MONITORING NOTICE",
      content: `All Auditor access to the Platform is logged and subject to monitoring. Access logs may be reviewed by the organization and may be provided to regulatory authorities upon lawful request.`,
    },
    {
      id: "notice-aap-professional",
      type: "entire_agreement",
      title: "PROFESSIONAL STANDARDS",
      content: `This Policy supplements but does not replace Auditor's obligations under applicable professional standards (e.g., AICPA, ISACA, IIA) governing audit conduct, confidentiality, and independence.`,
    },
  ],
};

// Export all templates
export const legalDocumentTemplates: LegalDocumentTemplate[] = [
  slaTemplate,
  sowTemplate,
  msaTemplate,
  dpaTemplate,
  ndaTemplate,
  ekmPolicyTemplate,
  piaTemplate,
  gdprAddendumTemplate,
  infosecPolicyTemplate,
  resellerMsaTemplate,
  partnerCommissionScheduleTemplate,
  partnerTierAdvancementTemplate,
  partnerConfidentialityTemplate,
  whiteLabelAuthorizationTemplate,
  grcSlaExhibitTemplate,
  endUserDisclaimerTemplate,
  auditorAccessPolicyTemplate,
];

// Legal Documents Service
export class LegalDocumentsService {
  private generatedDocuments: GeneratedDocument[] = [];

  getTemplates(): LegalDocumentTemplate[] {
    return legalDocumentTemplates;
  }

  getTemplateById(id: string): LegalDocumentTemplate | undefined {
    return legalDocumentTemplates.find((t) => t.id === id);
  }

  getGeneratedDocuments(): GeneratedDocument[] {
    return this.generatedDocuments;
  }

  generateDocument(templateId: string, customizations: Record<string, string>): GeneratedDocument {
    const template = this.getTemplateById(templateId);
    if (!template) {
      throw new Error(`Template not found: ${templateId}`);
    }

    const doc: GeneratedDocument = {
      id: `doc-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`,
      templateId,
      templateName: template.name,
      generatedAt: new Date().toISOString(),
      customizations,
      status: "draft",
    };

    this.generatedDocuments.push(doc);
    return doc;
  }

  applyCustomizations(
    template: LegalDocumentTemplate,
    customizations: Record<string, string>,
  ): LegalDocumentTemplate {
    const customized = JSON.parse(JSON.stringify(template)) as LegalDocumentTemplate;

    // Replace placeholders in content
    const replacePlaceholders = (content: string): string => {
      let result = content;
      for (const [key, value] of Object.entries(customizations)) {
        result = result.replace(new RegExp(`{{${key}}}`, "g"), value || `[${key}]`);
      }
      return result;
    };

    // Apply to sections
    const processSection = (section: DocumentSection): DocumentSection => {
      return {
        ...section,
        content: replacePlaceholders(section.content),
        subsections: section.subsections?.map(processSection),
        addendums: section.addendums?.map((a) => ({
          ...a,
          content: replacePlaceholders(a.content),
        })),
      };
    };

    customized.sections = customized.sections.map(processSection);
    customized.notices = customized.notices.map((n) => ({
      ...n,
      content: replacePlaceholders(n.content),
    }));

    return customized;
  }

  // Generate plain text version for download
  generatePlainText(
    template: LegalDocumentTemplate,
    customizations: Record<string, string>,
  ): string {
    const customized = this.applyCustomizations(template, customizations);
    const lines: string[] = [];
    const divider = "═".repeat(80);
    const thinDivider = "─".repeat(80);

    // Header
    lines.push(divider);
    lines.push("");
    lines.push("                                   HALOGATE");
    lines.push("                    Enterprise Privacy Compliance Platform");
    lines.push("");
    lines.push(`                         ${customized.name.toUpperCase()}`);
    lines.push("");
    lines.push(`                              Version ${customized.version}`);
    lines.push(`                         Last Updated: ${customized.lastUpdated}`);
    lines.push("");
    lines.push(divider);
    lines.push("");

    // Sections
    customized.sections.forEach((section) => {
      lines.push(`ARTICLE ${section.number}: ${section.title}`);
      lines.push(thinDivider);
      lines.push("");
      lines.push(section.content);
      lines.push("");

      if (section.subsections) {
        section.subsections.forEach((sub) => {
          lines.push(`   ${sub.number} ${sub.title}`);
          lines.push(`   ${sub.content}`);
          lines.push("");
        });
      }

      if (section.addendums) {
        section.addendums.forEach((add) => {
          lines.push(`   [${add.title}]`);
          lines.push(`   ${add.content}`);
          lines.push("");
        });
      }
    });

    // Notices
    if (customized.notices.length > 0) {
      lines.push("");
      lines.push("LEGAL NOTICES");
      lines.push(divider);
      customized.notices.forEach((notice) => {
        lines.push("");
        lines.push(notice.title);
        lines.push(thinDivider);
        lines.push(notice.content);
        lines.push("");
      });
    }

    // Signature blocks
    lines.push("");
    lines.push("SIGNATURE PAGE");
    lines.push(divider);
    lines.push("");
    lines.push("IN WITNESS WHEREOF, the Parties have executed this Agreement as of the");
    lines.push("Effective Date first written above.");
    lines.push("");

    customized.signatures.forEach((sig) => {
      lines.push("");
      lines.push(sig.title);
      lines.push("");
      sig.fields.forEach((field) => {
        lines.push(`${field}: ____________________________________`);
        lines.push("");
      });
    });

    lines.push("");
    lines.push(divider);
    lines.push("                              END OF DOCUMENT");
    lines.push(divider);

    return lines.join("\n");
  }

  // Generate HTML version with Halogate branding
  generateHTML(template: LegalDocumentTemplate, customizations: Record<string, string>): string {
    const customized = this.applyCustomizations(template, customizations);

    const escapeHtml = (text: string): string => {
      return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/\n/g, "<br>");
    };

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${customized.name} - Halogate</title>
  <style>
    @page { margin: 1in; size: letter; }
    body { 
      font-family: 'Times New Roman', Times, serif; 
      font-size: 11pt; 
      line-height: 1.5; 
      color: #1a1a1a;
      max-width: 8.5in;
      margin: 0 auto;
      padding: 0.5in;
    }
    .header { 
      text-align: center; 
      border-bottom: 3px double #0d4f4f; 
      padding-bottom: 20px; 
      margin-bottom: 30px;
    }
    .logo { 
      font-size: 28pt; 
      font-weight: bold; 
      color: #0d4f4f;
      letter-spacing: 2px;
    }
    .tagline { 
      font-size: 10pt; 
      color: #666; 
      margin-top: 5px;
    }
    .doc-title { 
      font-size: 18pt; 
      font-weight: bold; 
      margin: 20px 0 10px;
      text-transform: uppercase;
    }
    .version { 
      font-size: 9pt; 
      color: #888;
    }
    .article { 
      margin: 25px 0; 
      page-break-inside: avoid;
    }
    .article-title { 
      font-size: 12pt; 
      font-weight: bold; 
      text-transform: uppercase;
      border-bottom: 1px solid #ccc;
      padding-bottom: 5px;
      margin-bottom: 15px;
    }
    .section-content { 
      text-align: justify;
      margin-left: 0;
    }
    .addendum { 
      background: #f9f9f9; 
      border-left: 3px solid #0d4f4f; 
      padding: 15px; 
      margin: 15px 0;
      font-size: 10pt;
    }
    .addendum-title { 
      font-weight: bold; 
      margin-bottom: 10px;
    }
    .notice { 
      margin: 20px 0; 
      padding: 15px; 
      background: #fff8e6; 
      border: 1px solid #e6d5a8;
    }
    .notice-title { 
      font-weight: bold; 
      font-size: 11pt;
      margin-bottom: 10px;
    }
    .signature-page { 
      page-break-before: always; 
      margin-top: 40px;
    }
    .signature-block { 
      margin: 30px 0; 
      padding: 20px;
      border: 1px solid #ddd;
    }
    .signature-party { 
      font-weight: bold; 
      font-size: 12pt;
      margin-bottom: 20px;
    }
    .signature-line { 
      border-bottom: 1px solid #333; 
      margin: 15px 0 5px; 
      width: 300px;
    }
    .signature-label { 
      font-size: 9pt; 
      color: #666;
    }
    .footer { 
      text-align: center; 
      font-size: 8pt; 
      color: #888; 
      margin-top: 50px;
      border-top: 1px solid #ddd;
      padding-top: 20px;
    }
    .confidential { 
      color: #cc0000; 
      font-size: 9pt; 
      text-transform: uppercase;
    }
    @media print {
      body { padding: 0; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">HALOGATE</div>
    <div class="tagline">Enterprise Privacy Compliance Platform</div>
    <div class="doc-title">${escapeHtml(customized.name)}</div>
    <div class="version">Version ${customized.version} | Last Updated: ${customized.lastUpdated}</div>
    <div class="confidential">Confidential - For Authorized Recipients Only</div>
  </div>

  ${customized.sections
    .map(
      (section) => `
    <div class="article">
      <div class="article-title">Article ${section.number}: ${escapeHtml(section.title)}</div>
      <div class="section-content">${escapeHtml(section.content)}</div>
      ${
        section.subsections
          ? section.subsections
              .map(
                (sub) => `
        <div class="section-content" style="margin-left: 20px; margin-top: 10px;">
          <strong>${sub.number} ${escapeHtml(sub.title)}</strong><br>
          ${escapeHtml(sub.content)}
        </div>
      `,
              )
              .join("")
          : ""
      }
      ${
        section.addendums
          ? section.addendums
              .map(
                (add) => `
        <div class="addendum">
          <div class="addendum-title">${escapeHtml(add.title)}</div>
          ${escapeHtml(add.content)}
        </div>
      `,
              )
              .join("")
          : ""
      }
    </div>
  `,
    )
    .join("")}

  ${
    customized.notices.length > 0
      ? `
    <div style="margin-top: 40px;">
      <h2>Legal Notices</h2>
      ${customized.notices
        .map(
          (notice) => `
        <div class="notice">
          <div class="notice-title">${escapeHtml(notice.title)}</div>
          ${escapeHtml(notice.content)}
        </div>
      `,
        )
        .join("")}
    </div>
  `
      : ""
  }

  <div class="signature-page">
    <h2>Signature Page</h2>
    <p>IN WITNESS WHEREOF, the Parties have executed this Agreement as of the Effective Date first written above.</p>
    
    ${customized.signatures
      .map(
        (sig) => `
      <div class="signature-block">
        <div class="signature-party">${escapeHtml(sig.title)}</div>
        ${sig.fields
          .map(
            (field) => `
          <div class="signature-line"></div>
          <div class="signature-label">${escapeHtml(field)}</div>
        `,
          )
          .join("")}
      </div>
    `,
      )
      .join("")}
  </div>

  <div class="footer">
    <p>&copy; ${new Date().getFullYear()} Halogate. All Rights Reserved.</p>
    <p>This document is confidential and intended solely for the named recipient(s).</p>
    <p>Unauthorized reproduction or distribution is prohibited.</p>
  </div>
</body>
</html>`;

    return html;
  }
}

// Singleton instance
export const legalDocumentsService = new LegalDocumentsService();
