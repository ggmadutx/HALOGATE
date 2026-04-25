import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  FileText,
  Presentation,
  FolderOpen,
  ImageIcon,
  BarChart3,
  Calculator,
  Monitor,
  Shield,
  FileCheck,
  Mail,
  Share2,
  BookOpen,
  Video,
  Users,
  Award,
  Calendar,
  Megaphone,
  Download,
  ExternalLink,
  ArrowRight,
  Code,
  Wrench,
} from "lucide-react";
import { Link } from "wouter";

interface ResourceItem {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  fileType?: string;
  actionLabel: string;
  actionType: "download" | "link" | "request" | "apply";
  href?: string;
  downloadContent?: string;
}

const marketingMaterials: ResourceItem[] = [
  {
    id: "product-overview",
    title: "Halogate Product Overview",
    description: "overview of Halogate's blockchain privacy compliance platform and",
    icon: FileText,
    fileType: "TXT",
    actionLabel: "Download",
    actionType: "download",
    downloadContent: `HALOGATE — PRODUCT OVERVIEW
The Compliance Operating System for Digital Asset Service Providers

─────────────────────────────────────
WHAT IS HALOGATE?
─────────────────────────────────────

Halogate is the compliance operating system for digital asset service providers expanding
across jurisdictions. We map regulatory requirements across Africa, the EU, and the US
into a single automated compliance program — replacing spreadsheets, consultants, and
patchwork legal advice with a continuous, evidence-anchored compliance engine.

Organizations use Halogate to:
• Obtain and maintain CASP authorization under MiCA (EU)
• Navigate licensing requirements across Nigeria, South Africa, Kenya, and Mauritius
• Implement FATF Travel Rule compliance across VASP jurisdictions
• Generate immutable, blockchain-anchored audit evidence for regulators
• Automate DSAR processing (GDPR, NDPA, POPIA, CCPA, HIPAA)
• Map compliance across jurisdictions — quantify what transfers and what must be built
• Run continuous control monitoring so auditors arrive to a ready program, not a scramble

─────────────────────────────────────
PLATFORM TIERS
─────────────────────────────────────

Essentials $20,000/yr 1 framework, 1 entity — full automation, single scope
Professional $54,000/yr 3 frameworks, multi-entity, AI-assisted compliance
Business $108,000/yr 10 frameworks, autonomous evidence, advanced AI
Enterprise $216,000+/yr Unlimited, predictive analytics, dedicated support

Digital Asset Track:
Protocol $75,000/yr Travel Rule, AML screening, CASP compliance
Exchange $150,000/yr Multi-chain, cross-border reporting, MiCA full suite
Global $300,000+/yr Global digital asset operations, ZK proof privacy

─────────────────────────────────────
KEY CAPABILITIES
─────────────────────────────────────

CASP / VASP LICENSING
• MiCA CASP authorization readiness and pre-filing gap analysis
• African VASP licensing tracker (Nigeria, South Africa, Kenya, Mauritius)
• Cross-border corridor intelligence — quantified control transfer rates
• Jurisdiction-specific readiness scores with regulator-grade evidence packages

DIGITAL ASSET COMPLIANCE
• FATF Travel Rule compliance (IVMS 101 formatting, VASP directory)
• Digital asset transaction record-keeping (MiCA Art. 68–76)
• AML/KYC policy automation for digital asset service providers
• Stablecoin reserve attestation and proof-of-reserve documentation

COMPLIANCE AUTOMATION
• 1,390-control library across MiCA, DORA, GDPR, NDPA, POPIA, SOC 2, ISO 27001, and more
• Automated evidence collection and scheduling
• Blockchain-anchored immutable audit trail
• Gap analysis and remediation tracking

DATA SUBJECT RIGHTS
• Automated DSAR intake, identity verification, data lookup, and response delivery
• Supports: access, erasure, portability, restriction, objection
• SLA tracking with regulatory deadline enforcement (72-hour / 30-day / 45-day)

─────────────────────────────────────
CONTACT
─────────────────────────────────────

Partner inquiries: partners@halogate.io
Website: halogate.io`,
  },
  {
    id: "sales-deck",
    title: "Partner Sales Deck",
    description: "Ready-to-use presentation deck for client meetings and sales",
    icon: Presentation,
    fileType: "PPTX",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "case-studies",
    title: "Customer Case Studies",
    description: "Success stories and implementation examples from enterprise clients",
    icon: FolderOpen,
    fileType: "PDF",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "brand-assets",
    title: "Logo & Brand Assets",
    description: "Official Halogate logos, icons, and brand guidelines for",
    icon: ImageIcon,
    fileType: "ZIP",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "screenshots",
    title: "Product Screenshots",
    description: "High-resolution screenshots of key platform features and dashboards",
    icon: Monitor,
    fileType: "ZIP",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "competitive-guide",
    title: "Competitive Comparison Guide",
    description: "Detailed comparison of Halogate vs",
    icon: BarChart3,
    fileType: "TXT",
    actionLabel: "Download",
    actionType: "download",
    downloadContent: `HALOGATE COMPETITIVE COMPARISON GUIDE
Partner Reference — Confidential

─────────────────────────────────────
PRIMARY COMPETITION: THE STATUS QUO
─────────────────────────────────────

For most digital asset service providers in Africa and emerging markets, the real
competition is not another software vendor. It is:
• Excel spreadsheets and Word documents
• A junior lawyer updating a compliance tracker manually
• WhatsApp threads with consultants for each regulatory question
• A law firm charging $300-500/hr to produce compliance artifacts one at a time

This is a $0 budget "solution" that fails the moment a regulator walks in.

HOW TO WIN THIS CONVERSATION:
"What happens when the FSCA or the NDPC shows up for an inspection? What do you
hand them? Halogate generates a regulator-ready evidence package in minutes — with
a blockchain-anchored audit trail that proves nothing was changed after the fact.
That's not something Excel can produce."

Key proof point: One successful FSCA inspection using a Halogate-generated evidence
package is worth more than any feature comparison. Ask your prospect: what does
your current compliance output actually look like?

─────────────────────────────────────
HALOGATE VS. LOCAL LAW FIRMS & CONSULTANTS
─────────────────────────────────────

Common scenario: Prospect is paying a law firm or boutique consultancy $15,000–
$50,000 to produce compliance documentation for a single licensing application.

Law firm / consultant weaknesses:
• One-time deliverable — no ongoing monitoring or evidence automation
• Hourly billing for every regulatory update or question
• No continuous control testing — compliance degrades the moment they leave
• Output is a PDF in a folder, not a live, auditable compliance program

Halogate advantages:
✓ $20,000/yr Essentials replaces a significant portion of recurring legal spend
✓ Continuous evidence collection — compliance posture doesn't decay
✓ Regulatory updates automatically mapped to your program
✓ Regulator-ready evidence packages on demand, not on a billing cycle

Best positioning: "Your law firm builds you a compliance document. Halogate builds
you a compliance program — one that keeps working after the lawyers leave."

─────────────────────────────────────
HALOGATE VS. TRADITIONAL ENTERPRISE GRC VENDORS
─────────────────────────────────────

(OneTrust, Securiti, Osano — relevant for EU/US enterprise deals)

These vendors target large enterprises with established compliance teams. They have
no material presence in African CASP/VASP licensing, no MiCA depth, and no
understanding of cross-border corridor compliance.

Halogate advantages:
✓ Africa-EU-US jurisdictional mesh — no competitor has this
✓ MiCA CASP authorization depth — not a checkbox, a full program
✓ FATF Travel Rule compliance built for VASPs — not a privacy add-on
✓ 30-minute setup for first framework (vs. 6–18 months for OneTrust)
✓ Accessible at $20K/yr vs. $200K+ for enterprise GRC platforms

Best positioning: "OneTrust was built for enterprise privacy teams managing cookie
consent. Halogate was built for digital asset service providers getting licensed
to operate across jurisdictions."

─────────────────────────────────────
UNIVERSAL DIFFERENTIATORS
─────────────────────────────────────

1. Only platform mapping compliance across Africa, the EU, and the US simultaneously
2. MiCA CASP licensing readiness — the fastest path from unregulated to authorized
3. Immutable blockchain-anchored audit trail — legally defensible in any jurisdiction
4. Cross-border corridor intelligence — quantify what transfers, what must be built
5. AI embedded at every tier — Griot compliance co-pilot, not a bolt-on
6. Flat annual pricing — no billing surprises, no consulting markup

Contact: partners@halogate.io`,
  },
];

const salesTools: ResourceItem[] = [
  {
    id: "pricing-calculator",
    title: "Pricing Calculator",
    description: "Interactive ROI calculator to demonstrate value to prospective",
    icon: Calculator,
    actionLabel: "Open Calculator",
    actionType: "link",
    href: "/roi-calculator",
  },
  {
    id: "demo-access",
    title: "Demo Environment Access",
    description: "Request access to a fully functional demo environment",
    icon: Monitor,
    actionLabel: "Request Access",
    actionType: "request",
  },
  {
    id: "objection-guide",
    title: "Objection Handling Guide",
    description: "Common objections and proven responses for sales conversations",
    icon: Shield,
    fileType: "TXT",
    actionLabel: "Download",
    actionType: "download",
    downloadContent: `OBJECTION HANDLING GUIDE
Halogate Partner Sales Reference

─────────────────────────────────────
OBJECTION: "We already use OneTrust / Osano / Securiti."
─────────────────────────────────────
Response: "Those are strong tools for specific use cases — OneTrust for consent marketing, Osano for simple cookie banners. Halogate runs the full compliance program: DSARs, vendor risk, evidence automation, and blockchain compliance. Are you getting automated evidence collection and a defensible audit trail from your current tool?"

─────────────────────────────────────
OBJECTION: "This is too expensive."
─────────────────────────────────────
Response: "The average GDPR fine is $4.5M. One CCPA enforcement action is $7,500 per record. Halogate at $20,000/yr is less than the cost of one compliance attorney retainer. And we replace the manual work of 1–2 FTEs. What's the cost of your current compliance team vs. what we're proposing?"

─────────────────────────────────────
OBJECTION: "We don't have a DPO or compliance team."
─────────────────────────────────────
Response: "That's exactly why you need Halogate. The platform guides you through what's required, automates the evidence, and generates the documentation. You don't need a compliance expert to use it — it's designed so that anyone can run a program to a professional standard."

─────────────────────────────────────
OBJECTION: "Our legal team handles this manually."
─────────────────────────────────────
Response: "Manual processes fail audits. Regulators now expect continuous evidence — not a binder of screenshots gathered two weeks before an audit. How long does it currently take your legal team to respond to a DSAR? Halogate reduces that from days to under 4 hours automatically."

─────────────────────────────────────
OBJECTION: "We're too small to need this."
─────────────────────────────────────
Response: "Regulators don't fine by company size — they fine by violation. A startup processing 10,000 EU user records has the same GDPR obligations as a Fortune 500. Our Essentials tier at $20K/yr is purpose-built for exactly this scenario."

─────────────────────────────────────
OBJECTION: "We don't operate in the EU so GDPR doesn't apply."
─────────────────────────────────────
Response: "GDPR applies to any company that processes the personal data of EU residents — regardless of where you're based. If you have EU users, customers, or employees, you're in scope. CCPA applies if you process California resident data over certain thresholds. Most US companies are subject to both."

─────────────────────────────────────
OBJECTION: "We're a digital asset company — compliance laws don't fully apply to us yet."
─────────────────────────────────────
Response: "This is the most expensive misconception in the digital asset space right now. MiCA full enforcement began December 30, 2024 — any CASP serving EU customers needs authorization now. FATF Travel Rule is enforced in 50+ jurisdictions. NDPA applies to any Nigerian VASP processing personal data. The 'not yet' window is closed. Halogate is the only platform built specifically for digital asset compliance across all three major corridors."

─────────────────────────────────────
OBJECTION: "We'll just use a law firm for our licensing application."
─────────────────────────────────────
Response: "A law firm will help you file the application. What happens after? Regulators expect continuous evidence of ongoing compliance — not a one-time document submission. Your CASP authorization can be revoked if you cannot demonstrate sustained compliance. Halogate is the compliance program that keeps you authorized after the law firm finishes the paperwork."

─────────────────────────────────────
OBJECTION: "The MiCA transitional period means we have more time."
─────────────────────────────────────
Response: "The transitional period (up to 18 months for some member states) allows you to continue operating while you prepare your application — it does not exempt you from compliance. Regulators in several member states are actively reviewing transitional-period operators. The firms using this time to build their compliance program are the ones that will get authorized. The ones treating it as a holiday will be declined."

─────────────────────────────────────
OBJECTION: "Can we see it first?"
─────────────────────────────────────
Response: "Absolutely. I can set up a live demo or a sandbox environment so you can explore the platform hands-on. What's your primary compliance challenge right now — DSARs, a specific regulation, or an upcoming audit?"

Contact: partners@halogate.io`,
  },
  {
    id: "technical-requirements",
    title: "Technical Requirements Doc",
    description: "System requirements, integration specifications, and deployment options",
    icon: FileCheck,
    fileType: "TXT",
    actionLabel: "Download",
    actionType: "download",
    downloadContent: `TECHNICAL REQUIREMENTS DOCUMENT
Halogate Platform — Partner Reference

─────────────────────────────────────
BROWSER SUPPORT
─────────────────────────────────────

Supported: Chrome 110+, Edge 110+, Firefox 110+, Safari 16+
Recommended: Chrome or Edge for optimal performance
Mobile: Responsive — iOS Safari 16+, Chrome Mobile

─────────────────────────────────────
NETWORK REQUIREMENTS
─────────────────────────────────────

• Minimum bandwidth: 10 Mbps (per concurrent user)
• Allow outbound HTTPS (443) to *.halogate.io
• Webhook inbound: allow inbound HTTPS from halogate.io/24 (for event delivery)
• SSO/SAML: allow redirect to your IdP from halogate.io
• No VPN required — cloud-hosted SaaS platform

─────────────────────────────────────
IDENTITY PROVIDER INTEGRATION
─────────────────────────────────────

Supported IdPs: Okta, Azure Active Directory, Google Workspace, any SAML 2.0 provider
Protocol: SAML 2.0 / OIDC
Setup time: 30–60 minutes with IdP admin access
MFA: Enforced at platform level independent of IdP MFA

─────────────────────────────────────
CONNECTOR PREREQUISITES
─────────────────────────────────────

Salesforce:
 • Salesforce Professional or higher
 • API access enabled
 • Connected App or Halogate managed package installed

HubSpot:
 • HubSpot Professional or Enterprise
 • OAuth 2.0 credentials

AWS S3:
 • IAM role with s3:GetObject and s3:ListBucket on target buckets
 • Read-only policy — Halogate never writes to storage

Azure Blob:
 • Service Principal with Storage Blob Data Reader role
 • Tenant ID and client credentials

Google Workspace:
 • Google Admin SDK enabled
 • Service Account with domain-wide delegation

Workday / BambooHR / ADP:
 • API credentials provided by HR system admin
 • Employee data export scope

─────────────────────────────────────
DATA RESIDENCY OPTIONS
─────────────────────────────────────

Available regions: US East, US West, EU West (Frankfurt), APAC (Singapore)
Data residency is set at organization provisioning — cannot be changed post-setup
EU clients: all data processed and stored within EU region
HIPAA clients: US region with BAA (Business Associate Agreement) required

─────────────────────────────────────
SECURITY & COMPLIANCE
─────────────────────────────────────

• SOC 2 Type II certified
• ISO 27001 certified
• GDPR DPA available (contact partners@halogate.io)
• HIPAA BAA available for Business and Enterprise tiers
• Encryption at rest: AES-256
• Encryption in transit: TLS 1.3
• Penetration testing: annual, results available under NDA
• Uptime SLA: 99.9% (Enterprise: 99.99%)

─────────────────────────────────────
API RATE LIMITS
─────────────────────────────────────

Essentials: 100 requests/minute
Professional: 500 requests/minute
Business: 1,000 requests/minute
Enterprise: Unlimited (dedicated infrastructure)

─────────────────────────────────────
SUPPORT
─────────────────────────────────────

Technical questions: partners@halogate.io
SLA: Business hours Mon–Fri 9am–6pm CST
Enterprise/Global: after-hours critical support line included`,
  },
  {
    id: "sales-battlecard",
    title: "Sales Battlecard",
    description: "Quick reference guide with key differentiators and competitive",
    icon: BarChart3,
    fileType: "TXT",
    actionLabel: "Download",
    actionType: "download",
    downloadContent: `HALOGATE SALES BATTLECARD
Partner Quick Reference — Keep Confidential

─────────────────────────────────────
ELEVATOR PITCH (30 seconds)
─────────────────────────────────────

"Halogate is the only compliance platform that handles both traditional privacy regulation
— GDPR, CCPA, HIPAA, SOC 2 — AND blockchain-native compliance like Travel Rule and MiCA,
in one platform. We automate evidence, DSARs, vendor risk, and consent management so
compliance teams run at software speed instead of spreadsheet speed."

─────────────────────────────────────
TOP 5 DIFFERENTIATORS
─────────────────────────────────────

1. ONLY blockchain-native compliance platform on the market
2. Fastest time-to-value — live in days, not months
3. AI embedded at every tier — not a premium add-on
4. Immutable blockchain-anchored audit trail — legally defensible
5. Flat annual pricing — no module fees, no usage charges

─────────────────────────────────────
IDEAL CUSTOMER PROFILE
─────────────────────────────────────

Traditional track:
• 50–5,000 employees
• US or EU operations (GDPR/CCPA in scope)
• Preparing for SOC 2, ISO 27001, or HIPAA audit
• Currently using spreadsheets or a legacy GRC tool
• Has a DPO or compliance function that is understaffed/overwhelmed

Blockchain track:
• Any VASP, crypto exchange, DeFi protocol, NFT platform
• Facing Travel Rule, MiCA, or AML compliance requirements
• Expansion into EU or regulated markets

─────────────────────────────────────
PRICING (Annual only — no monthly billing)
─────────────────────────────────────

Essentials: $20,000/yr
Professional: $54,000/yr
Business: $108,000/yr
Enterprise: $216,000+/yr

Blockchain:
Protocol: $75,000/yr
Exchange: $150,000/yr
Global: $300,000+/yr

─────────────────────────────────────
COMMON WIN SCENARIOS
─────────────────────────────────────

1. Audit in < 6 months → "We get you audit-ready before your deadline"
2. DSAR backlog → "We clear the backlog and automate future requests"
3. Blockchain company entering EU → "Only platform built for MiCA and Travel Rule"
4. DPO stretched thin → "Platform runs the program — DPO reviews, not executes"
5. Recent fine or regulatory inquiry → "We build the defensible record regulators expect"

─────────────────────────────────────
PRICING OBJECTION RESPONSES
─────────────────────────────────────

"Too expensive" → "Average GDPR fine: $4.5M. Average CCPA: $7,500/record. One incident > lifetime Halogate cost."
"Just need consent" → "Consent is table stakes. You also need DSAR automation, vendor risk, and evidence."
"Will look at OneTrust" → "OneTrust is 10x the cost and 6x the implementation time. And no blockchain."

─────────────────────────────────────
CONTACT
─────────────────────────────────────

Support & partner inquiries: partners@halogate.io`,
  },
  {
    id: "enterprise-integration-sheet",
    title: "Enterprise Integration Datasheet",
    description: "Overview of 54+ connectors, workflow automation, and controls",
    icon: FileText,
    fileType: "TXT",
    actionLabel: "Download",
    actionType: "download",
    downloadContent: `ENTERPRISE INTEGRATION DATASHEET
Halogate Platform — 54+ Connectors

─────────────────────────────────────
CRM & MARKETING
─────────────────────────────────────
• Salesforce (managed package + REST API)
• HubSpot
• Marketo
• Pardot
• Klaviyo
• Mailchimp

─────────────────────────────────────
HR & WORKFORCE
─────────────────────────────────────
• Workday
• BambooHR
• ADP Workforce Now
• Rippling
• Gusto
• Microsoft 365 (users + calendar)
• Google Workspace (users + Drive)

─────────────────────────────────────
CLOUD STORAGE & DATABASES
─────────────────────────────────────
• AWS S3 + RDS + Redshift
• Azure Blob Storage + SQL
• Google Cloud Storage + BigQuery
• Snowflake
• PostgreSQL / MySQL (direct connector)
• MongoDB Atlas

─────────────────────────────────────
IDENTITY & SECURITY
─────────────────────────────────────
• Okta
• Azure Active Directory
• Google Workspace Identity
• Ping Identity
• JumpCloud

─────────────────────────────────────
E-COMMERCE & PAYMENTS
─────────────────────────────────────
• Shopify
• Stripe
• Square
• WooCommerce
• Magento

─────────────────────────────────────
ANALYTICS & TRACKING
─────────────────────────────────────
• Google Analytics 4
• Segment
• Mixpanel
• Amplitude
• Intercom

─────────────────────────────────────
TICKETING & SUPPORT
─────────────────────────────────────
• Zendesk
• Freshdesk
• HubSpot Service Hub
• Jira (for compliance workflow tracking)

─────────────────────────────────────
SIEM & OBSERVABILITY
─────────────────────────────────────
• Splunk
• Elastic / ELK
• Datadog
• Azure Sentinel
• Sumo Logic

─────────────────────────────────────
BLOCKCHAIN / WEB3
─────────────────────────────────────
• Ethereum (mainnet + testnets)
• Polygon
• Solana
• Binance Smart Chain
• Avalanche
• Arbitrum / Optimism (L2)
• VASP Travel Rule providers: Notabene, Sygna, TRM Labs, Chainalysis, Elliptic, Merklescience

─────────────────────────────────────
CONTROLS LIBRARY
─────────────────────────────────────

• 1,390 privacy controls across 12+ frameworks
• Frameworks: GDPR, CCPA, HIPAA, SOC 2, ISO 27001, PCI DSS, NIST CSF, MiCA, DPDPA, LGPD, PDPA, PIPEDA
• Automated evidence mapping per control
• Blockchain-anchored evidence anchoring available on all tiers

─────────────────────────────────────
CUSTOM INTEGRATIONS
─────────────────────────────────────

• REST API with full documentation
• Webhook event streaming
• SIEM log forwarding
• Custom connector development available (Enterprise tier)

Contact: partners@halogate.io`,
  },
];

const technicalDocs: ResourceItem[] = [
  {
    id: "api-documentation",
    title: "API Documentation",
    description: "Complete API reference with endpoints, authentication, and code",
    icon: FileText,
    actionLabel: "View Docs",
    actionType: "link",
    href: "/api-documentation",
  },
  {
    id: "integration-guide",
    title: "Integration Implementation Guide",
    description: "Step-by-step guide for implementing Halogate with client systems",
    icon: BookOpen,
    fileType: "PDF",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "connector-catalog",
    title: "Connector Catalog",
    description: "Complete list of 54+ enterprise connectors with configuration",
    icon: FileCheck,
    fileType: "PDF",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "event-system-guide",
    title: "Event System Architecture Guide",
    description: "Technical documentation for platform events and notification webhooks",
    icon: FileCheck,
    fileType: "PDF",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "health-monitoring-setup",
    title: "Health Monitoring Setup Guide",
    description: "Configure tenant health dashboards, alerts, and operational metrics",
    icon: Monitor,
    fileType: "PDF",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "controls-library-reference",
    title: "Controls Library Reference",
    description: "Complete reference of 1,390 privacy controls with implementation",
    icon: Shield,
    fileType: "PDF",
    actionLabel: "Download",
    actionType: "download",
  },
];

const implementationGuides: ResourceItem[] = [
  {
    id: "quickstart-guide",
    title: "Partner Quickstart Guide",
    description: "Get clients up and running with Halogate in",
    icon: BookOpen,
    fileType: "TXT",
    actionLabel: "Download",
    actionType: "download",
    downloadContent: `PARTNER QUICKSTART GUIDE
Get Clients Live in Under 30 Minutes

─────────────────────────────────────
BEFORE YOU START
─────────────────────────────────────

You will need:
• Client company name, industry, size, HQ location
• Client's primary compliance contact (name + email)
• Agreed subscription tier
• Billing contact and payment terms

─────────────────────────────────────
STEP 1 — CREATE THE ORG (5 minutes)
─────────────────────────────────────

1. Log in to your Partner Portal
2. Navigate to Submit New Client
3. Fill in: company name, industry, size, HQ, tier, billing frequency
4. Submit — org is provisioned within 2 minutes
5. Client receives welcome email with login link

─────────────────────────────────────
STEP 2 — FIRST LOGIN & ORG SETUP (5 minutes)
─────────────────────────────────────

1. Client logs in with welcome email link
2. Set password and enable MFA (required)
3. Navigate to Organization Settings
4. Confirm: name, logo, timezone, data residency region
5. Add team members: invite DPO, legal, IT lead

─────────────────────────────────────
STEP 3 — ACTIVATE FIRST FRAMEWORK (5 minutes)
─────────────────────────────────────

1. Navigate to Compliance → Frameworks
2. Select the primary regulation (e.g., GDPR, CCPA, SOC 2)
3. Answer scope questions: business units, data categories, countries
4. Platform generates the initial control list and gap analysis
5. Review and confirm scope with client

─────────────────────────────────────
STEP 4 — CONFIGURE FIRST CONNECTOR (10 minutes)
─────────────────────────────────────

Recommended starting connector: CRM (Salesforce or HubSpot)

1. Navigate to Settings → Integrations → Add Connector
2. Select connector type
3. Authenticate with client's CRM credentials
4. Map minimum fields: contact ID, email, country, consent status
5. Run initial test sync (usually < 2 minutes)
6. Confirm data appears in Data Inventory

─────────────────────────────────────
STEP 5 — TEST DSAR WORKFLOW (5 minutes)
─────────────────────────────────────

1. Navigate to DSARs → Submit Test Request
2. Use a test email address
3. Platform performs automated data lookup across connected sources
4. Review response package
5. Mark test request as completed

─────────────────────────────────────
DONE — WHAT NEXT?
─────────────────────────────────────

• Schedule client training session (1 hour recommended)
• Add remaining connectors (see Enterprise Integration Datasheet)
• Configure evidence automation schedule
• Set up health monitoring alerts
• Schedule first QBR at 90 days

Support: partners@halogate.io`,
  },
  {
    id: "deployment-playbook",
    title: "Deployment Playbook",
    description: "Enterprise deployment patterns, scaling strategies, and best practices",
    icon: FileCheck,
    fileType: "TXT",
    actionLabel: "Download",
    actionType: "download",
    downloadContent: `DEPLOYMENT PLAYBOOK
Enterprise Deployment Patterns for Halogate Partners

─────────────────────────────────────
DEPLOYMENT PATTERN 1: SINGLE-ENTITY FAST TRACK (Essentials)
─────────────────────────────────────

Timeline: 1–2 weeks
Scope: 1 framework, 1 business entity

Week 1:
• Day 1–2: Org provisioning, team invites, SSO setup
• Day 3–5: Framework activation, data inventory initial scan
• Day 5–7: First connector live, DSAR workflow configured

Week 2:
• Day 8–10: Test DSAR completed end-to-end
• Day 11–12: Evidence automation scheduled
• Day 14: Go-live sign-off, client trained

─────────────────────────────────────
DEPLOYMENT PATTERN 2: MULTI-FRAMEWORK ROLLOUT (Professional)
─────────────────────────────────────

Timeline: 3–4 weeks
Scope: 2–3 frameworks, 1–3 entities

Week 1: Org setup, SSO, primary framework, first 2 connectors
Week 2: Secondary frameworks activated, additional connectors
Week 3: Cross-framework gap analysis reviewed with client DPO
Week 4: Evidence automation full schedule, monitoring configured, go-live

─────────────────────────────────────
DEPLOYMENT PATTERN 3: ENTERPRISE PROGRAM (Business / Enterprise)
─────────────────────────────────────

Timeline: 4–8 weeks
Scope: 5+ frameworks, multi-entity, complex integrations

Week 1–2: Architecture review, SSO, identity hierarchy, data residency confirmed
Week 3–4: Framework activation, all connectors deployed
Week 5–6: Evidence automation, blockchain anchoring, SIEM integration
Week 7–8: UAT, parallel run with existing system, training, go-live

─────────────────────────────────────
SCALING CONSIDERATIONS
─────────────────────────────────────

• Add entities one at a time — don't activate all at once
• Schedule heavy connector syncs in off-peak windows
• Evidence automation: run weekly minimum, daily for SOC 2
• Monitor connector sync health weekly in partner dashboard
• Review health scores monthly — alert threshold < 70

─────────────────────────────────────
ROLLBACK PLAN
─────────────────────────────────────

• No data migration required — Halogate is non-destructive
• All connector credentials stored encrypted — remove in Settings if needed
• Org can be paused (data retained) — contact partners@halogate.io
• Data export available at any time in Settings → Data Export

Contact for enterprise deployments: partners@halogate.io`,
  },
  {
    id: "day2-operations-guide",
    title: "Day 2 Operations Guide",
    description: "Ongoing operations, maintenance procedures, and client success strategies",
    icon: FileText,
    fileType: "TXT",
    actionLabel: "Download",
    actionType: "download",
    downloadContent: `DAY 2 OPERATIONS GUIDE
Keeping Clients Healthy and Renewing

─────────────────────────────────────
WEEKLY TASKS (15 minutes per client)
─────────────────────────────────────

□ Review connector sync status — any failures?
□ Check open DSAR count and SLA status
□ Review new risk findings (Critical/High only)
□ Confirm evidence automation ran successfully

─────────────────────────────────────
MONTHLY TASKS (1 hour per client)
─────────────────────────────────────

□ Download and review health score report
□ Review vendor catalog — new vendors added?
□ Check for expired policies
□ Review access log for unusual activity
□ Send monthly health summary to client DPO
□ Update open findings remediation status

─────────────────────────────────────
QUARTERLY TASKS (QBR — 2 hours)
─────────────────────────────────────

□ Present 3-month health score trend
□ Review all open High/Critical findings and remediation plans
□ Review DSAR volume and completion rate
□ Confirm upcoming audit or certification dates
□ Review framework coverage — is scope still accurate?
□ Review integrations — any new data systems to connect?
□ Check renewal date — begin renewal conversation at 90 days out

─────────────────────────────────────
RENEWAL STRATEGY
─────────────────────────────────────

90 days before renewal:
• Schedule renewal review call
• Pull health score trend for the year
• Identify upsell opportunities (additional frameworks, higher tier)

60 days before renewal:
• Send renewal proposal with updated pricing
• Reference health metrics as value proof (DSARs automated, evidence collected, findings remediated)

30 days before renewal:
• Follow up — confirm decision maker is engaged
• Escalate to partners@halogate.io if you need help with commercial terms

─────────────────────────────────────
UPSELL TRIGGERS
─────────────────────────────────────

Essentials → Professional:
• Client adds second framework
• DSAR volume growing (> 20/month)
• Wants AI-assisted compliance recommendations

Professional → Business:
• Approaching 3-framework limit
• Wants autonomous evidence collection
• Vendor catalog > 50 entries

Business → Enterprise:
• Multi-jurisdiction expansion
• Needs dedicated account manager
• Preparing for IPO or major audit

─────────────────────────────────────
ESCALATION GUIDE
─────────────────────────────────────

You handle (Tier 1):
• Login issues, password resets
• Basic connector questions
• Report generation and navigation
• Billing questions

Escalate to partners@halogate.io (Tier 2):
• Connector sync failures persisting > 48 hours
• Accuracy questions about data inventory
• API integration issues
• Platform performance degradation
• Any active regulatory inquiry or data breach

Include with escalation: Tenant ID, issue description, steps taken, urgency level.`,
  },
  {
    id: "migration-toolkit",
    title: "Migration Toolkit",
    description: "Tools and checklists for migrating clients from legacy",
    icon: FolderOpen,
    fileType: "ZIP",
    actionLabel: "Download",
    actionType: "download",
  },
];

const campaignTemplates: ResourceItem[] = [
  {
    id: "email-templates",
    title: "Email Templates",
    description: "Pre-written email sequences for prospect outreach and nurturing",
    icon: Mail,
    fileType: "TXT",
    actionLabel: "Download",
    actionType: "download",
    downloadContent: `EMAIL TEMPLATES — PARTNER OUTREACH SEQUENCES
Halogate Partner Marketing Resource

─────────────────────────────────────
SEQUENCE 1: COLD OUTREACH — COMPLIANCE PAIN
─────────────────────────────────────

EMAIL 1 — DAY 1 (Subject: Quick question about your compliance program)

Hi [First Name],

I work with [Your Company] and we partner with Halogate, a compliance automation platform
used by companies like yours to automate GDPR/CCPA DSARs, build audit-ready evidence,
and manage vendor risk — without a large compliance team.

Quick question: how are you currently handling data subject rights requests? Most teams
we talk to are still doing this manually, which creates real SLA risk.

Would a 20-minute call make sense to see if we could take that off your plate?

[Your Name]

─────────────────────────────────────

EMAIL 2 — DAY 5 (Subject: Re: Quick question about your compliance program)

Hi [First Name],

Following up on my note from earlier this week.

One thing that might be relevant: companies in [industry] are seeing increased regulatory
scrutiny on [GDPR/CCPA/HIPAA — pick relevant]. We help compliance teams get audit-ready
in weeks, not months, and automate the ongoing evidence collection that regulators now expect.

If timing isn't right, happy to reconnect in Q[X]. Otherwise, would [Day] at [Time] work?

[Your Name]

─────────────────────────────────────

EMAIL 3 — DAY 12 (Subject: Closing the loop)

Hi [First Name],

I'll keep this short — closing the loop on my earlier notes.

If compliance automation isn't a priority right now, no worries. If it is, we've helped
[3–5 companies like yours] cut their compliance workload by 60–80% in the first 90 days.

Happy to send a one-pager or set up a 20-minute call whenever timing works.

[Your Name]

─────────────────────────────────────
SEQUENCE 2: WARM FOLLOW-UP — POST DEMO
─────────────────────────────────────

EMAIL 1 — DAY 1 (Subject: Follow-up from our call)

Hi [First Name],

Thanks for taking the time today. Based on what you shared about [specific pain point
from the call], I think Halogate's [DSAR automation / evidence collection / blockchain
compliance] would directly address that.

I'm attaching the product overview and our pricing sheet. The Essentials tier at $20K/yr
is typically where companies at your stage start — covers one framework end-to-end.

Next step: I can have a proposal to you by [date]. Does that work?

[Your Name]

─────────────────────────────────────
SEQUENCE 3: RENEWAL / UPSELL
─────────────────────────────────────

EMAIL 1 — 90 DAYS BEFORE RENEWAL

Hi [First Name],

Your Halogate subscription renews on [date] — wanted to get ahead of it.

In the past year: [X DSARs automated], [X controls implemented], [X evidence items
collected automatically]. That's the story for your legal team and auditors.

I'd love to schedule a renewal review and also show you what the Professional/Business
tier would add given [specific growth point — new frameworks, more data sources, etc.].

Can we find 30 minutes in the next two weeks?

[Your Name]

─────────────────────────────────────
CONTACT
─────────────────────────────────────

For co-marketing campaign support: partners@halogate.io`,
  },
  {
    id: "social-media",
    title: "Social Media Posts",
    description: "Ready-to-publish LinkedIn and Twitter content with images",
    icon: Share2,
    fileType: "ZIP",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "blog-templates",
    title: "Blog Content Templates",
    description: "SEO-optimized blog post templates on privacy compliance topics",
    icon: BookOpen,
    fileType: "TXT",
    actionLabel: "Download",
    actionType: "download",
    downloadContent: `BLOG CONTENT TEMPLATES
Halogate Partner Marketing Resource

─────────────────────────────────────
TEMPLATE 1: "Why [Industry] Companies Need Privacy Automation in [Year]"
─────────────────────────────────────

INTRO (150 words):
The [industry] sector is facing unprecedented regulatory pressure. [Regulation] requires
companies to respond to data subject requests within [X days], maintain continuous
evidence of compliance, and demonstrate a documented data inventory. For companies
relying on manual processes — spreadsheets, email chains, shared drives — this is
increasingly untenable.

SECTION 1: The regulatory landscape (300 words)
Cover: key regulations relevant to the industry, recent enforcement actions,
what regulators are specifically looking for.

SECTION 2: Where manual compliance breaks down (300 words)
Cover: DSAR SLA failures, evidence gaps at audit time, vendor DPA blind spots,
the FTE cost of running compliance manually.

SECTION 3: What automation looks like in practice (300 words)
Cover: automated DSAR lookup and response, continuous evidence collection,
real-time data inventory, vendor risk monitoring.

SECTION 4: Getting started (150 words)
Cover: what a 30-day implementation looks like, what to prioritize first.

CTA: [Your company] is a Halogate partner. If you'd like to see how compliance
automation would work, [book a call / contact us].

─────────────────────────────────────
TEMPLATE 2: "GDPR in [Year]: What's Changed and What You Need to Know"
─────────────────────────────────────

INTRO: Enforcement is accelerating. Fine totals increased [X]% in [year].

SECTION 1: Top GDPR enforcement themes this year
(Research recent DPA decisions — Meta, TikTok, LinkedIn fines as examples)

SECTION 2: The three areas most companies get wrong
- Data subject rights response times
- Vendor/processor oversight
- Evidence and documentation gaps

SECTION 3: Practical steps to close the gaps
- DSAR automation
- DPA management and vendor monitoring
- Evidence scheduling

CTA: [Contact your company or link to Halogate demo]

─────────────────────────────────────
TEMPLATE 3: "Travel Rule Compliance for VASPs — What You Actually Need"
─────────────────────────────────────

INTRO: FATF Travel Rule is now enforced in [50+] jurisdictions. Non-compliance
is not a technicality — it's a license-level risk.

SECTION 1: What Travel Rule requires (originator/beneficiary info thresholds,
jurisdictional variations)

SECTION 2: The six VASP data providers and how to choose
(Notabene, Sygna, TRM Labs, Chainalysis, Elliptic, Merklescience)

SECTION 3: MiCA Articles 68–76 for EU operations

SECTION 4: How to implement — practical timeline

CTA: [Your company] specializes in blockchain compliance. [Contact / book demo]

─────────────────────────────────────
CONTACT
─────────────────────────────────────

For co-marketing support and content review: partners@halogate.io`,
  },
  {
    id: "webinar-deck",
    title: "Webinar Presentation Deck",
    description: "Complete slide deck for hosting privacy compliance webinars",
    icon: Video,
    fileType: "PPTX",
    actionLabel: "Download",
    actionType: "download",
  },
];

const coMarketingPrograms: ResourceItem[] = [
  {
    id: "joint-webinar",
    title: "Joint Webinar Program",
    description: "Co-host educational webinars with Halogate marketing support and",
    icon: Users,
    actionLabel: "Apply",
    actionType: "apply",
  },
  {
    id: "case-study-dev",
    title: "Case Study Development",
    description: "Collaborate on customer success stories featuring your clients",
    icon: Award,
    actionLabel: "Apply",
    actionType: "apply",
  },
  {
    id: "event-sponsorship",
    title: "Event Sponsorship",
    description: "Joint booth presence and sponsorship at industry conferences",
    icon: Calendar,
    actionLabel: "Apply",
    actionType: "apply",
  },
  {
    id: "content-syndication",
    title: "Content Syndication",
    description: "Cross-promote content",
    icon: Megaphone,
    actionLabel: "Apply",
    actionType: "apply",
  },
];

function ResourceCard({ item }: { item: ResourceItem }) {
  const Icon = item.icon;
  const { toast } = useToast();

  const renderAction = () => {
    if (item.actionType === "link" && item.href) {
      return (
        <Button asChild size="sm" data-testid={`button-${item.id}`}>
          <Link href={item.href}>
            {" "}
            {item.actionLabel}
            <ExternalLink className="ml-1 h-3 w-3" />{" "}
          </Link>
        </Button>
      );
    }

    if (item.actionType === "download") {
      return (
        <Button
          size="sm"
          onClick={() => {
            if (item.downloadContent) {
              const blob = new Blob([item.downloadContent], { type: "text/plain" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `halogate-${item.id}.txt`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
              toast({
                title: "Downloaded",
                description: `${item.title}saved to your downloads folder`,
              });
            } else {
              toast({ title: item.title, description: "This asset requires design/binary files" });
            }
          }}
          data-testid={`button-download-${item.id}`}
        >
          {" "}
          <Download className="mr-1 h-3 w-3" /> {item.actionLabel}
        </Button>
      );
    }

    if (item.actionType === "request") {
      return (
        <Button
          size="sm"
          variant="secondary"
          onClick={() =>
            window.open(
              "mailto:partners@halogate.io?subject=Partner%20Demo%20Environment%20Request",
              "_blank",
            )
          }
          data-testid={`button-request-${item.id}`}
        >
          {" "}
          {item.actionLabel}
          <ArrowRight className="ml-1 h-3 w-3" />{" "}
        </Button>
      );
    }

    if (item.actionType === "apply") {
      return (
        <Button
          size="sm"
          onClick={() =>
            window.open(
              `mailto:partners@halogate.io?subject=Co-Marketing%20Application%20—%20${encodeURIComponent(item.title)}`,
              "_blank",
            )
          }
          data-testid={`button-apply-${item.id}`}
        >
          {" "}
          {item.actionLabel}
          <ArrowRight className="ml-1 h-3 w-3" />{" "}
        </Button>
      );
    }

    return null;
  };

  return (
    <Card data-testid={`card-resource-${item.id}`}>
      {" "}
      <CardContent className="p-4">
        {" "}
        <div className="flex items-start gap-4">
          {" "}
          <div className="p-2 rounded-lg bg-primary/10 shrink-0">
            {" "}
            <Icon className="h-5 w-5 text-primary" />{" "}
          </div>{" "}
          <div className="flex-1 min-w-0 space-y-2">
            {" "}
            <div className="flex items-start justify-between gap-2 flex-wrap">
              {" "}
              <div className="space-y-1">
                {" "}
                <h3 className="font-medium leading-tight" data-testid={`text-title-${item.id}`}>
                  {" "}
                  {item.title}
                </h3>{" "}
                {item.fileType && (
                  <Badge
                    variant="secondary"
                    className="text-xs"
                    data-testid={`badge-filetype-${item.id}`}
                  >
                    {" "}
                    {item.fileType}
                  </Badge>
                )}
              </div>{" "}
            </div>{" "}
            <p
              className="text-sm text-muted-foreground"
              data-testid={`text-description-${item.id}`}
            >
              {" "}
              {item.description}
            </p>{" "}
            <div className="pt-1">{renderAction()}</div>{" "}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function ResourceSection({
  title,
  description,
  items,
  icon: SectionIcon,
  testId,
}: {
  title: string;
  description: string;
  items: ResourceItem[];
  icon: React.ElementType;
  testId: string;
}) {
  return (
    <section className="space-y-4" data-testid={testId}>
      {" "}
      <div className="flex items-center gap-3">
        {" "}
        <div className="p-2 rounded-lg bg-primary/10">
          {" "}
          <SectionIcon className="h-5 w-5 text-primary" />{" "}
        </div>{" "}
        <div>
          {" "}
          <h2 className="text-lg font-semibold">{title}</h2>{" "}
          <p className="text-sm text-muted-foreground">{description}</p>{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid gap-4 md:grid-cols-2">
        {" "}
        {items.map((item) => (
          <ResourceCard key={item.id} item={item} />
        ))}
      </div>{" "}
    </section>
  );
}

export default function PartnerResources() {
  return (
    <div className="space-y-8">
      {" "}
      <div data-testid="section-header">
        {" "}
        <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">
          {" "}
          Partner Resources
        </h1>{" "}
        <p className="text-muted-foreground" data-testid="text-page-subtitle">
          Marketing materials, sales tools, and resources
        </p>{" "}
      </div>{" "}
      <ResourceSection
        title="Marketing Materials"
        description="Downloadable resources for marketing"
        items={marketingMaterials}
        icon={FolderOpen}
        testId="section-marketing-materials"
      />{" "}
      <ResourceSection
        title="Sales Tools"
        description="Tools and resources to support your sales process"
        items={salesTools}
        icon={BarChart3}
        testId="section-sales-tools"
      />{" "}
      <ResourceSection
        title="Technical Documentation"
        description="API guides, integration docs, and technical references"
        items={technicalDocs}
        icon={Code}
        testId="section-technical-docs"
      />{" "}
      <ResourceSection
        title="Implementation Guides"
        description="Step-by-step guides for client deployments"
        items={implementationGuides}
        icon={Wrench}
        testId="section-implementation-guides"
      />{" "}
      <ResourceSection
        title="Campaign Templates"
        description="Ready-to-use templates for marketing campaigns"
        items={campaignTemplates}
        icon={Mail}
        testId="section-campaign-templates"
      />{" "}
      <ResourceSection
        title="Co-Marketing Programs"
        description="Partnership opportunities to amplify your reach"
        items={coMarketingPrograms}
        icon={Users}
        testId="section-co-marketing"
      />{" "}
    </div>
  );
}
