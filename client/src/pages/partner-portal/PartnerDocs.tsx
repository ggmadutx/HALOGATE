import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BookOpen,
  Code,
  Settings,
  FileText,
  ExternalLink,
  Search,
  Lightbulb,
  Shield,
  Zap,
  Database,
  Key,
  Webhook,
  Users,
  Clock,
  CheckCircle2,
  ArrowRight,
  Link2,
  Bell,
  Activity,
  Layers,
} from "lucide-react";
import { Link } from "wouter";

interface DocSection {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  href?: string;
  items?: { title: string; href: string }[];
}

const quickLinks: DocSection[] = [
  {
    id: "getting-started",
    title: "Getting Started",
    description: "Quick start guides and platform overview",
    icon: Zap,
    items: [
      { title: "Platform Overview", href: "#overview" },
      { title: "Partner Onboarding Guide", href: "#onboarding" },
      { title: "First Client Submission", href: "#first-client" },
      { title: "Demo Environment Access", href: "#demo-access" },
    ],
  },
  {
    id: "product-guides",
    title: "Product Guides",
    description: "In-depth feature documentation",
    icon: BookOpen,
    items: [
      { title: "Compliance Dashboard", href: "#compliance" },
      { title: "DSAR Management", href: "#dsar" },
      { title: "Consent Orchestration", href: "#consent" },
      { title: "Crypto Shredding", href: "#shredding" },
      { title: "Audit Center", href: "#audit" },
    ],
  },
  {
    id: "security",
    title: "Security & Architecture",
    description: "Multi-tenant isolation and security controls",
    icon: Shield,
    items: [
      { title: "Tenant Isolation Architecture", href: "#isolation" },
      { title: "Key Management System", href: "#kms" },
      { title: "Data Encryption Standards", href: "#encryption" },
      { title: "SOC 2 Compliance", href: "#soc2" },
    ],
  },
  {
    id: "enterprise-integration",
    title: "Enterprise Integration",
    description: "54+ connectors, workflow automation, and controls library",
    icon: Link2,
    items: [
      { title: "Connector Catalog (54+)", href: "#connectors" },
      { title: "Workflow Automation Engine", href: "#workflow-automation" },
      { title: "Controls Library (1,390)", href: "#controls-library" },
      { title: "Custom Integration Setup", href: "#custom-integration" },
    ],
  },
  {
    id: "platform-events",
    title: "Platform Events & Notifications",
    description: "Event system, webhooks, and cross-portal communication",
    icon: Bell,
    items: [
      { title: "Event Bus Architecture", href: "#event-bus" },
      { title: "Webhook Configuration", href: "#webhook-config" },
      { title: "Notification Rules", href: "#notification-rules" },
      { title: "Cross-Portal Events", href: "#cross-portal" },
    ],
  },
  {
    id: "health-monitoring",
    title: "Health Monitoring",
    description: "Tenant health dashboards and operational metrics",
    icon: Activity,
    items: [
      { title: "Health Dashboard Overview", href: "#health-dashboard" },
      { title: "Operational Metrics", href: "#operational-metrics" },
      { title: "Alerting Configuration", href: "#alerting" },
      { title: "Performance Monitoring", href: "#performance" },
    ],
  },
];

const apiReference: DocSection[] = [
  {
    id: "api-overview",
    title: "API Overview",
    description: "Authentication, rate limits, and conventions",
    icon: Code,
    href: "/api-documentation",
  },
  {
    id: "api-endpoints",
    title: "API Endpoints",
    description: "Complete endpoint reference documentation",
    icon: Database,
    items: [
      { title: "Data Inventory API", href: "#data-inventory-api" },
      { title: "DSAR API", href: "#dsar-api" },
      { title: "Consent API", href: "#consent-api" },
      { title: "Audit Log API", href: "#audit-api" },
      { title: "Compliance Status API", href: "#compliance-api" },
    ],
  },
  {
    id: "authentication",
    title: "Authentication",
    description: "API keys and OAuth 2.0 setup",
    icon: Key,
    href: "/api-keys",
  },
  {
    id: "webhooks",
    title: "Webhooks",
    description: "Event notifications and callbacks",
    icon: Webhook,
    href: "/webhooks",
  },
];

const integrationGuides: DocSection[] = [
  {
    id: "sso-integration",
    title: "SSO Integration",
    description: "SAML 2.0 and OIDC configuration",
    icon: Users,
    items: [
      { title: "SAML Setup Guide", href: "#saml" },
      { title: "OIDC Configuration", href: "#oidc" },
      { title: "Azure AD Integration", href: "#azure-ad" },
      { title: "Okta Integration", href: "#okta" },
    ],
  },
  {
    id: "data-connectors",
    title: "Data Connectors",
    description: "Connect external data sources",
    icon: Database,
    items: [
      { title: "Database Connectors", href: "#db-connectors" },
      { title: "Cloud Storage Integration", href: "#cloud-storage" },
      { title: "SaaS Integrations", href: "#saas" },
      { title: "Custom Connectors", href: "#custom" },
    ],
  },
  {
    id: "automation",
    title: "Automation Setup",
    description: "Configure automated workflows",
    icon: Settings,
    items: [
      { title: "Workflow Automation", href: "#workflows" },
      { title: "Scheduled Tasks", href: "#scheduled" },
      { title: "Event Triggers", href: "#triggers" },
      { title: "Custom Automations", href: "#custom-auto" },
    ],
  },
];

const bestPractices = [
  {
    id: "bp-001",
    title: "Client Implementation Checklist",
    description: "Step-by-step guide for successful client deployments",
    readTime: "15 min",
    icon: CheckCircle2,
    content: `CLIENT IMPLEMENTATION CHECKLIST
Halogate Partner Best Practice Guide

─────────────────────────────────────
PHASE 1 — PRE-DEPLOYMENT (Days 1–3)
─────────────────────────────────────

□ Kickoff call completed with primary client contact
□ Org profile created: company name, industry, size, HQ
□ Subscription tier confirmed (Essentials / Professional / Business / Enterprise)
□ Billing account set up with payment terms agreed
□ Identify stakeholder roles: DPO, Legal, IT Lead, Compliance Owner
□ Map applicable regulations (GDPR, CCPA, HIPAA, SOC 2, etc.)
□ Confirm data residency requirements (US, EU, APAC)
□ Single Sign-On (SSO) provider identified (Okta, Azure AD, Google)
□ Confirm if blockchain track is required (Travel Rule, DeFi, NFT)
□ Internal training session scheduled for client team

─────────────────────────────────────
PHASE 2 — PLATFORM SETUP (Days 4–10)
─────────────────────────────────────

□ Organization workspace provisioned and accessible
□ SSO / identity provider configured and tested
□ User roles assigned: Admin, Compliance Manager, Auditor, Read-Only
□ MFA enabled on all admin accounts
□ Regulation frameworks activated and scoped to business units
□ Data inventory initial mapping completed
□ DSAR workflow configured: intake form, SLA timers, response templates
□ Consent preference center branding applied (logo, colors, domain)
□ Cookie banner deployed on client website (snippet tested)
□ Privacy policy auto-generation reviewed and published

─────────────────────────────────────
PHASE 3 — INTEGRATIONS (Days 7–14)
─────────────────────────────────────

□ CRM connector configured (Salesforce / HubSpot / other)
□ HR system connector configured (Workday / BambooHR / other)
□ Cloud storage connector configured (S3 / GCS / Azure Blob)
□ SaaS vendor catalog populated (minimum 10 vendors)
□ Webhook notifications configured for DSAR events
□ API key issued to client IT team for custom integrations
□ Data flow diagram reviewed and approved by client DPO

─────────────────────────────────────
PHASE 4 — GO-LIVE VALIDATION (Day 14–21)
─────────────────────────────────────

□ Test DSAR submitted and completed end-to-end
□ Consent opt-out tested across all active channels
□ Audit log reviewed — no unexpected entries
□ Risk register reviewed with client compliance owner
□ Evidence automation scheduled (SOC 2 / ISO 27001 / HIPAA)
□ Health score baseline established
□ Alert thresholds set for critical findings
□ Client admin trained on dashboard and reporting

─────────────────────────────────────
PHASE 5 — HANDOVER & ONGOING
─────────────────────────────────────

□ Implementation summary report delivered to client
□ Recurring QBR cadence established (quarterly recommended)
□ Escalation path documented (Tier 1: you → Tier 2: partners@halogate.io)
□ Client added to renewal tracking in your partner portal
□ Health monitoring dashboard shared with client stakeholders

Questions? Contact your Halogate account manager at partners@halogate.io`,
  },
  {
    id: "bp-002",
    title: "Security Configuration Best Practices",
    description: "Recommended security settings for enterprise clients",
    readTime: "10 min",
    icon: Shield,
    content: `SECURITY CONFIGURATION BEST PRACTICES
Halogate Partner Best Practice Guide

─────────────────────────────────────
IDENTITY & ACCESS MANAGEMENT
─────────────────────────────────────

1. Enforce MFA on all user accounts — not just admins
 → Platform setting: Organization → Security → Require MFA

2. Configure SSO with your client's identity provider
 → Supported: Okta, Azure AD, Google Workspace, SAML 2.0
 → Disable password login once SSO is stable

3. Apply least-privilege role assignment
 → Admin: only the primary compliance owner
 → Compliance Manager: day-to-day operations
 → Auditor: read-only access to audit logs and evidence
 → Read-Only: reporting stakeholders only

4. Review and prune user access quarterly
 → Enable automated access review reminders in platform

─────────────────────────────────────
SESSION & API SECURITY
─────────────────────────────────────

5. Set session timeout to 60 minutes for standard users, 30 minutes for admins

6. API keys: rotate every 90 days — schedule in calendar immediately after issuance

7. Scope API keys to minimum required endpoints — never issue full-access keys to third parties

8. Enable IP allowlisting for admin API access if client has a static egress IP

─────────────────────────────────────
DATA PROTECTION
─────────────────────────────────────

9. Enable crypto shredding for all personal data categories at rest
 → Ensures GDPR Article 17 erasure is mathematically irreversible

10. Confirm data residency is set to the correct region before any data is ingested
 → Cannot be changed post-ingestion without re-provisioning

11. Audit log retention: set to minimum 7 years for regulated industries (HIPAA, PCI)

12. Enable immutable audit log anchoring (blockchain-backed) for SOC 2 and ISO 27001 clients

─────────────────────────────────────
INCIDENT RESPONSE
─────────────────────────────────────

13. Configure breach notification SLA alerts (72-hour GDPR requirement)
 → Platform: Incidents → Notification Settings → Regulatory SLA

14. Define and document internal escalation contacts in the platform's incident hub

15. Test a simulated incident response drill within the first 30 days of go-live

─────────────────────────────────────
ONGOING
─────────────────────────────────────

16. Subscribe to Halogate security advisories: partners@halogate.io (request to be added)
17. Review security findings in the risk register monthly
18. Run the platform's security health check before each QBR`,
  },
  {
    id: "bp-003",
    title: "Performance Optimization Guide",
    description: "Tips for optimizing platform performance at scale",
    readTime: "12 min",
    icon: Zap,
    content: `PERFORMANCE OPTIMIZATION GUIDE
Halogate Partner Best Practice Guide

─────────────────────────────────────
DSAR PROCESSING AT SCALE
─────────────────────────────────────

Issue: DSAR response times degrade when > 500 active requests are open

Fixes:
• Enable automated data discovery — reduces manual lookup time by ~80%
• Configure connector-level data mapping before first DSAR arrives
• Use response templates for common request types (access, erasure, portability)
• Set automated SLA reminders at 30 / 15 / 5 days before deadline
• Archive completed DSARs after 90 days to reduce active queue size

─────────────────────────────────────
INTEGRATION PERFORMANCE
─────────────────────────────────────

Issue: Connector sync delays or timeout errors during large data scans

Fixes:
• Schedule heavy connector syncs during off-peak hours (11pm–5am local time)
• Enable incremental sync mode instead of full re-scan where available
• Limit initial data inventory to 50 data stores — expand incrementally
• For Salesforce/HubSpot: use the Halogate managed package (not REST API) for 3x speed improvement
• If using webhook events: ensure client's firewall allows inbound from halogate.io/24

─────────────────────────────────────
REPORT GENERATION
─────────────────────────────────────

Issue: Compliance reports (SOC 2 readiness, GDPR gap analysis) take > 5 minutes to generate

Fixes:
• Pre-populate the evidence library before running the first report
• Enable evidence automation scheduling — don't wait for ad-hoc runs
• Use the incremental report mode for recurring monthly reports
• Export reports as PDF (not JSON) for faster client delivery

─────────────────────────────────────
USER EXPERIENCE
─────────────────────────────────────

• Dashboards load fastest when date range is limited to current quarter
• For large organizations: scope the compliance dashboard to one business unit at a time
• Recommend clients use Chrome or Edge — Safari has known latency with large evidence tables
• Enable browser caching — advise IT to not block halogate.io in proxy rules

─────────────────────────────────────
SCALING THRESHOLDS (by tier)
─────────────────────────────────────

Essentials: 1 framework, 1 entity — no scaling concerns
Professional: Up to 3 frameworks — schedule evidence automation weekly
Business: Up to 10 frameworks — use dedicated evidence automation scheduler
Enterprise: Unlimited — dedicated infrastructure, contact partners@halogate.io for tuning

─────────────────────────────────────
WHEN TO ESCALATE
─────────────────────────────────────

If client experiences persistent latency > 10 seconds on any dashboard:
→ Escalate to partners@halogate.io with tenant ID and browser HAR file`,
  },
  {
    id: "bp-004",
    title: "Compliance Workflow Design",
    description: "Building effective compliance automation workflows",
    readTime: "20 min",
    icon: Settings,
    content: `COMPLIANCE WORKFLOW DESIGN
Halogate Partner Best Practice Guide

─────────────────────────────────────
CORE PRINCIPLE
─────────────────────────────────────

Effective compliance on Halogate is not about checking boxes — it is about automating
the continuous evidence of due diligence so that audits become a non-event.

─────────────────────────────────────
WORKFLOW 1: CONTINUOUS EVIDENCE COLLECTION
─────────────────────────────────────

Purpose: Ensure SOC 2 / ISO 27001 / HIPAA evidence is collected automatically

Setup steps:
1. Navigate to Compliance → Evidence Automation
2. Map each control to an evidence source (policy doc, screenshot, API log, connector data)
3. Set collection frequency:
 - Policy reviews: quarterly
 - Access reviews: monthly
 - Security scans: weekly
 - Audit logs: continuous
4. Enable evidence anchoring to immutable ledger (blockchain-backed)
5. Set alert if evidence gap detected > 7 days

─────────────────────────────────────
WORKFLOW 2: DSAR END-TO-END AUTOMATION
─────────────────────────────────────

Purpose: Handle data subject requests within regulatory deadlines without manual work

Setup steps:
1. Deploy intake form (embed on client website or privacy portal)
2. Configure identity verification step (email verification minimum)
3. Map data stores to automated lookup:
 - CRM (Salesforce, HubSpot)
 - HR system (Workday, BambooHR)
 - Cloud storage (S3, GCS)
 - Databases (connected via API)
4. Set SLA timer: 30 days (GDPR) / 45 days (CCPA) / custom
5. Configure response template for each request type:
 - Access request → PDF data package
 - Erasure request → confirmation letter + crypto shred confirmation
 - Portability request → machine-readable export (JSON)
6. Enable automated SLA reminders to assigned compliance manager
7. Archive completed requests with audit trail preserved

─────────────────────────────────────
WORKFLOW 3: VENDOR RISK MANAGEMENT
─────────────────────────────────────

Purpose: Maintain a live view of third-party data sharing risk

Setup steps:
1. Populate vendor catalog (minimum: all vendors who touch personal data)
2. Classify each vendor: Processor / Controller / Sub-processor
3. Assign risk tier: Critical / High / Medium / Low
4. Enable DPA tracking — flag vendors without signed DPAs
5. Set quarterly re-assessment reminders for Critical and High vendors
6. Configure alert if vendor's security certification expires (ISO 27001, SOC 2)

─────────────────────────────────────
WORKFLOW 4: BREACH RESPONSE
─────────────────────────────────────

Purpose: Meet 72-hour GDPR notification requirement without scrambling

Setup steps:
1. Configure breach detection triggers (anomaly alerts, connector change events)
2. Pre-populate the incident response team in Incidents → Contacts
3. Set automated 72-hour countdown timer on incident creation
4. Prepare pre-written notification templates for:
 - Internal stakeholders
 - Supervisory authority (DPA)
 - Affected data subjects
5. Test workflow with a simulated low-severity incident within 30 days of go-live

─────────────────────────────────────
COMMON MISTAKES TO AVOID
─────────────────────────────────────

✗ Running compliance as a point-in-time exercise instead of continuously
✗ Assigning all compliance tasks to one person — creates bottleneck
✗ Not mapping data stores before go-live — DSAR automation will be incomplete
✗ Skipping evidence scheduling — leads to empty evidence requests at audit time
✗ Not reviewing the risk register with the client monthly

─────────────────────────────────────
QUESTIONS?
─────────────────────────────────────

Contact partners@halogate.io for workflow design consultations.
Enterprise clients can request a dedicated compliance architect session.`,
  },
  {
    id: "bp-005",
    title: "Enterprise Integration Patterns",
    description: "Best practices for configuring connectors and data flows",
    readTime: "18 min",
    icon: Link2,
    content: `ENTERPRISE INTEGRATION PATTERNS
Halogate Partner Best Practice Guide

─────────────────────────────────────
OVERVIEW
─────────────────────────────────────

Halogate supports 54+ enterprise connectors. This guide covers the most common
patterns for connecting client data sources to the platform reliably.

─────────────────────────────────────
PATTERN 1: CRM INTEGRATION (Salesforce / HubSpot)
─────────────────────────────────────

Use case: Map customer personal data fields to DSAR lookup and consent records

Recommended approach:
• Use the Halogate managed package (Salesforce AppExchange) — not REST API
• Map these minimum fields: contact ID, email, phone, country, consent status
• Enable bidirectional sync for consent changes (Halogate → CRM and CRM → Halogate)
• Set sync frequency: every 4 hours for standard, real-time webhook for enterprise

Common issues:
• Custom fields not syncing: map manually in Connector Settings → Field Mapping
• Duplicate records: enable deduplication on email field before first sync
• API rate limits: schedule syncs in off-peak windows (6pm–6am local)

─────────────────────────────────────
PATTERN 2: CLOUD STORAGE (AWS S3 / Azure Blob / GCS)
─────────────────────────────────────

Use case: Discover and classify personal data in unstructured storage

Recommended approach:
• Create a read-only IAM role scoped to target buckets — never use admin credentials
• Start with a sample scan (10% of files) before full discovery
• Enable PII classification: name, email, SSN, credit card, passport, health data
• Set retention policy alerts aligned to client's data retention schedule
• For multi-region: configure separate connectors per region for compliance scoping

Security note: Halogate never modifies or copies data — it indexes metadata and
classification labels only. No data leaves the client's cloud environment.

─────────────────────────────────────
PATTERN 3: HR SYSTEMS (Workday / BambooHR / ADP)
─────────────────────────────────────

Use case: Employee data subject rights, HR data inventory

Recommended approach:
• Connect HR system as a separate data store with "Employee Data" classification
• Map: employee ID, name, email, department, location, employment status
• Enable automated employee offboarding DSAR trigger on termination event
• Configure access scoping: HR data visible to HR Admin role only

─────────────────────────────────────
PATTERN 4: CUSTOM API INTEGRATION
─────────────────────────────────────

Use case: Connect proprietary databases or internal apps

Recommended approach:
• Use the Halogate REST API with a scoped API key
• Implement the /data-map endpoint to register custom data stores
• Implement the /consent endpoint to push consent changes to Halogate
• Implement the /dsar/lookup webhook to receive DSAR lookup requests

Rate limits:
• Essentials/Professional: 100 req/min
• Business: 500 req/min
• Enterprise: unlimited (dedicated infrastructure)

─────────────────────────────────────
PATTERN 5: SIEM / LOG INTEGRATION
─────────────────────────────────────

Use case: Feed Halogate audit events into client's security operations center

Recommended approach:
• Enable Audit Log Streaming in Platform Settings → Integrations → SIEM
• Supported: Splunk, Elastic/ELK, Datadog, Azure Sentinel, Sumo Logic
• Format: JSON over HTTPS webhook or S3 event destination
• Events to subscribe: login, data access, DSAR status changes, policy changes, incident creation

─────────────────────────────────────
INTEGRATION CHECKLIST
─────────────────────────────────────

□ All connectors use least-privilege credentials
□ API keys scoped and documented
□ Sync schedules set and tested
□ Error notifications configured (alert on sync failure)
□ Data flow diagram updated with each new connector
□ DPA confirmed for each new vendor/data source

Questions? Contact partners@halogate.io`,
  },
  {
    id: "bp-006",
    title: "Health Monitoring Setup Guide",
    description: "Configure alerts and dashboards for proactive client support",
    readTime: "12 min",
    icon: Activity,
    content: `HEALTH MONITORING SETUP GUIDE
Halogate Partner Best Practice Guide

─────────────────────────────────────
WHY HEALTH MONITORING MATTERS
─────────────────────────────────────

As a reseller partner, you own Tier 1 client support. The health monitoring dashboard
gives you a live view of every client's compliance posture so you can identify issues
before the client does — protecting both your relationship and their risk profile.

─────────────────────────────────────
STEP 1: ACCESS THE HEALTH DASHBOARD
─────────────────────────────────────

Partner Portal → Client Health → Select client

You will see:
• Overall health score (0–100)
• Framework-level scores (SOC 2, GDPR, HIPAA, etc.)
• Open findings by severity (Critical / High / Medium / Low)
• Controls implemented vs. total required
• Policy status (Active / Expired / Draft)
• Alert activity this month
• Connector sync status

─────────────────────────────────────
STEP 2: CONFIGURE THRESHOLD ALERTS
─────────────────────────────────────

Recommended thresholds (adjust based on client risk tolerance):

Critical alerts (immediate action):
• Any Critical finding opened
• Health score drops > 10 points in 7 days
• DSAR approaching SLA deadline (< 5 days remaining)
• Connector sync failure > 24 hours
• Breach/incident created

Warning alerts (action within 48 hours):
• Health score below 70
• High finding count > 5
• Any policy expired
• Evidence gap > 7 days

Informational (weekly digest):
• New vendor added to catalog
• User permission changes
• Policy approaching renewal

─────────────────────────────────────
STEP 3: SET UP MONTHLY REPORTS
─────────────────────────────────────

Configure automated monthly health reports to be sent to:
1. Your partner account (for your portfolio view)
2. Client's DPO / compliance owner (direct delivery)

Include in monthly report:
□ Health score trend (3-month comparison)
□ Open findings and remediation status
□ DSAR volume and completion rate
□ Controls progress toward compliance target
□ Upcoming renewal / re-certification dates

─────────────────────────────────────
STEP 4: PROACTIVE CLIENT COMMUNICATION
─────────────────────────────────────

Use the health dashboard as a QBR agenda:
• Start with overall score and trend
• Review top 3 open findings and remediation plans
• Confirm upcoming audit or certification dates
• Upsell opportunity: if client is approaching framework limits → Professional/Business upgrade

─────────────────────────────────────
ESCALATION TRIGGERS
─────────────────────────────────────

Escalate to partners@halogate.io when:
• Critical finding cannot be remediated within 24 hours
• Connector sync failure persists > 48 hours after troubleshooting
• Client reports data accuracy issues in their inventory
• Health score below 50 with no clear remediation path
• Any active data breach or regulatory inquiry

Include in escalation: Tenant ID, finding description, steps already taken.`,
  },
];

type BestPractice = (typeof bestPractices)[0];

const DOC_TOAST = {
  title: "Document Opened",
  description: "Full documentation will be available for download. Check back for updates.",
} as const;

export default function PartnerDocs() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [articleOpen, setArticleOpen] = useState(false);
  const [readingArticle, setReadingArticle] = useState<BestPractice | null>(null);
  const [selectedDocItem, setSelectedDocItem] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-docs-title">
            {" "}
            Product Documentation
          </h1>{" "}
          <p className="text-muted-foreground">Technical guides, API reference, and best</p>{" "}
        </div>{" "}
      </div>{" "}
      <div className="relative max-w-2xl">
        {" "}
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />{" "}
        <Input
          placeholder="Search documentation..."
          className="pl-10 h-12 text-lg"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          data-testid="input-search-docs"
        />{" "}
      </div>{" "}
      <Tabs defaultValue="guides" className="space-y-4">
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="guides" data-testid="tab-guides">
            {" "}
            <BookOpen className="h-4 w-4 mr-2" /> Guides
          </TabsTrigger>{" "}
          <TabsTrigger value="api" data-testid="tab-api">
            {" "}
            <Code className="h-4 w-4 mr-2" /> API Reference
          </TabsTrigger>{" "}
          <TabsTrigger value="integrations" data-testid="tab-integrations">
            {" "}
            <Settings className="h-4 w-4 mr-2" /> Integrations
          </TabsTrigger>{" "}
          <TabsTrigger value="best-practices" data-testid="tab-best-practices">
            {" "}
            <Lightbulb className="h-4 w-4 mr-2" /> Best Practices
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="guides" className="space-y-4">
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {" "}
            {quickLinks.map((section) => (
              <Card key={section.id} data-testid={`card-${section.id}`}>
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <div className="p-2 rounded-lg bg-primary/10">
                      {" "}
                      <section.icon className="h-5 w-5 text-primary" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <CardTitle className="text-lg">{section.title}</CardTitle>{" "}
                      <CardDescription className="text-xs">
                        {section.description}
                      </CardDescription>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <ul className="space-y-2">
                    {" "}
                    {section.items?.map((item) => (
                      <li key={item.href}>
                        {" "}
                        <Button
                          variant="ghost"
                          className="w-full justify-start text-sm"
                          onClick={() => {
                            setSelectedDocItem(item.href);
                            toast({
                              title: item.title,
                              description: "Full documentation is being finalized",
                            });
                          }}
                          data-testid={`link-${item.href.replace("#", "")}`}
                        >
                          {" "}
                          <FileText
                            className={`h-4 w-4 mr-2 ${selectedDocItem === item.href ? "text-primary" : "text-muted-foreground"}`}
                          />{" "}
                          {item.title}
                        </Button>{" "}
                      </li>
                    ))}
                  </ul>{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="api" className="space-y-4">
          {" "}
          <Card data-testid="card-api-quick-start">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Zap className="h-5 w-5 text-primary" /> API Quick Start
              </CardTitle>{" "}
              <CardDescription>Get started with the Halogate API in minutes</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="p-4 rounded-lg bg-muted/50 font-mono text-sm">
                {" "}
                <p className="text-muted-foreground mb-2"># Install the SDK</p>{" "}
                <p>npm install @halogate/sdk</p>{" "}
                <p className="text-muted-foreground mt-4 mb-2"># Initialize the client</p>{" "}
                <p>{`import { Halogate } from '@halogate/sdk';`}</p>{" "}
                <p>{`const client = new Halogate({ apiKey: 'your-api-key' });`}</p>{" "}
              </div>{" "}
              <div className="flex gap-2">
                {" "}
                <Button asChild data-testid="button-view-full-docs">
                  <Link href="/partners/docs">
                    {" "}
                    View Full Documentation
                    <ExternalLink className="h-4 w-4 ml-2" />{" "}
                  </Link>
                </Button>{" "}
                <Button asChild variant="outline" data-testid="button-sdk-examples">
                  <Link href="/partners/docs"> SDK Examples</Link>
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {" "}
            {apiReference.map((section) => (
              <Card key={section.id} data-testid={`card-${section.id}`}>
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <div className="p-2 rounded-lg bg-primary/10">
                      {" "}
                      <section.icon className="h-5 w-5 text-primary" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <CardTitle className="text-lg">{section.title}</CardTitle>{" "}
                      <CardDescription className="text-xs">
                        {section.description}
                      </CardDescription>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  {section.href ? (
                    <Button
                      asChild
                      variant="outline"
                      className="w-full"
                      data-testid={`button-${section.id}`}
                    >
                      <Link href={section.href}>
                        {" "}
                        Open Documentation
                        <ArrowRight className="h-4 w-4 ml-2" />{" "}
                      </Link>
                    </Button>
                  ) : (
                    <ul className="space-y-2">
                      {" "}
                      {section.items?.map((item) => (
                        <li key={item.href}>
                          {" "}
                          <Button
                            variant="ghost"
                            className="w-full justify-start text-sm"
                            onClick={() => {
                              setSelectedDocItem(item.href);
                              toast({
                                title: item.title,
                                description: "API documentation is being finalized",
                              });
                            }}
                            data-testid={`link-${item.href.replace("#", "")}`}
                          >
                            {" "}
                            <Code
                              className={`h-4 w-4 mr-2 ${selectedDocItem === item.href ? "text-primary" : "text-muted-foreground"}`}
                            />{" "}
                            {item.title}
                          </Button>{" "}
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>{" "}
              </Card>
            ))}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="integrations" className="space-y-4">
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {" "}
            {integrationGuides.map((section) => (
              <Card key={section.id} data-testid={`card-${section.id}`}>
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <div className="p-2 rounded-lg bg-primary/10">
                      {" "}
                      <section.icon className="h-5 w-5 text-primary" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <CardTitle className="text-lg">{section.title}</CardTitle>{" "}
                      <CardDescription className="text-xs">
                        {section.description}
                      </CardDescription>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <ul className="space-y-2">
                    {" "}
                    {section.items?.map((item) => (
                      <li key={item.href}>
                        {" "}
                        <Button
                          variant="ghost"
                          className="w-full justify-start text-sm"
                          onClick={() => {
                            setSelectedDocItem(item.href);
                            toast({
                              title: item.title,
                              description: "Full documentation is being finalized",
                            });
                          }}
                          data-testid={`link-${item.href.replace("#", "")}`}
                        >
                          {" "}
                          <FileText
                            className={`h-4 w-4 mr-2 ${selectedDocItem === item.href ? "text-primary" : "text-muted-foreground"}`}
                          />{" "}
                          {item.title}
                        </Button>{" "}
                      </li>
                    ))}
                  </ul>{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </div>{" "}
          <Card data-testid="card-integration-hub">
            {" "}
            <CardContent className="p-6">
              {" "}
              <div className="flex items-center justify-between gap-4 flex-wrap">
                {" "}
                <div className="flex items-center gap-4">
                  {" "}
                  <div className="p-3 rounded-lg bg-primary/10">
                    {" "}
                    <Settings className="h-6 w-6 text-primary" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <h3 className="font-semibold">Integration Hub</h3>{" "}
                    <p className="text-sm text-muted-foreground">
                      {" "}
                      Explore all available integrations and connectors
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <Button asChild data-testid="button-explore-integrations">
                  <Link href="/partners/resources">
                    {" "}
                    Explore Integrations
                    <ArrowRight className="h-4 w-4 ml-2" />{" "}
                  </Link>
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="best-practices" className="space-y-4">
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {" "}
            {bestPractices.map((practice) => (
              <Card key={practice.id} className="hover-elevate" data-testid={`card-${practice.id}`}>
                {" "}
                <CardContent className="p-6">
                  {" "}
                  <div className="flex items-start gap-4">
                    {" "}
                    <div className="p-2 rounded-lg bg-primary/10">
                      {" "}
                      <practice.icon className="h-5 w-5 text-primary" />{" "}
                    </div>{" "}
                    <div className="flex-1">
                      {" "}
                      <h3 className="font-semibold mb-1">{practice.title}</h3>{" "}
                      <p className="text-sm text-muted-foreground mb-3"> {practice.description}</p>{" "}
                      <div className="flex items-center justify-between">
                        {" "}
                        <Badge variant="outline" className="text-xs">
                          {" "}
                          <Clock className="h-3 w-3 mr-1" /> {practice.readTime}
                        </Badge>{" "}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setReadingArticle(practice);
                            setArticleOpen(true);
                          }}
                          data-testid={`button-read-${practice.id}`}
                        >
                          {" "}
                          Read Article
                          <ArrowRight className="h-4 w-4 ml-1" />{" "}
                        </Button>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </div>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Card data-testid="card-support">
        {" "}
        <CardContent className="p-6">
          {" "}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            {" "}
            <div className="flex items-center gap-4">
              {" "}
              <div className="p-3 rounded-lg bg-amber-500/10">
                {" "}
                <Lightbulb className="h-6 w-6 text-amber-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <h3 className="font-semibold">Need Help?</h3>{" "}
                <p className="text-sm text-muted-foreground">
                  Contact partner support or submit a
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex gap-2">
              {" "}
              <Button asChild variant="outline" data-testid="button-contact-support">
                <Link href="/partners/escalations"> Contact Support</Link>
              </Button>{" "}
              <Button asChild data-testid="button-ask-question">
                <Link href="/partners/escalations"> Ask a Question</Link>
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog open={articleOpen} onOpenChange={setArticleOpen}>
        {" "}
        <DialogContent className="max-w-3xl">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>{readingArticle?.title}</DialogTitle>{" "}
            <DialogDescription>{readingArticle?.readTime} read</DialogDescription>{" "}
          </DialogHeader>{" "}
          <ScrollArea className="h-[65vh] rounded-md border p-4">
            {" "}
            <pre className="text-sm whitespace-pre-wrap font-mono text-muted-foreground leading-relaxed">
              {" "}
              {readingArticle?.content}
            </pre>{" "}
          </ScrollArea>{" "}
          <div className="flex justify-end pt-2">
            {" "}
            <Button variant="outline" onClick={() => setArticleOpen(false)}>
              Close
            </Button>{" "}
          </div>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
