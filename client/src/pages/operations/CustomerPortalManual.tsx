import { useState, useMemo, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useAuth } from "@/hooks/use-auth";
const halogateLogoUrl = "/images/halogate-logo.jpg";
import {
  Download,
  Search,
  BookOpen,
  FileText,
  Printer,
  Users,
  Shield,
  Database,
  Cookie,
  AlertTriangle,
  BarChart3,
  Link2,
  HelpCircle,
  ChevronRight,
  Home,
  PieChart,
  FileCheck,
  Scale,
  Globe,
  Target,
  ClipboardList,
  Key,
  Calendar,
  FolderOpen,
  Activity,
  GraduationCap,
  Brain,
  Workflow,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  Info,
  Zap,
  Phone,
  Mail,
  ExternalLink,
  Building2,
  Compass,
  Award,
  Settings,
  RefreshCw,
  UserCog,
  Plug,
  Layers,
  GitBranch,
  Bell,
  Anchor,
} from "lucide-react";

const tableOfContents = [
  { id: "purpose", title: "1. Purpose & Audience", icon: BookOpen },
  { id: "access", title: "2. Access & Authentication", icon: Shield },
  { id: "navigation", title: "3. Portal Navigation", icon: Home },
  { id: "dashboards", title: "4. Core Dashboards", icon: PieChart },
  { id: "dsar", title: "5. DSAR Operations", icon: Users },
  { id: "data-inventory", title: "6. Data Inventory & Discovery", icon: Database },
  { id: "consent", title: "7. Consent & Cookie Governance", icon: Cookie },
  { id: "policy-training", title: "8. Policy & Training", icon: FileCheck },
  { id: "incident", title: "9. Incident & Breach Response", icon: AlertTriangle },
  { id: "reporting", title: "10. Reporting & Analytics", icon: BarChart3 },
  { id: "integrations", title: "11. Integrations & API", icon: Link2 },
  { id: "ecosystem-sync", title: "12. Ecosystem Synchronization", icon: RefreshCw },
  { id: "enterprise-features", title: "13. Enterprise Integration Features", icon: Plug },
  { id: "staff-management", title: "14. Staff Management", icon: UserCog },
  { id: "role-based-customization", title: "15. Role-Based Dashboard Customization", icon: Layers },
  { id: "feature-documentation", title: "16. Feature Documentation", icon: Compass },
  { id: "troubleshooting", title: "17. Troubleshooting Playbooks", icon: HelpCircle },
  { id: "ai-trust-governance", title: "18. AI Trust & Governance", icon: Brain },
  { id: "blockchain-readiness", title: "19. Blockchain Compliance Readiness", icon: Target },
  { id: "blockchain-web3", title: "20. Blockchain & Web3 Domain (33 Features)", icon: Key },
  { id: "bitcoin-anchoring", title: "21. Bitcoin Evidence Anchoring", icon: Anchor },
  { id: "appendix-a", title: "Appendix A: Glossary", icon: BookOpen },
  { id: "appendix-b", title: "Appendix B: API Reference", icon: Workflow },
  { id: "appendix-c", title: "Appendix C: Automation Events", icon: Zap },
  { id: "appendix-d", title: "Appendix D: Support Contacts", icon: Phone },
];

const featureDocumentation = [
  {
    phase: "Discovery Phase",
    phaseId: "discovery",
    icon: Compass,
    description: "Map your data landscape and identify where personal data resides",
    pages: [
      {
        title: "Data Inventory",
        path: "/data-inventory",
        description: "Centralized registry of all data assets with classification and retention policies",
        features: [
          {
            name: "Add/Edit Data Assets",
            details: [
              "Click 'Add Data Asset' to create new inventory entries",
              "Required fields: Asset Name, Data Type, Owner, Storage Location",
              "Optional fields: Description, Retention Period, Processing Purposes",
              "Edit existing assets by clicking the row or using the actions menu",
              "Bulk import via CSV for large data inventories",
            ],
          },
          {
            name: "4-Level Classification System",
            details: [
              "Public: Non-sensitive data suitable for public disclosure",
              "Internal: Business data restricted to authorized employees",
              "Confidential: Sensitive data requiring access controls (PII, financial)",
              "Secret: Highly restricted data with strict access (encryption keys, credentials)",
            ],
          },
          {
            name: "Data Flow Mapping",
            details: [
              "Visual representation of data movement between systems",
              "Click 'View Data Flow' on any asset to see its journey",
              "Map data sources, processors, and destinations",
              "Identify cross-border transfers requiring TIAs",
              "Export flow diagrams as SVG or PDF for documentation",
            ],
          },
          {
            name: "Retention Management",
            details: [
              "Set retention periods by data category or individual asset",
              "Automated alerts when retention periods expire",
              "Link retention policies to legal bases and regulations",
              "Track destruction certificates for deleted data",
            ],
          },
        ],
      },
      {
        title: "Data Discovery",
        path: "/data-discovery",
        description: "Automated PII detection and data classification scanning",
        features: [
          {
            name: "PII Detection Engine",
            details: [
              "Automatic detection of 9 PII categories: Email, Phone, SSN, Credit Card, Address, Name, IP Address, Health Records, Financial Data",
              "Machine learning-based pattern recognition",
              "Custom regex patterns for organization-specific identifiers",
              "Confidence scoring for each detection",
              "False positive management and training",
            ],
          },
          {
            name: "4-Level Classification",
            details: [
              "Public (Green): Safe for external sharing",
              "Internal (Blue): Employee access only",
              "Confidential (Yellow): Restricted access, sensitive data",
              "Secret (Red): Highly sensitive, strict access controls",
              "Color-coded badges throughout the platform",
            ],
          },
          {
            name: "Scan Configuration",
            details: [
              "Add data sources: databases, cloud storage, file shares, SaaS apps",
              "Configure scan schedules: on-demand, daily, weekly, monthly",
              "Set scan depth and sampling rates for large datasets",
              "Define exclusion rules for known non-sensitive locations",
              "Credential management for secure source access",
            ],
          },
          {
            name: "Sync to Inventory",
            details: [
              "One-click sync discovered data to Data Inventory",
              "Automatic classification assignment based on scan results",
              "Delta sync to update existing inventory records",
              "Conflict resolution for classification mismatches",
            ],
          },
        ],
      },
    ],
  },
  {
    phase: "Policy & Legal Phase",
    phaseId: "policy-legal",
    icon: Scale,
    description: "Build your policy framework and establish legal foundations",
    pages: [
      {
        title: "Policies",
        path: "/policies",
        description: "Policy library with version control, review reminders, and export capabilities",
        features: [
          {
            name: "Policy Editor",
            details: [
              "Rich text editor with formatting tools",
              "Template library with 245+ pre-built policy templates",
              "Insert placeholders for organization-specific values",
              "Collaborative editing with tracked changes",
              "Auto-save with recovery for unsaved changes",
            ],
          },
          {
            name: "Version Control",
            details: [
              "Automatic version numbering (major.minor format)",
              "Full version history with author and timestamp",
              "Side-by-side diff comparison between versions",
              "Rollback capability to any previous version",
              "Immutable published versions for audit trail",
            ],
          },
          {
            name: "Export to PDF/DOCX",
            details: [
              "Professional formatting with company branding",
              "Include version history and approval signatures",
              "Watermark options (Draft, Confidential, Final)",
              "Batch export for complete policy library",
              "Scheduled exports for regular distribution",
            ],
          },
          {
            name: "Approval Workflows",
            details: [
              "Define approval chains by policy type",
              "Sequential or parallel approval routing",
              "Email notifications for pending approvals",
              "Digital signature capture for approvers",
              "Approval deadline tracking and escalation",
            ],
          },
        ],
      },
      {
        title: "Legal Basis Justification",
        path: "/legal-basis-justification",
        description: "GDPR Article 6 legal basis documentation and justification",
        features: [
          {
            name: "GDPR Article 6 Justification",
            details: [
              "Document legal basis for each processing activity",
              "Six lawful bases: Consent, Contract, Legal Obligation, Vital Interests, Public Task, Legitimate Interests",
              "Link processing activities to specific legal bases",
              "Map to RoPA (Record of Processing Activities)",
              "Generate compliance documentation for auditors",
            ],
          },
          {
            name: "Legitimate Interest Assessments (LIA)",
            details: [
              "Three-part test: Purpose, Necessity, Balancing",
              "Guided assessment wizard with scoring",
              "Document individual rights impact analysis",
              "Safeguards and mitigation measures tracking",
              "Version control for LIA updates",
            ],
          },
          {
            name: "Legal Basis Mapping",
            details: [
              "Visual matrix of processing activities vs legal bases",
              "Gap identification for undocumented activities",
              "Cross-reference with data inventory items",
              "Regulatory change impact analysis",
            ],
          },
        ],
      },
      {
        title: "Privacy Impact (PIA/DPIA)",
        path: "/pia",
        description: "Privacy Impact Assessments for new projects and high-risk processing",
        features: [
          {
            name: "PIA/DPIA Templates",
            details: [
              "Pre-built templates aligned with regulatory requirements",
              "GDPR Article 35 DPIA template for high-risk processing",
              "Standard PIA template for new projects",
              "Sector-specific templates (healthcare, financial, blockchain)",
              "Customizable question sets and scoring criteria",
            ],
          },
          {
            name: "Risk Scoring",
            details: [
              "Automated risk calculation based on responses",
              "Impact x Likelihood risk matrix",
              "Color-coded risk levels: Low, Medium, High, Critical",
              "Residual risk tracking after mitigations",
              "Historical risk trend analysis",
            ],
          },
          {
            name: "Stakeholder Approvals",
            details: [
              "Multi-stakeholder approval workflows (DPO, Legal, IT, Business)",
              "Conditional approvals with required actions",
              "Escalation paths for high-risk assessments",
              "Approval audit trail with timestamps",
              "Re-approval triggers for material changes",
            ],
          },
          {
            name: "Mitigation Tracking",
            details: [
              "Create and assign mitigation tasks",
              "Due date tracking with reminders",
              "Evidence collection for completed mitigations",
              "Link mitigations to controls library",
            ],
          },
        ],
      },
    ],
  },
  {
    phase: "Technical Phase",
    phaseId: "technical",
    icon: Shield,
    description: "Implement technical and organizational controls",
    pages: [
      {
        title: "Controls Library",
        path: "/enterprise-controls",
        description: "Comprehensive library of 1,390 privacy and security controls",
        features: [
          {
            name: "1,390 Enterprise Controls Library",
            details: [
              "NIST Cybersecurity Framework controls (108 controls)",
              "ISO 27001/27701 Annex A controls (114 controls)",
              "SOC 2 Trust Service Criteria (64 controls)",
              "HIPAA Security and Privacy Rules (45 controls)",
              "PCI-DSS Requirements (78 controls)",
              "CIS Critical Security Controls v8 (153 controls)",
              "GDPR Article 32 technical measures (42 controls)",
              "CCPA operational requirements (38 controls)",
              "Additional framework controls totaling 1,390 unique controls",
            ],
          },
          {
            name: "Emerging Regulation Controls",
            details: [
              "EU AI Act risk classification and requirements (Articles 9, 12, 13, 14, 15)",
              "ISO 42001 AI Management System controls (A.4.2, A.6.2.4, A.6.2.6, A.7.3, A.8.4)",
              "DORA (Digital Operational Resilience Act)",
              "MiCA (Markets in Crypto-Assets Regulation)",
              "NIS2 Directive cybersecurity measures",
              "Blockchain-specific privacy controls",
              "DPDPA (India Digital Personal Data Protection Act)",
              "LGPD (Brazil General Data Protection Law)",
              "State privacy laws (Virginia, Colorado, Connecticut, Utah)",
            ],
          },
          {
            name: "Control Implementation",
            details: [
              "Implementation status tracking (Not Started, In Progress, Implemented, N/A)",
              "Evidence attachment for implemented controls",
              "Owner assignment and accountability",
              "Testing schedule and results",
              "Gap analysis reporting",
              "Control effectiveness scoring (1-5 scale)",
              "Maturity level assessment per control",
            ],
          },
          {
            name: "Cross-Framework Mapping",
            details: [
              "Automatic mapping between frameworks",
              "Satisfy multiple requirements with single control",
              "Visual coverage matrix",
              "Export mapping for auditors",
              "Regulatory overlap analysis",
              "Control rationalization recommendations",
            ],
          },
        ],
      },
      {
        title: "Systems Integration Hub",
        path: "/integrations/hub",
        description: "54+ enterprise connectors with lazy loading and real-time sync",
        features: [
          {
            name: "54+ Pre-Built Connectors with Lazy Loading",
            details: [
              "Identity Providers: Okta, Azure AD, Google Workspace, Ping Identity",
              "Cloud Platforms: AWS, GCP, Azure, Salesforce, Oracle Cloud",
              "SIEM: Splunk, Sentinel, Datadog, Elastic SIEM, Sumo Logic",
              "Ticketing: Jira, ServiceNow, Zendesk, Freshdesk",
              "Communication: Slack, Microsoft Teams, Discord, Webex",
              "Blockchain: Etherscan, Chainalysis, Nansen, Alchemy",
              "HR Systems: Workday, BambooHR, ADP, Greenhouse",
              "Lazy loading architecture for optimal performance",
              "Connection pooling and rate limiting per connector",
            ],
          },
          {
            name: "API Key Management",
            details: [
              "Generate API keys with custom permissions",
              "Read-only or full access scopes",
              "Expiration date configuration",
              "Key rotation and revocation",
              "Usage analytics and rate limiting",
              "API versioning and deprecation notices",
            ],
          },
          {
            name: "Webhook Configuration",
            details: [
              "40+ event types available for subscription",
              "HTTPS-only endpoints with HMAC signature verification",
              "Retry logic with exponential backoff (max 5 retries)",
              "Delivery logs and failure notifications",
              "Test webhook with sample payloads",
              "Webhook signing secrets rotation",
            ],
          },
          {
            name: "OAuth2 Connections",
            details: [
              "Secure OAuth2 flow for third-party apps",
              "Token refresh and credential management",
              "Connection health monitoring",
              "Automatic reconnection on failure",
              "Granular scope management per integration",
            ],
          },
        ],
      },
      {
        title: "Workflow Automation",
        path: "/automation-hub?tab=workflows",
        description: "30 pre-built workflow templates with visual automation builder",
        features: [
          {
            name: "30 Pre-Built Workflow Templates",
            details: [
              "DSAR Response Automation (5 templates)",
              "Policy Review & Approval Workflows (4 templates)",
              "Incident Response Escalation (4 templates)",
              "Training Assignment & Reminder (3 templates)",
              "Vendor Risk Assessment (3 templates)",
              "Consent Lifecycle Management (3 templates)",
              "Evidence Collection Automation (4 templates)",
              "Certification Renewal Tracking (4 templates)",
            ],
          },
          {
            name: "Visual Workflow Builder",
            details: [
              "Drag-and-drop workflow design canvas",
              "Trigger configuration (event-based, scheduled, manual)",
              "Conditional branching with AND/OR logic",
              "Action nodes: notifications, tasks, API calls, approvals",
              "Parallel execution paths for efficiency",
              "Error handling and retry configuration",
            ],
          },
          {
            name: "Workflow Execution",
            details: [
              "Real-time execution monitoring dashboard",
              "Step-by-step execution logs with timestamps",
              "Pause, resume, and cancel running workflows",
              "Manual intervention points for approvals",
              "Variable passing between workflow steps",
            ],
          },
          {
            name: "Workflow Analytics",
            details: [
              "Execution success/failure rates",
              "Average execution time per workflow",
              "Bottleneck identification (slow steps)",
              "Cost savings estimation from automation",
              "Export workflow diagrams for documentation",
            ],
          },
        ],
      },
      {
        title: "Crypto-Shredding",
        path: "/crypto-shredding",
        description: "Cryptographic key-based data destruction for blockchain compliance",
        features: [
          {
            name: "Blockchain Data Erasure",
            details: [
              "Encrypt on-chain data references with unique keys",
              "Destroy encryption keys to render data unreadable",
              "Comply with GDPR right to erasure for blockchain",
              "Support for multiple blockchain networks",
              "Smart contract integration patterns",
            ],
          },
          {
            name: "Key Management",
            details: [
              "Hardware Security Module (HSM) integration",
              "Key lifecycle management (generation, rotation, destruction)",
              "Access controls and audit logging",
              "Backup and recovery procedures",
              "Compliance with key management standards",
            ],
          },
          {
            name: "Audit Trails",
            details: [
              "Immutable destruction certificates",
              "Timestamp and witness signatures",
              "Chain of custody documentation",
              "Regulator-ready evidence packages",
              "Integration with Evidence Library",
            ],
          },
          {
            name: "Destruction Scheduling",
            details: [
              "Schedule destructions based on retention policies",
              "Approval workflow before execution",
              "Notification to data owners",
              "Batch destruction for efficiency",
            ],
          },
        ],
      },
    ],
  },
  {
    phase: "Operations Phase",
    phaseId: "operations",
    icon: Activity,
    description: "Run your day-to-day privacy operations",
    pages: [
      {
        title: "DSAR Management",
        path: "/dsar",
        description: "Data Subject Access Request management and tracking",
        features: [
          {
            name: "Request Intake",
            details: [
              "Multi-channel submission: web portal, email, API",
              "Automatic request categorization (access, deletion, rectification, portability)",
              "Duplicate detection for repeat requesters",
              "Request acknowledgment automation",
              "Priority assignment based on request type",
            ],
          },
          {
            name: "Identity Verification",
            details: [
              "Configurable verification requirements by request type",
              "ID document upload and review",
              "Knowledge-based verification questions",
              "Verification status tracking",
              "Rejection workflows with reason documentation",
            ],
          },
          {
            name: "Response Templates",
            details: [
              "Pre-built response templates by request type",
              "Customizable language and branding",
              "Auto-populate data subject information",
              "Attachment handling for data exports",
              "Multi-language support",
            ],
          },
          {
            name: "Deadline Tracking",
            details: [
              "Automatic SLA calculation (30 days GDPR, 45 days CCPA)",
              "Visual timeline with countdown",
              "Escalation alerts at 7, 3, 1 days remaining",
              "Extension request documentation",
              "Overdue request reporting",
            ],
          },
        ],
      },
      {
        title: "Consent Management",
        path: "/consent",
        description: "Cookie consent management and preference center",
        features: [
          {
            name: "Cookie Consent Management",
            details: [
              "Customizable consent banner design",
              "Category-based consent collection (Essential, Analytics, Marketing, Functional)",
              "Granular cookie-level consent",
              "Consent version tracking",
              "Banner A/B testing",
            ],
          },
          {
            name: "Geo-Rules Engine",
            details: [
              "Region-specific consent models (opt-in, opt-out, notice-only)",
              "Pre-configured rules for EU/GDPR, US-CA/CCPA, BR/LGPD",
              "IP-based geolocation detection",
              "Fallback rules for unrecognized locations",
              "VPN and proxy handling",
            ],
          },
          {
            name: "Preference Center",
            details: [
              "User-facing preference management portal",
              "Communication preferences (email, SMS, push)",
              "Marketing opt-in/opt-out by category",
              "Preference history and audit trail",
              "Sync to downstream marketing systems",
            ],
          },
          {
            name: "Consent Analytics",
            details: [
              "Consent rate dashboards by category and region",
              "Opt-in vs opt-out trend analysis",
              "Banner interaction metrics",
              "Compliance rate monitoring",
            ],
          },
        ],
      },
      {
        title: "Vendor Management",
        path: "/vendor-management",
        description: "Third-party vendor inventory and risk assessment",
        features: [
          {
            name: "Third-Party Risk Assessment",
            details: [
              "Vendor intake questionnaires with risk scoring",
              "Pre-built assessment templates by vendor type",
              "Automated risk scoring based on responses",
              "Risk level categorization (Low, Medium, High, Critical)",
              "Continuous monitoring for risk changes",
            ],
          },
          {
            name: "Due Diligence Workflows",
            details: [
              "Multi-stage due diligence process",
              "Document collection and review",
              "Stakeholder approval chains",
              "SOC 2 and ISO certification verification",
              "Subprocessor mapping and tracking",
            ],
          },
          {
            name: "Contract Tracking",
            details: [
              "DPA (Data Processing Agreement) management",
              "Contract expiration alerts",
              "SCC (Standard Contractual Clauses) tracking",
              "Amendment version control",
              "Auto-renewal notifications",
            ],
          },
          {
            name: "Vendor Inventory",
            details: [
              "Centralized vendor registry",
              "Data sharing scope documentation",
              "Service category classification",
              "Contact and escalation information",
              "Integration with procurement systems",
            ],
          },
        ],
      },
      {
        title: "Incident Management",
        path: "/incident-response",
        description: "Privacy incident logging and breach management",
        features: [
          {
            name: "Breach Management",
            details: [
              "Incident intake with severity classification",
              "Breach assessment questionnaire",
              "Affected individual count tracking",
              "Data category impact analysis",
              "Root cause documentation",
            ],
          },
          {
            name: "Notification Workflows",
            details: [
              "72-hour GDPR notification deadline tracking",
              "Supervisory authority notification templates",
              "Affected individual notification generation",
              "Multi-channel delivery (email, mail, portal)",
              "Notification delivery confirmation",
            ],
          },
          {
            name: "Regulatory Reporting",
            details: [
              "Pre-formatted regulator notification forms",
              "Cross-border incident reporting coordination",
              "Regulatory correspondence tracking",
              "Follow-up requirement management",
              "Closure documentation",
            ],
          },
          {
            name: "Incident Response Playbooks",
            details: [
              "Pre-defined response procedures by incident type",
              "Task assignment and tracking",
              "Communication templates",
              "Evidence collection checklists",
              "Post-incident review workflows",
            ],
          },
        ],
      },
      {
        title: "Training",
        path: "/training",
        description: "Privacy training courses and completion tracking",
        features: [
          {
            name: "Module Assignments",
            details: [
              "Role-based course assignments",
              "Bulk assignment by department or team",
              "Due date and deadline configuration",
              "Prerequisite course requirements",
              "Recurring training schedules",
            ],
          },
          {
            name: "Completion Tracking",
            details: [
              "Real-time progress monitoring",
              "Quiz and assessment scores",
              "Time spent tracking",
              "Completion rate dashboards",
              "Overdue assignment alerts",
            ],
          },
          {
            name: "Certification Management",
            details: [
              "Auto-generated completion certificates",
              "Certificate validity periods",
              "Recertification scheduling",
              "Certificate verification portal",
              "Credential expiration alerts",
            ],
          },
          {
            name: "Training Content",
            details: [
              "Pre-built privacy awareness modules",
              "GDPR, CCPA, HIPAA specific courses",
              "Custom content upload capability",
              "Video, document, and interactive formats",
              "Multilingual content support",
            ],
          },
        ],
      },
    ],
  },
  {
    phase: "Testing & Audit Phase",
    phaseId: "testing",
    icon: ClipboardList,
    description: "Validate compliance and prepare for audits",
    pages: [
      {
        title: "Audit Center",
        path: "/audit-center",
        description: "Audit planning, evidence collection, and findings management",
        features: [
          {
            name: "Audit Scheduling",
            details: [
              "Annual audit calendar planning",
              "Internal and external audit tracking",
              "Auditor assignment and notification",
              "Scope definition and documentation",
              "Pre-audit preparation checklists",
            ],
          },
          {
            name: "Finding Management",
            details: [
              "Finding intake with severity classification",
              "Root cause analysis documentation",
              "Owner assignment and accountability",
              "Due date and priority tracking",
              "Status workflow (Open, In Progress, Remediated, Closed)",
            ],
          },
          {
            name: "Remediation Tracking",
            details: [
              "Action plan creation and approval",
              "Milestone and deliverable tracking",
              "Evidence of remediation collection",
              "Verification and closure workflow",
              "Trend analysis for recurring findings",
            ],
          },
          {
            name: "Audit Reports",
            details: [
              "Audit summary report generation",
              "Finding trend analysis",
              "Remediation status dashboards",
              "Executive audit briefings",
              "Auditor communication log",
            ],
          },
        ],
      },
      {
        title: "Evidence Library",
        path: "/evidence-library",
        description: "Centralized repository for compliance evidence",
        features: [
          {
            name: "Document Management",
            details: [
              "Centralized evidence repository",
              "Version control for all documents",
              "Tagging and categorization",
              "Full-text search capability",
              "Access control by document type",
            ],
          },
          {
            name: "Evidence Mapping to Controls",
            details: [
              "Link evidence to specific controls",
              "Multi-control evidence association",
              "Gap identification for missing evidence",
              "Control-to-evidence coverage reporting",
              "Auditor-ready evidence packages",
            ],
          },
          {
            name: "Expiration Alerts",
            details: [
              "Evidence validity period tracking",
              "Automated renewal reminders",
              "Expired evidence highlighting",
              "Owner notification for updates",
              "Compliance impact assessment",
            ],
          },
          {
            name: "Evidence Collection",
            details: [
              "Automated evidence collection from integrations",
              "Screenshot and artifact capture",
              "Audit trail for evidence changes",
              "Chain of custody documentation",
              "Bulk upload and organization",
            ],
          },
        ],
      },
    ],
  },
  {
    phase: "Certification Phase",
    phaseId: "certification",
    icon: Award,
    description: "Achieve and maintain compliance certifications",
    pages: [
      {
        title: "Certification Tracking",
        path: "/certification-tracking",
        description: "Track SOC 2, ISO 27001, and other certification status",
        features: [
          {
            name: "Certification Status Dashboard",
            details: [
              "SOC 2 Type I and Type II tracking with evidence records and exception register",
              "SOC 2 Type I evidence collection: control testing results, policy attestations, system descriptions",
              "SOC 2 exception register: document control deviations with severity, remediation plans, and status tracking",
              "ISO 27001/27701 certification management",
              "HIPAA compliance attestation",
              "PCI-DSS compliance status",
              "Industry-specific certifications",
            ],
          },
          {
            name: "Readiness Scores",
            details: [
              "Control implementation percentage by framework",
              "Evidence coverage scoring",
              "Gap-to-readiness analysis",
              "Remediation impact projection",
              "Historical readiness trends",
            ],
          },
          {
            name: "Certification Lifecycle",
            details: [
              "Certification validity period tracking",
              "Renewal deadline alerts",
              "Audit scheduling integration",
              "Surveillance audit management",
              "Recertification planning",
            ],
          },
          {
            name: "Trust Center Integration",
            details: [
              "Public certification display",
              "Certificate download for customers",
              "Real-time status updates",
              "NDA-gated document access",
              "Customer inquiry management",
            ],
          },
        ],
      },
      {
        title: "Reports",
        path: "/reports",
        description: "Report builder and executive dashboards",
        features: [
          {
            name: "Executive Dashboards",
            details: [
              "Compliance health score overview",
              "Risk posture visualization",
              "Key metric trend analysis",
              "Board-ready presentation format",
              "Customizable dashboard widgets",
            ],
          },
          {
            name: "Compliance Reports",
            details: [
              "Framework-specific compliance reports",
              "Gap analysis documentation",
              "Control effectiveness reporting",
              "Audit preparation packages",
              "Regulatory submission formats",
            ],
          },
          {
            name: "Benchmark Scoring",
            details: [
              "Industry benchmark comparisons",
              "Maturity model scoring",
              "Peer group analysis",
              "Improvement recommendations",
              "Progress tracking over time",
            ],
          },
          {
            name: "Scheduled Reports",
            details: [
              "Automated report generation",
              "Email distribution lists",
              "Multiple format exports (PDF, Excel, CSV)",
              "Report templates and customization",
              "Delivery confirmation tracking",
            ],
          },
        ],
      },
    ],
  },
  {
    phase: "AI Trust & Governance",
    phaseId: "ai-trust-governance",
    icon: Brain,
    description: "Monitor AI agent compliance, trust scores, framework coverage, and audit trails across 10 regulatory frameworks",
    pages: [
      {
        title: "AI Trust Dashboard",
        path: "/ai-trust-dashboard",
        description: "Centralized view of AI agent trust posture, risk distribution, and compliance coverage",
        features: [
          {
            name: "Trust Score Ring",
            details: [
              "Composite trust score (0-100) based on control coverage, risk posture, and assessment freshness",
              "Color-coded thresholds: green (80+), amber (50-79), red (below 50)",
              "Weighted formula: control implementation (40%), low-risk agent ratio (30%), recent assessment coverage (30%)",
              "Real-time recalculation as agents and controls change",
            ],
          },
          {
            name: "Agent Registry Summary",
            details: [
              "Active, inactive, under review, deprecated, and quarantined agent counts",
              "Risk level distribution across all registered AI agents (critical, high, medium, low)",
              "Quick-view cards with color-coded status badges",
              "Click-through to full agent registry for detailed management",
            ],
          },
          {
            name: "Framework Coverage",
            details: [
              "Progress bars showing control implementation percentage per framework",
              "10 supported frameworks: GDPR, CCPA, HIPAA, SOC 2, ISO 27001, NIST CSF, MiCA, DORA, ISO 42001, EU AI Act",
              "ISO 42001 coverage: AI management system controls (A.4.2, A.6.2.4, A.6.2.6, A.7.3, A.8.4)",
              "EU AI Act coverage: Articles 9, 12, 13, 14, 15 mapped to agent-specific controls",
              "Visual indicators for fully compliant vs partially compliant vs not started frameworks",
            ],
          },
          {
            name: "Recent Audit Events",
            details: [
              "Table of the 20 most recent AI agent audit events with severity badges",
              "Event types: inference, training, data_access, model_update, policy_change, access_review, alert",
              "Expandable detail panels showing input data, output data, data accessed, and accountable user",
              "Click any row to reveal full event context for audit trail purposes",
              "Severity indicators: info, warning, error, critical",
            ],
          },
          {
            name: "Guardrail Status",
            details: [
              "Shows which agents have complete control mappings vs compliance gaps",
              "Percentage of controls implemented per agent",
              "Visual gap indicators for agents needing attention",
              "Direct links to control mapping configuration for each agent",
            ],
          },
        ],
      },
      {
        title: "AI Agent Registry",
        path: "/ai-governance",
        description: "Register, classify, and manage AI agents with risk assessments and control mappings",
        features: [
          {
            name: "Agent Registration",
            details: [
              "Register AI agents with name, type, purpose, model provider, and deployment environment",
              "Risk level classification: critical, high, medium, low",
              "Status lifecycle: active, inactive, under_review, deprecated, quarantined",
              "Data sensitivity tagging and processing purpose documentation",
            ],
          },
          {
            name: "Control Mapping Engine",
            details: [
              "Link each agent to specific framework requirements with implementation evidence",
              "15+ pre-seeded control mappings per agent across ISO 42001 and EU AI Act",
              "Control statuses: implemented, partially_implemented, planned, not_applicable",
              "Evidence attachment with blockchain anchoring support",
              "Gap analysis showing unmapped requirements",
            ],
          },
          {
            name: "Agent Audit Trail",
            details: [
              "Complete history of agent interactions, decisions, and data access",
              "Structured event logging with input/output capture",
              "Accountable user tracking for human oversight compliance (EU AI Act Art. 14)",
              "Filterable by event type, severity, and date range",
            ],
          },
        ],
      },
    ],
  },
  {
    phase: "Blockchain Compliance Readiness",
    phaseId: "blockchain-readiness",
    icon: Target,
    description: "Specialized compliance tools for blockchain and Web3 companies",
    pages: [
      {
        title: "Readiness Paths",
        path: "/readiness-paths",
        description: "Step-by-step compliance journeys for blockchain frameworks",
        features: [
          {
            name: "Framework Paths",
            details: [
              "MiCA (EU Crypto Regulation) - 8 steps",
              "SOC 2 Type II - 7 steps",
              "FATF Travel Rule - 6 steps",
              "HIPAA for Healthcare Blockchain - 5 steps",
              "Howey Test Analysis - 5 steps",
            ],
          },
          {
            name: "Progress Tracking",
            details: [
              "Completion percentage per path",
              "Milestone-based organization",
              "Estimated timeline per framework",
              "Resource links and documentation",
              "Business type matching",
            ],
          },
        ],
      },
      {
        title: "Compliance Playbooks",
        path: "/playbooks",
        description: "Tactical guides for specific compliance scenarios",
        features: [
          {
            name: "Available Playbooks",
            details: [
              "DSAR Response Handling (Beginner)",
              "Data Breach Response (Advanced)",
              "KYC/AML Implementation (Intermediate)",
              "Smart Contract Audit Prep (Advanced)",
              "Privacy Impact Assessment (Intermediate)",
            ],
          },
          {
            name: "Playbook Features",
            details: [
              "Difficulty ratings (Beginner/Intermediate/Advanced)",
              "Estimated completion time",
              "Step-by-step checklists",
              "Downloadable templates",
              "Progress persistence",
            ],
          },
        ],
      },
      {
        title: "Compliance Processes",
        path: "/compliance-processes",
        description: "Recurring compliance workflows with cadences",
        features: [
          {
            name: "Process Cadences",
            details: [
              "Daily: Transaction monitoring, Sanction screening",
              "Weekly: Privacy incident triage, DSAR queue",
              "Monthly: Policy review, Training checks",
              "Quarterly: Risk assessment, Vendor review",
              "Annually: Full audit, Re-certification",
            ],
          },
          {
            name: "Process Ownership",
            details: [
              "DPO - Data Protection oversight",
              "CISO - Security controls",
              "Compliance Officer - Regulatory compliance",
              "Legal Counsel - Legal obligations",
              "Operations Team - Day-to-day execution",
            ],
          },
        ],
      },
      {
        title: "Audit Readiness Dashboard",
        path: "/audit-readiness",
        description: "Real-time scoring and gap analysis",
        features: [
          {
            name: "Readiness Scoring",
            details: [
              "Percentage scores per framework",
              "Control implementation tracking",
              "Evidence coverage scoring",
              "Weighted by control criticality",
              "Real-time updates",
            ],
          },
          {
            name: "Gap Analysis",
            details: [
              "Identified compliance gaps",
              "Severity ratings (Critical/High/Medium/Low)",
              "Risk prioritization",
              "Remediation recommendations",
              "Actionable next steps",
            ],
          },
        ],
      },
    ],
  },
  {
    phase: "Blockchain & Web3 Domain",
    phaseId: "blockchain-web3",
    icon: Key,
    description: "Full blockchain compliance suite with 33 features for crypto exchanges, DeFi protocols, stablecoin issuers, DAOs, and NFT marketplaces",
    pages: [
      {
        title: "Blockchain Hub",
        path: "/crypto-shredding",
        description: "Central command center for blockchain compliance operations",
        features: [
          {
            name: "Unified Dashboard",
            details: [
              "Real-time compliance metrics for blockchain operations",
              "Smart contract monitoring status",
              "VASP licensing requirements tracker",
              "Stablecoin reserves compliance",
              "Quick navigation to all blockchain features",
            ],
          },
        ],
      },
      {
        title: "MiCA Compliance",
        path: "/mica-compliance",
        description: "EU Markets in Crypto-Assets Regulation compliance management",
        features: [
          {
            name: "MiCA Framework",
            details: [
              "Asset-referenced token requirements",
              "E-money token compliance",
              "Crypto-asset service provider licensing",
              "Whitepaper publication requirements",
              "Reserves and capital requirements tracking",
            ],
          },
        ],
      },
      {
        title: "Travel Rule Compliance",
        path: "/travel-rule",
        description: "FATF Travel Rule transaction monitoring and counterparty verification",
        features: [
          {
            name: "Travel Rule Requirements",
            details: [
              "Originator and beneficiary data collection",
              "VASP counterparty verification",
              "Transaction threshold monitoring (1000 EUR/USD)",
              "Sunrise issue handling for non-compliant jurisdictions",
              "Integration with Travel Rule protocols (TRISA, OpenVASP)",
            ],
          },
        ],
      },
      {
        title: "VASP Licensing",
        path: "/vasp-licensing",
        description: "Virtual Asset Service Provider licensing tracker across jurisdictions",
        features: [
          {
            name: "License Management",
            details: [
              "Multi-jurisdiction license tracking",
              "Application status monitoring",
              "Renewal deadline alerts",
              "Regulatory requirement mapping per jurisdiction",
              "Compliance evidence collection for applications",
            ],
          },
        ],
      },
      {
        title: "Smart Contract Security",
        path: "/smart-contract-security",
        description: "Smart contract audit management and security monitoring",
        features: [
          {
            name: "Security Controls",
            details: [
              "Audit report management and tracking",
              "Vulnerability severity classification",
              "Remediation workflow integration",
              "Re-audit scheduling and tracking",
              "Third-party auditor scorecard integration",
            ],
          },
        ],
      },
      {
        title: "Stablecoin Compliance",
        path: "/stablecoin-compliance",
        description: "Stablecoin issuer compliance including reserves and attestations",
        features: [
          {
            name: "Stablecoin Requirements",
            details: [
              "Reserve asset tracking and attestation",
              "Monthly audit requirement management",
              "Redemption mechanism compliance",
              "Issuer capital requirements",
              "MiCA e-money token specific rules",
            ],
          },
        ],
      },
      {
        title: "DeFi Risk Assessment",
        path: "/defi-risk",
        description: "Decentralized finance protocol risk analysis and compliance",
        features: [
          {
            name: "DeFi Compliance",
            details: [
              "Protocol risk scoring methodology",
              "Smart contract interaction analysis",
              "Liquidity pool compliance monitoring",
              "Flash loan attack vulnerability assessment",
              "Oracle dependency risk evaluation",
            ],
          },
        ],
      },
      {
        title: "NFT Compliance",
        path: "/nft-compliance",
        description: "Non-fungible token marketplace and creator compliance",
        features: [
          {
            name: "NFT Requirements",
            details: [
              "Creator KYC/AML requirements",
              "Secondary sale royalty compliance",
              "Copyright and IP verification tracking",
              "Money laundering red flag monitoring",
              "Platform liability assessment",
            ],
          },
        ],
      },
      {
        title: "Wallet Analytics",
        path: "/wallet-analytics",
        description: "Wallet address analysis and blockchain transaction monitoring",
        features: [
          {
            name: "Wallet Monitoring",
            details: [
              "Address risk scoring",
              "Transaction pattern analysis",
              "Sanctions list screening integration",
              "Darknet and mixer detection",
              "Cluster analysis for related addresses",
            ],
          },
        ],
      },
      {
        title: "Crypto-Shredding Demo",
        path: "/demo/crypto-shredding",
        description: "Interactive demonstration of cryptographic data destruction",
        features: [
          {
            name: "Proof Evidence Chain",
            details: [
              "7-step interactive demo walkthrough",
              "Pre-destruction snapshot capture",
              "HSM deletion receipt generation",
              "Post-destruction verification test",
              "Merkle tree logging for audit trail",
              "Recovery challenge proof demonstration",
              "Destruction certificate generation",
            ],
          },
        ],
      },
    ],
  },
  {
    phase: "Personalization Phase",
    phaseId: "personalization",
    icon: Layers,
    description: "Customize your dashboard experience with role-based views and personalized workflows",
    pages: [
      {
        title: "Dashboard Presets",
        path: "/dashboard",
        description: "Switch between 7 specialized dashboard views optimized for different compliance activities",
        features: [
          {
            name: "Selecting a Dashboard Preset",
            details: [
              "Click the preset selector dropdown in the top-right corner of your dashboard",
              "Choose from 7 available presets based on your current focus area",
              "Your selection is saved and persists across sessions",
              "Each preset rearranges widgets and prioritizes relevant metrics",
              "Role-based defaults are applied when no custom selection is made",
            ],
          },
          {
            name: "Compliance Overview (Default)",
            details: [
              "Balanced view of all compliance program metrics",
              "Framework completion scores across active regulations",
              "DSAR queue status and upcoming deadlines",
              "Training completion rates and policy review status",
              "Ideal for daily program monitoring and general oversight",
            ],
          },
          {
            name: "Audit Preparation",
            details: [
              "Evidence collection progress and gap analysis",
              "Control implementation status by framework",
              "Outstanding findings and remediation tracking",
              "Audit timeline and milestone visualization",
              "Pre-flight checklist completion status",
            ],
          },
          {
            name: "Executive Summary",
            details: [
              "High-level KPIs and trend indicators",
              "Program health score with component breakdown",
              "Risk exposure summary and mitigation progress",
              "Budget utilization and resource allocation",
              "Peer benchmarking comparisons",
            ],
          },
          {
            name: "Security Focus",
            details: [
              "Open incidents and severity distribution",
              "Access review queue and overdue items",
              "Vulnerability remediation progress",
              "Security control implementation status",
              "Threat intelligence alerts and notifications",
            ],
          },
          {
            name: "Privacy Focus",
            details: [
              "DSAR processing queue and SLA tracking",
              "Consent collection rates by jurisdiction",
              "DPIA/PIA pipeline and approval status",
              "Data inventory coverage and classification",
              "Cross-border transfer compliance status",
            ],
          },
          {
            name: "Risk Assessment",
            details: [
              "Risk register with heat map visualization",
              "Vendor risk scores and assessment status",
              "Control effectiveness ratings",
              "Emerging risk indicators and trends",
              "Mitigation action item tracking",
            ],
          },
          {
            name: "Daily Operations",
            details: [
              "Task queue prioritized by urgency",
              "Today's deadlines and calendar items",
              "Recent activity feed and notifications",
              "Quick action buttons for common tasks",
              "Team workload distribution overview",
            ],
          },
        ],
      },
      {
        title: "Today's Focus Widget",
        path: "/dashboard",
        description: "Personalized priority widget showing role-specific metrics and action items",
        features: [
          {
            name: "Understanding Today's Focus",
            details: [
              "The widget appears at the top of your dashboard",
              "Displays 5 key metrics tailored to your role",
              "Metrics update in real-time as you complete tasks",
              "Click any metric card to navigate to the relevant page",
              "Color-coded urgency levels: normal (gray), warning (amber), urgent (red)",
            ],
          },
          {
            name: "Overdue Items Count",
            details: [
              "Shows total number of items past their due date",
              "Includes DSARs, policy reviews, training, and assessments",
              "Urgent status (red) when count exceeds configured threshold",
              "Select to open a filtered view of all overdue items, sorted by escalation priority",
              "Sorted by how long each item has been overdue",
            ],
          },
          {
            name: "Pending Reviews",
            details: [
              "Count of items awaiting your review or approval",
              "Includes policies, DPIAs, vendor assessments, and evidence",
              "Shows average age of pending items",
              "Warning threshold triggered at 5+ pending items",
              "Direct link to review queue for immediate action",
            ],
          },
          {
            name: "Policy Compliance Percentage",
            details: [
              "Percentage of policies that are current and approved",
              "Factors in review dates, version status, and approvals",
              "Green when above 90%, amber 70-90%, red below 70%",
              "Drill-down shows policies requiring attention",
              "Tracks improvement or decline trends over time",
            ],
          },
          {
            name: "Role-Specific Focus Areas",
            details: [
              "DPO: DSAR due dates, DPIA pending, consent rates, incidents",
              "Compliance Officer: Controls pending, policies due, training gaps",
              "Auditor: Evidence missing, findings open, control gaps",
              "Security Architect: Incidents open, access reviews, vulnerabilities",
              "Executive Sponsor: Overall health score, audit status, risk summary",
            ],
          },
        ],
      },
      {
        title: "Workflow Modes",
        path: "/dashboard",
        description: "Activate specialized workflow modes that optimize the interface for specific compliance activities",
        features: [
          {
            name: "Activating Workflow Modes",
            details: [
              "Access workflow modes from the dashboard settings menu",
              "Only one workflow mode can be active at a time",
              "Active mode is indicated by a badge in the header",
              "Mode persists until manually deactivated",
              "Keyboard shortcut: Ctrl+Shift+W to toggle mode selector",
            ],
          },
          {
            name: "Audit Prep Mode",
            details: [
              "Optimized interface for preparing audit evidence packages",
              "Quick access to Evidence Library and Controls",
              "Gap analysis prominently displayed",
              "Evidence upload shortcuts in all relevant pages",
              "Audit timeline and milestone tracking in sidebar",
              "Framework-specific checklists auto-loaded",
            ],
          },
          {
            name: "Incident Response Mode",
            details: [
              "Streamlined interface for handling security incidents",
              "Incident timeline and communication log front-and-center",
              "Quick access to breach assessment tools",
              "Regulatory notification deadline calculator",
              "Contact list for response team and authorities",
              "Evidence preservation and chain of custody tools",
            ],
          },
          {
            name: "DSAR Processing Mode",
            details: [
              "Focused view for processing data subject requests",
              "Queue management with SLA countdown timers",
              "Identity verification workflow shortcuts",
              "Data collection templates by request type",
              "Response letter generation tools",
              "Bulk processing actions for similar requests",
            ],
          },
          {
            name: "Policy Review Mode",
            details: [
              "Interface optimized for policy review cycles",
              "Side-by-side version comparison tools",
              "Stakeholder feedback collection panel",
              "Approval workflow progress tracking",
              "Change log and revision history access",
              "Bulk approval actions for policy batches",
            ],
          },
          {
            name: "Vendor Assessment Mode",
            details: [
              "Streamlined vendor risk assessment workflow",
              "Questionnaire distribution and tracking",
              "Response review with scoring rubrics",
              "Contract clause verification checklists",
              "DPA and sub-processor registry updates",
              "Risk remediation action planning tools",
            ],
          },
        ],
      },
      {
        title: "Quick Access Panel",
        path: "/dashboard",
        description: "Navigation shortcuts that automatically adapt to your assigned role and current workflow",
        features: [
          {
            name: "Role-Based Navigation Adaptation",
            details: [
              "Quick Access panel in sidebar shows role-prioritized features",
              "Most frequently used features for your role appear first",
              "Live badge counts for items requiring attention",
              "Features re-order based on your usage patterns",
              "Pinned items persist across role changes",
            ],
          },
          {
            name: "Privacy Officer Quick Access",
            details: [
              "DSAR Management with pending request count",
              "Consent Hub with collection rate indicator",
              "DPIA queue with assessment status",
              "Data Inventory coverage percentage",
              "Regulatory Intelligence alerts badge",
            ],
          },
          {
            name: "Compliance Manager Quick Access",
            details: [
              "Controls Library with implementation gaps",
              "Policy Workspace with review due count",
              "Compliance Calendar with upcoming deadlines",
              "Training Center with completion rates",
              "Vendor Management with assessment queue",
            ],
          },
          {
            name: "Auditor Quick Access",
            details: [
              "Audit Center with active audit status",
              "Evidence Library with missing evidence count",
              "Enterprise Controls with gap indicators",
              "Audit Findings with open items count",
              "Pre-Flight Check with readiness score",
            ],
          },
          {
            name: "Customizing Quick Access",
            details: [
              "Right-click any feature to pin/unpin from Quick Access",
              "Drag and drop to reorder pinned items",
              "Maximum 10 items can be pinned at once",
              "Reset to role defaults from Settings menu",
              "Keyboard shortcuts assigned to top 5 items (Alt+1 through Alt+5)",
            ],
          },
        ],
      },
    ],
  },
];
const roleMatrix = [
  { role: "Admin", description: "Full organization control", permissions: ["All features", "User management", "Settings", "API keys", "Billing"], tier: "All tiers" },
  { role: "Compliance Officer", description: "Privacy program oversight", permissions: ["DSAR processing", "Policy approval", "DPIA sign-off", "Training admin", "Reports"], tier: "DIY+" },
  { role: "Auditor", description: "Read-only audit access", permissions: ["View all records", "Export reports", "Evidence library", "Audit logs"], tier: "Starter+" },
  { role: "Viewer", description: "Basic read-only access", permissions: ["View dashboards", "View policies", "View training"], tier: "All tiers" },
  { role: "DPO", description: "Data Protection Officer - legal authority", permissions: ["Regulatory sign-off", "Legal oversight", "DPIA approval", "Authority liaison"], tier: "Starter+" },
  { role: "Privacy Manager", description: "Program orchestration", permissions: ["Workflow management", "Evidence collection", "Team coordination", "Progress tracking"], tier: "Starter+" },
  { role: "Privacy Analyst", description: "Hands-on execution", permissions: ["DSAR processing", "Vendor reviews", "Data mapping", "Assessment support"], tier: "Professional+" },
  { role: "Security Architect", description: "Technical approvals", permissions: ["Data flow reviews", "Technical controls", "Remediation oversight", "Integration approval"], tier: "Enterprise+" },
  { role: "Data Steward", description: "Department-level governance", permissions: ["Data classification", "Department data governance", "Retention decisions"], tier: "Professional+" },
  { role: "Executive Sponsor", description: "Leadership oversight", permissions: ["Read-only KPI dashboards", "Approval override", "Strategic reports"], tier: "Enterprise+" },
];

const navigationSections = [
  {
    section: "DISCOVERY",
    description: "Map your data landscape",
    items: [
      { title: "Data Inventory", path: "/data-inventory", description: "Centralized registry of all data assets with classification and retention" },
      { title: "Data Discovery", path: "/data-discovery", description: "Automated PII detection, data classification, and source scanning" },
    ],
  },
  {
    section: "POLICY & LEGAL",
    description: "Build your policy framework",
    items: [
      { title: "Policies", path: "/policies", description: "Policy library with version control, review reminders, and export" },
      { title: "Legal Basis", path: "/legal-basis-justification", description: "GDPR Article 6 legal basis documentation and justification" },
      { title: "Privacy Impact (PIA)", path: "/pia", description: "Privacy Impact Assessments for new projects and changes" },
    ],
  },
  {
    section: "TECHNICAL",
    description: "Implement controls",
    items: [
      { title: "Controls", path: "/enterprise-controls", description: "1,390 privacy and security controls library" },
      { title: "Integrations", path: "/integrations/hub", description: "Third-party integration directory and setup" },
      { title: "Crypto-Shredding", path: "/crypto-shredding", description: "Cryptographic key-based data destruction" },
    ],
  },
  {
    section: "OPERATIONS",
    description: "Run your program",
    items: [
      { title: "DSAR Requests", path: "/dsar", description: "Data Subject Access Request management and tracking" },
      { title: "Consent", path: "/consent", description: "Consent management, cookie scanning, and geo-rules" },
      { title: "Vendors", path: "/vendor-management", description: "Third-party vendor inventory and contracts" },
      { title: "Incidents", path: "/incident-response", description: "Privacy incident logging and breach management" },
    ],
  },
  {
    section: "TESTING",
    description: "Validate & improve",
    items: [
      { title: "Audit Center", path: "/audit-center", description: "Audit planning, evidence collection, and findings" },
      { title: "Training", path: "/training", description: "Privacy training courses and completion tracking" },
    ],
  },
  {
    section: "CERTIFICATION",
    description: "Achieve compliance",
    items: [
      { title: "Evidence Library", path: "/evidence-library", description: "Centralized repository of compliance evidence" },
      { title: "Certifications", path: "/certification-tracking", description: "Track SOC 2, ISO 27001, and other certifications" },
      { title: "Reports", path: "/reports", description: "Report builder and scheduled report management" },
    ],
  },
  {
    section: "QUICK ACCESS",
    description: "Frequently accessed features with live badge counts",
    items: [
      { title: "DSAR Requests", path: "/dsar", description: "Active DSAR requests with live count badge" },
      { title: "Incidents", path: "/incident-response", description: "Open incidents with live count badge" },
      { title: "Training", path: "/training", description: "Training completion percentage badge" },
    ],
  },
  {
    section: "TOOLS",
    description: "Specialized tools and utilities",
    items: [
      { title: "Workflow Builder", path: "/workflow-builder", description: "Visual automation builder for compliance workflows" },
      { title: "Privacy Portal", path: "/privacy-portal-admin", description: "Public-facing privacy portal administration" },
      { title: "Regulatory Intel", path: "/regulatory-intelligence", description: "Real-time regulatory updates and alerts" },
      { title: "AI Governance", path: "/ai-governance", description: "EU AI Act compliance and AI risk management" },
      { title: "AI Trust Dashboard", path: "/ai-trust-dashboard", description: "AI agent trust scores, framework coverage, audit events, and guardrail status" },
      { title: "Blockchain Analytics", path: "/blockchain-analytics", description: "On-chain data monitoring and wallet analysis" },
      { title: "Compliance Calendar", path: "/compliance-calendar", description: "Regulatory deadlines and review schedules" },
      { title: "All Assessments", path: "/maturity-assessment", description: "Privacy program maturity scoring and all assessment types" },
    ],
  },
  {
    section: "HELP",
    description: "Resources and support",
    items: [
      { title: "AI Assistant", path: "/ai-assistant", description: "AI-powered compliance assistant and guidance" },
      { title: "Playbooks", path: "/implementation-playbook", description: "Step-by-step implementation guides" },
      { title: "Support", path: "/support", description: "Support tickets and help resources" },
    ],
  },
];

const troubleshootingIssues = [
  {
    id: "data-sync",
    title: "1. Data Sync Delays (Discovery to Inventory)",
    symptoms: ["New data sources not appearing in inventory", "Classification changes not reflected", "Sync status showing 'pending' for >30 minutes"],
    resolution: [
      "Navigate to Data Discovery > Sync Status panel",
      "Check last successful sync timestamp",
      "Click 'Force Sync' to trigger immediate synchronization",
      "Verify data source credentials are still valid",
      "Check for rate limiting on source systems",
    ],
    logs: "Navigate to Settings > Audit Log, filter by 'data_sync' event type",
    escalation: "If sync fails after 3 retry attempts or data volume exceeds 10,000 records",
  },
  {
    id: "notification-gaps",
    title: "2. Notification Gaps / Missing Alerts",
    symptoms: ["DSAR deadline alerts not received", "Policy review reminders missing", "Training completion notifications delayed"],
    resolution: [
      "Check notification preferences in Settings > Notifications",
      "Verify email delivery settings are correct",
      "Check spam/junk folders for platform emails",
      "Confirm notification bell shows recent items",
      "Review automation rules for disabled triggers",
    ],
    logs: "Navigate to Settings > Audit Log, filter by 'notification_sent' event type",
    escalation: "If system-critical alerts (breach, SLA) are not delivered within 15 minutes",
  },
  {
    id: "consent-banner",
    title: "3. Consent Banner Not Displaying",
    symptoms: ["Cookie banner not appearing on website", "Banner appears but consent not recorded", "Geo-rules not applying correctly"],
    resolution: [
      "Verify banner script is correctly installed on target site",
      "Check browser console for JavaScript errors",
      "Confirm domain is added to Consent > Cookie Scanner",
      "Review Geo-Rules configuration for correct regions",
      "Test in incognito mode to rule out cached consent",
    ],
    logs: "Navigate to Consent > Analytics for consent events, check scanner results",
    escalation: "If consent collection is completely non-functional across all domains",
  },
  {
    id: "dsar-sla",
    title: "4. DSAR SLA Warnings / Overdue Requests",
    symptoms: ["Multiple requests approaching deadline", "SLA tracker showing red status", "Automated reminders not triggering"],
    resolution: [
      "Review DSAR queue and sort by deadline",
      "Assign overdue requests to available team members",
      "Use bulk actions to update status on multiple requests",
      "Check identity verification is not blocking progress",
      "Generate partial response if full data not yet available",
    ],
    logs: "Navigate to DSAR > SLA Report for detailed timeline analysis",
    escalation: "If regulatory deadline will be missed or regulator inquiry received",
  },
  {
    id: "training-completion",
    title: "5. Training Completion Not Updating",
    symptoms: ["Completed courses showing as 'in progress'", "Certificates not generating", "Progress percentage stuck"],
    resolution: [
      "Have user clear browser cache and retry",
      "Check if all quiz questions were answered",
      "Verify minimum time requirements were met",
      "Review Training Admin > Completion Logs",
      "Manually mark complete if evidence exists",
    ],
    logs: "Navigate to Training > Admin > Completion Logs for event history",
    escalation: "If affecting more than 5 users or blocking compliance deadline",
  },
  {
    id: "health-score",
    title: "6. Health Score Unexpected Changes",
    symptoms: ["Score dropped significantly without known cause", "Metrics not matching actual completion", "Conflicting scores across dashboards"],
    resolution: [
      "Review Health Score breakdown on Executive Dashboard",
      "Check each component: Compliance (35%), Data Inventory (20%), Training (25%), DSAR (20%)",
      "Verify recent policy changes or expired items",
      "Check for overdue training assignments",
      "Review DSAR backlog impact on score",
    ],
    logs: "Navigate to Executive Dashboard > Health Score History for trend analysis",
    escalation: "If score calculation appears mathematically incorrect",
  },
  {
    id: "cookie-scanner",
    title: "7. Cookie Scanner Not Finding Cookies",
    symptoms: ["Scan completes but shows 0 cookies", "Missing known third-party cookies", "Scanner timeout errors"],
    resolution: [
      "Verify domain URL is correct (include https://)",
      "Check if site requires authentication to access",
      "Ensure site is not blocking scanner user agent",
      "Try scanning specific pages rather than root domain",
      "Review scanner logs for timeout or access errors",
    ],
    logs: "Navigate to Consent > Cookie Scanner > Scan History for detailed results",
    escalation: "If scanner infrastructure issue suspected (affects multiple domains)",
  },
  {
    id: "geo-rules",
    title: "8. Geo-Rule Not Applying",
    symptoms: ["Users in EU not seeing opt-in banner", "US users seeing wrong consent model", "Fallback rule always applying"],
    resolution: [
      "Verify geo-detection is enabled in Consent settings",
      "Check rule priority order (specific regions before GLOBAL)",
      "Test with VPN from target region",
      "Review IP geolocation accuracy settings",
      "Check for CDN caching of consent decisions",
    ],
    logs: "Navigate to Consent > Geo-Rules > Detection Log for IP mapping history",
    escalation: "If geo-detection service is returning incorrect locations",
  },
  {
    id: "policy-export",
    title: "9. Policy Export Failures",
    symptoms: ["Export button not responding", "Download produces corrupted file", "PDF generation timeout"],
    resolution: [
      "Try different export format (DOCX vs PDF)",
      "Check if policy contains large embedded images",
      "Clear browser cache and retry",
      "Try exporting from different browser",
      "Split large policies into sections",
    ],
    logs: "Navigate to Settings > Audit Log, filter by 'policy_export' event type",
    escalation: "If export consistently fails for all users on all policies",
  },
  {
    id: "webhook-delivery",
    title: "10. Webhook Delivery Failures",
    symptoms: ["Events not reaching destination", "Webhook status showing failures", "Retries exhausted"],
    resolution: [
      "Verify endpoint URL is correct and reachable",
      "Check endpoint returns 2xx status code",
      "Confirm HMAC signature validation is implemented",
      "Review webhook payload size limits",
      "Check for IP allowlisting requirements",
    ],
    logs: "Navigate to Integrations > Webhooks > Delivery Log for attempt history",
    escalation: "If webhook infrastructure issue (affects all webhooks)",
  },
  {
    id: "workflow-not-triggering",
    title: "11. Workflow Automation Not Triggering",
    symptoms: ["Configured workflows not executing", "Expected actions not firing", "Workflow status showing 'inactive'"],
    resolution: [
      "Navigate to Workflow Builder and verify workflow is enabled",
      "Check trigger conditions match current events",
      "Review workflow history for error messages",
      "Verify connected integrations are authenticated",
      "Test workflow manually using 'Run Now' button",
    ],
    logs: "Navigate to Workflow Builder > Execution History for detailed run logs",
    escalation: "If workflow engine is down or no workflows are executing system-wide",
  },
  {
    id: "certification-alerts-missing",
    title: "12. Certification Deadline Alerts Missing",
    symptoms: ["Approaching certification expirations not alerting", "Renewal reminders not received", "Dashboard not showing upcoming deadlines"],
    resolution: [
      "Navigate to Certification Tracking and verify alert settings",
      "Check that certification expiration dates are correctly entered",
      "Confirm notification preferences include certification events",
      "Review assigned owners for each certification",
      "Verify email delivery settings are correct",
    ],
    logs: "Navigate to Certification Tracking > Alert History for notification records",
    escalation: "If certification alerts are completely non-functional across all certifications",
  },
  {
    id: "discovery-scan-incomplete",
    title: "13. Data Discovery Scan Incomplete",
    symptoms: ["Scan stops before completing all sources", "Missing data from known sources", "Scan progress stuck at percentage"],
    resolution: [
      "Navigate to Data Discovery and check scan status details",
      "Verify source credentials and connection settings",
      "Check for rate limiting or access restrictions on source systems",
      "Review scan timeout settings for large data sources",
      "Try scanning sources individually to isolate issue",
    ],
    logs: "Navigate to Data Discovery > Scan Logs for detailed error messages",
    escalation: "If scan infrastructure issue or consistently fails across multiple sources",
  },
  {
    id: "staff-access-issues",
    title: "14. Staff Access / Permission Issues",
    symptoms: ["Staff member cannot access admin portal", "Role changes not taking effect", "Deactivated user still has access"],
    resolution: [
      "Navigate to Admin Portal > Staff Management",
      "Verify staff member status is 'Active'",
      "Check assigned role matches required permissions",
      "Review recent role change events in audit log",
      "If deactivated, verify all sessions were terminated",
      "Clear browser cache and cookies, then re-login",
    ],
    logs: "Navigate to Admin Portal > Audit Log, filter by 'staff.*' event types",
    escalation: "If access control system appears compromised or audit trail shows unauthorized changes",
  },
  {
    id: "ecosystem-sync-lag",
    title: "15. Ecosystem Sync Delays / Stale Data",
    symptoms: ["Dashboard metrics not updating after actions", "Health score unchanged after completing tasks", "Activity feed shows old events"],
    resolution: [
      "Check platform event bus status in Admin Portal > System Status",
      "Verify the triggering action completed successfully",
      "Force dashboard refresh using browser refresh",
      "Check if event handlers are responding (view event processing queue)",
      "Review health score component breakdown for which metric is lagging",
    ],
    logs: "Navigate to Admin Portal > System Status > Event Bus Logs for processing delays",
    escalation: "If event bus is down or processing queue exceeds 1000 pending events",
  },
  {
    id: "integration-connection-failure",
    title: "16. Integration Connection Failures",
    symptoms: ["Connector showing 'Disconnected' status", "Sync jobs failing for specific integration", "OAuth tokens expired"],
    resolution: [
      "Navigate to Integrations Hub and locate the failing connector",
      "Check connection health indicator (green/yellow/red)",
      "For OAuth connectors, click 'Reconnect' to refresh tokens",
      "Verify API credentials are still valid in source system",
      "Check for IP allowlisting requirements at integration endpoint",
      "Review connector-specific logs for error messages",
    ],
    logs: "Navigate to Integrations Hub > [Connector Name] > Connection Logs",
    escalation: "If multiple connectors failing simultaneously or OAuth provider service disruption",
  },
  {
    id: "workflow-template-issues",
    title: "17. Workflow Template Not Functioning",
    symptoms: ["Pre-built workflow not triggering", "Template actions not executing correctly", "Variables not populating in workflow steps"],
    resolution: [
      "Navigate to Workflow Builder and select the affected workflow",
      "Verify workflow is enabled (toggle in header)",
      "Check trigger conditions match expected event types",
      "Review each step for configuration errors (red indicators)",
      "Test with 'Run Now' using sample data",
      "Check connected integrations are authenticated",
    ],
    logs: "Navigate to Workflow Builder > Execution History for step-by-step logs",
    escalation: "If workflow engine infrastructure issue affecting all workflows",
  },
  {
    id: "ai-trust-dashboard",
    title: "18. AI Trust Dashboard Not Loading",
    symptoms: ["Trust dashboard showing error message", "Trust score not calculating", "Framework coverage bars empty", "Audit events not appearing"],
    resolution: [
      "Ensure your organization has AI agents registered via AI Governance > Agent Registry",
      "Run the seed process to populate default control mappings for new frameworks (ISO 42001, EU AI Act)",
      "Verify your subscription tier includes the AI Agent Governance feature",
      "Check that agents have control mappings assigned (empty mappings will show 0% coverage)",
      "Clear browser cache and reload the page",
    ],
    logs: "Check browser console for API errors; navigate to Settings > Audit Log, filter by 'ai_agent' event type",
    escalation: "If trust dashboard API is returning server errors (500) or data is inconsistent across portals",
  },
];

const glossaryTerms = [
  { term: "DSAR", definition: "Data Subject Access Request - A formal request from an individual to access, correct, or delete their personal data" },
  { term: "DPIA", definition: "Data Protection Impact Assessment - Required assessment for high-risk processing activities under GDPR" },
  { term: "PIA", definition: "Privacy Impact Assessment - Broader assessment of privacy risks for new projects or systems" },
  { term: "TIA", definition: "Transfer Impact Assessment - Assessment of risks when transferring data internationally" },
  { term: "LIA", definition: "Legitimate Interest Assessment - Balancing test for processing based on legitimate interests" },
  { term: "RoPA", definition: "Record of Processing Activities - Documentation of all processing activities as required by GDPR Article 30" },
  { term: "SCC", definition: "Standard Contractual Clauses - EU-approved contract terms for international data transfers" },
  { term: "DPO", definition: "Data Protection Officer - Designated official responsible for data protection compliance" },
  { term: "Crypto-Shredding", definition: "Data destruction method that deletes encryption keys to render data unreadable" },
  { term: "Consent Banner", definition: "Website overlay requesting user consent for cookies and tracking technologies" },
  { term: "Geo-Rule", definition: "Location-based consent configuration that applies different rules by region" },
  { term: "Health Score", definition: "Composite metric (0-100) calculated from 4 weighted components: Compliance (35%), Data Inventory (20%), Training (25%), DSAR (20%)" },
  { term: "SLA", definition: "Service Level Agreement - Defined response time requirements for requests" },
  { term: "Webhook", definition: "HTTP callback that delivers real-time event notifications to external systems" },
  { term: "API Key", definition: "Authentication credential for programmatic access to platform APIs" },
  { term: "Workflow Builder", definition: "Visual tool for creating automated compliance workflows with 30 pre-built templates" },
  { term: "Data Discovery", definition: "Automated scanning and classification of data across systems" },
  { term: "Certification Tracking", definition: "System for managing compliance certifications and audit readiness" },
  { term: "Platform Event", definition: "System-generated event (26 types across 8 categories) that triggers notifications, health score updates, and workflow automation" },
  { term: "Ecosystem Sync", definition: "Real-time synchronization of data and events across all platform features via the event bus" },
  { term: "Lazy Loading", definition: "Performance optimization technique where connectors load on-demand rather than at startup" },
  { term: "Staff Lifecycle", definition: "The complete journey of platform staff from creation through role changes to deactivation, with full audit trail" },
  { term: "Controls Library", definition: "Comprehensive collection of 1,390 privacy and security controls mapped across multiple compliance frameworks" },
  { term: "Activity Feed", definition: "Real-time stream of platform events and user actions displayed on dashboards" },
  { term: "AI Trust Score", definition: "Composite metric (0-100) calculated from control implementation coverage (40%), low-risk agent ratio (30%), and recent assessment coverage (30%)" },
  { term: "AI Agent Registry", definition: "Centralized inventory of all AI agents with risk classification, status lifecycle, and regulatory control mappings" },
  { term: "Control Mapping", definition: "Linkage between an AI agent and specific regulatory framework requirements, with implementation status and evidence" },
  { term: "Guardrail Status", definition: "Indicator of whether an AI agent has complete control mappings across applicable frameworks or has compliance gaps" },
  { term: "ISO 42001", definition: "International standard for AI Management Systems, providing requirements for establishing, implementing, and improving AI governance" },
  { term: "EU AI Act", definition: "European Union regulation on artificial intelligence, classifying AI systems by risk level and imposing requirements for transparency, human oversight, and accountability" },
  { term: "SOC 2 Type I", definition: "Point-in-time audit report evaluating the design and implementation of an organization's controls, with evidence records and exception register" },
  { term: "Audit Event", definition: "Logged record of an AI agent interaction including event type, severity, input/output data, data accessed, and accountable user" },
  { term: "BYOK", definition: "Bring Your Own Key — allows organizations to use their own AWS KMS encryption keys for data protection" },
];

const apiEndpoints = [
  { method: "GET", endpoint: "/api/dsar", description: "List all DSAR requests with filtering and pagination" },
  { method: "POST", endpoint: "/api/dsar", description: "Create a new DSAR request" },
  { method: "PATCH", endpoint: "/api/dsar/:id", description: "Update DSAR request status or details" },
  { method: "GET", endpoint: "/api/data-inventory", description: "List data inventory items" },
  { method: "POST", endpoint: "/api/data-inventory", description: "Add new data inventory item" },
  { method: "GET", endpoint: "/api/policies", description: "List all policies with version history" },
  { method: "POST", endpoint: "/api/policies", description: "Create new policy" },
  { method: "GET", endpoint: "/api/consent/records", description: "Retrieve consent records" },
  { method: "GET", endpoint: "/api/cookie-scanners", description: "List cookie scanner configurations" },
  { method: "POST", endpoint: "/api/cookie-scanners/:id/scan", description: "Trigger cookie scan for domain" },
  { method: "GET", endpoint: "/api/geo-consent-rules", description: "List geo-consent rules" },
  { method: "GET", endpoint: "/api/incidents", description: "List privacy incidents" },
  { method: "POST", endpoint: "/api/incidents", description: "Log new privacy incident" },
  { method: "GET", endpoint: "/api/training/courses", description: "List training courses" },
  { method: "GET", endpoint: "/api/webhooks", description: "List webhook configurations" },
  { method: "POST", endpoint: "/api/webhooks", description: "Create new webhook subscription" },
  { method: "GET", endpoint: "/api/data-discovery", description: "Get data discovery scan results" },
  { method: "POST", endpoint: "/api/data-discovery/scan", description: "Trigger new data discovery scan" },
  { method: "GET", endpoint: "/api/workflows", description: "List all workflows" },
  { method: "POST", endpoint: "/api/workflows", description: "Create new workflow" },
  { method: "GET", endpoint: "/api/certifications", description: "List certification tracking items" },
  { method: "POST", endpoint: "/api/certifications", description: "Add new certification" },
  { method: "GET", endpoint: "/api/ai-agent-governance/trust-dashboard", description: "AI Trust Dashboard metrics for current organization" },
  { method: "GET", endpoint: "/api/ai-agent-governance/agents", description: "List all registered AI agents with risk and status" },
  { method: "POST", endpoint: "/api/ai-agent-governance/agents", description: "Register a new AI agent" },
  { method: "GET", endpoint: "/api/ai-agent-governance/agents/:id/control-mappings", description: "List control mappings for an agent" },
  { method: "POST", endpoint: "/api/ai-agent-governance/agents/:id/control-mappings", description: "Add control mapping to an agent" },
  { method: "GET", endpoint: "/api/ai-agent-governance/agents/:id/audit-events", description: "List audit events for an agent" },
  { method: "POST", endpoint: "/api/ai-agent-governance/agents/:id/audit-events", description: "Log an audit event for an agent" },
];

const automationEvents = [
  { event: "dsar.submitted", description: "New DSAR request submitted", actions: ["Notify compliance team", "Start SLA timer", "Log audit event"], category: "DSAR" },
  { event: "dsar.completed", description: "DSAR request fulfilled", actions: ["Send confirmation", "Archive response", "Log completion"], category: "DSAR" },
  { event: "dsar.overdue", description: "DSAR deadline passed without completion", actions: ["Escalate to manager", "Alert leadership", "Log overdue event"], category: "DSAR" },
  { event: "policy.created", description: "New policy document created", actions: ["Notify stakeholders", "Start review workflow", "Log creation"], category: "Policy" },
  { event: "policy.approved", description: "Policy approved and published", actions: ["Notify stakeholders", "Update version", "Recalculate health score"], category: "Policy" },
  { event: "policy.updated", description: "Existing policy modified", actions: ["Track version change", "Notify reviewers", "Log modification"], category: "Policy" },
  { event: "consent.recorded", description: "New consent preference recorded", actions: ["Log consent", "Sync to downstream systems", "Update analytics"], category: "Consent" },
  { event: "consent.withdrawn", description: "User withdrew consent", actions: ["Pause processing", "Notify relevant teams", "Log withdrawal"], category: "Consent" },
  { event: "discovery.scan_completed", description: "Data discovery scan finished", actions: ["Update inventory", "Notify team", "Recalculate inventory score"], category: "Discovery" },
  { event: "discovery.pii_detected", description: "Sensitive data detected during scan", actions: ["Alert compliance", "Flag for review", "Create classification task"], category: "Discovery" },
  { event: "discovery.synced_to_inventory", description: "Discovered data synced to inventory", actions: ["Update asset registry", "Link to data flows", "Recalculate health score"], category: "Discovery" },
  { event: "training.completed", description: "Training course completed", actions: ["Issue certificate", "Update records", "Recalculate training score"], category: "Training" },
  { event: "training.overdue", description: "Training deadline passed without completion", actions: ["Reminder to user", "Notify manager", "Reduce training score"], category: "Training" },
  { event: "incident.reported", description: "Privacy incident logged", actions: ["Alert team", "Start assessment", "Log event"], category: "Incident" },
  { event: "incident.resolved", description: "Incident marked as resolved", actions: ["Archive incident", "Generate lessons learned", "Update metrics"], category: "Incident" },
  { event: "health.score_changed", description: "Health score significant change", actions: ["Alert leadership", "Generate report", "Trigger dashboard update"], category: "Health" },
  { event: "health.threshold_breach", description: "Health score fell below threshold", actions: ["Escalate to DPO", "Create remediation plan", "Alert stakeholders"], category: "Health" },
  { event: "cookie_scanner.scan_completed", description: "Cookie scan finished for property", actions: ["Update cookie inventory", "Compare to baseline", "Generate compliance report"], category: "Consent" },
  { event: "cookie_scanner.property_added", description: "New web property added for scanning", actions: ["Schedule initial scan", "Configure geo-rules", "Notify owner"], category: "Consent" },
  { event: "geo_rule.created", description: "New geo-consent rule created", actions: ["Apply to properties", "Log configuration", "Test rule application"], category: "Consent" },
  { event: "geo_rule.updated", description: "Geo-consent rule modified", actions: ["Update affected properties", "Log change", "Notify compliance"], category: "Consent" },
  { event: "staff.created", description: "New platform staff member added", actions: ["Send welcome email", "Log access grant", "Notify admin"], category: "Staff" },
  { event: "staff.role_changed", description: "Staff member role updated", actions: ["Update permissions", "Log role change", "Notify affected parties"], category: "Staff" },
  { event: "staff.deactivated", description: "Staff member account deactivated", actions: ["Revoke access", "Archive sessions", "Log deactivation"], category: "Staff" },
  { event: "staff.reactivated", description: "Staff member account reactivated", actions: ["Restore access", "Send notification", "Log reactivation"], category: "Staff" },
  { event: "workflow.triggered", description: "Workflow automation started", actions: ["Log execution", "Track progress", "Monitor SLAs"], category: "Workflow" },
  { event: "soc2.evidence_uploaded", description: "SOC 2 Type I evidence record submitted", actions: ["Link to control", "Notify auditor", "Update readiness score"], category: "Certification" },
  { event: "soc2.exception_logged", description: "SOC 2 exception registered", actions: ["Create remediation task", "Notify control owner", "Log exception"], category: "Certification" },
  { event: "ai_agent.registered", description: "New AI agent registered in governance registry", actions: ["Notify compliance team", "Seed default control mappings", "Log registration"], category: "AI Governance" },
  { event: "ai_agent.status_changed", description: "AI agent status updated (active, quarantined, etc.)", actions: ["Update trust score", "Notify stakeholders", "Log status change"], category: "AI Governance" },
  { event: "ai_agent.control_mapped", description: "Control mapping added or updated for AI agent", actions: ["Recalculate framework coverage", "Update trust score", "Log mapping change"], category: "AI Governance" },
  { event: "ai_agent.audit_event", description: "AI agent interaction logged with full context", actions: ["Append to audit trail", "Check threshold alerts", "Update dashboard metrics"], category: "AI Governance" },
  { event: "ai_agent.risk_escalated", description: "AI agent risk level increased", actions: ["Alert compliance team", "Trigger review workflow", "Update trust score"], category: "AI Governance" },
];

const supportContacts = [
  { tier: "Tier 1", channel: "Self-Service", response: "Immediate", scope: "Knowledge base, in-app help, community forum", contact: "support.halogate.io" },
  { tier: "Tier 2", channel: "Support Tickets", response: "Business hours", scope: "Technical issues, configuration help, bug reports", contact: "support@halogate.io" },
  { tier: "Tier 3", channel: "Priority Support", response: "Prioritized", scope: "Critical issues, service outages, security incidents", contact: "priority@halogate.io" },
  { tier: "Tier 4", channel: "Account Manager", response: "Direct access", scope: "Enterprise escalations, strategic issues", contact: "Assigned AM contact" },
];

export default function CustomerPortalManual() {
  const { isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSection, setActiveSection] = useState("purpose");
  const contentRef = useRef<HTMLDivElement>(null);

  const filteredTOC = useMemo(() => {
    if (!searchQuery) return tableOfContents;
    return tableOfContents.filter((item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="min-h-screen">
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-break { page-break-before: always; }
          body { font-size: 11pt; }
          h1 { font-size: 18pt; }
          h2 { font-size: 14pt; }
          h3 { font-size: 12pt; }
        }
      `}</style>

      <div className="flex flex-col lg:flex-row gap-6">
        <aside className="lg:w-72 shrink-0 no-print">
          <Card className="sticky top-0">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Table of Contents
              </CardTitle>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search sections..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8"
                  data-testid="input-toc-search"
                />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[calc(100vh-280px)]">
                <div className="space-y-1 p-3">
                  {filteredTOC.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => scrollToSection(item.id)}
                      className={`w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md text-left transition-colors ${
                        activeSection === item.id
                          ? "bg-primary/10 text-primary font-medium"
                          : "hover-elevate"
                      }`}
                      data-testid={`link-toc-${item.id}`}
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.title}</span>
                    </button>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </aside>

        <main className="flex-1 min-w-0" ref={contentRef}>
          <Card className="mb-6 no-print">
            <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
              <div>
                <CardTitle className="text-2xl flex items-center gap-2">
                  <FileText className="h-6 w-6" />
                  Customer Portal Operations Manual
                </CardTitle>
                <CardDescription>
                  Comprehensive guide for portal operators during handoff and ongoing monitoring
                </CardDescription>
              </div>
              <Button onClick={handlePrintPDF} className="gap-2" data-testid="button-download-pdf">
                <Printer className="h-4 w-4" />
                Download PDF
              </Button>
            </CardHeader>
          </Card>

          <div className="hidden print:block mb-8 border-b pb-6">
            <div className="flex items-center gap-4 mb-4">
              <img
                src={halogateLogoUrl}
                alt="Halogate"
                className="h-12 w-12 rounded-md object-cover"
              />
              <div>
                <h1 className="text-3xl font-bold">Customer Portal Operations Manual</h1>
                <p className="text-muted-foreground">Halogate Privacy Compliance Platform</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">Version 1.0 | December 2025</p>
          </div>

          <div className="space-y-8">
            <section id="purpose" className="scroll-mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    1. Purpose & Audience
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-2">Document Scope</h3>
                    <p className="text-muted-foreground">
                      This Operations Manual provides comprehensive guidance for Customer Portal Operators responsible for managing the Halogate Privacy Compliance Platform. It covers all 40+ features organized across 6 navigation sections, with detailed procedures for daily operations, troubleshooting, and escalation.
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Intended Audience</h3>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                      <li>Privacy Operations Team Members</li>
                      <li>Compliance Officers managing the platform</li>
                      <li>IT Administrators providing support</li>
                      <li>New team members during onboarding</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Handoff Responsibilities</h3>
                    <p className="text-muted-foreground mb-2">
                      During shift handoffs, operators must:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                      <li>Review open DSAR requests and approaching deadlines</li>
                      <li>Check health score and any anomalies</li>
                      <li>Document any ongoing issues or investigations</li>
                      <li>Verify automation systems are functioning</li>
                      <li>Confirm notification delivery is active</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Monitoring Function Role</h3>
                    <p className="text-muted-foreground">
                      Portal operators serve as the first line of defense for compliance monitoring. Key responsibilities include monitoring dashboards for anomalies, responding to automated alerts, processing incoming requests, maintaining documentation, and escalating issues according to defined procedures.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </section>

            <section id="access" className="scroll-mt-6 print-break">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    2. Access & Authentication
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-2">Login Process</h3>
                    <p className="text-muted-foreground mb-3">
                      The platform uses Replit Auth with OpenID Connect for secure single sign-on authentication. Users authenticate through their organization's identity provider.
                    </p>
                    <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
                      <li>Navigate to the platform URL</li>
                      <li>Click "Log in with Replit" button</li>
                      <li>Complete authentication with your credentials</li>
                      <li>System verifies role assignment and grants access</li>
                      <li>User is directed to their default dashboard</li>
                    </ol>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-3">Role Matrix</h3>
                    <p className="text-muted-foreground mb-3 text-sm">
                      The platform offers 10 specialized roles with tier-based availability. Higher subscription tiers unlock additional specialist roles for growing teams.
                    </p>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Role</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead>Key Permissions</TableHead>
                          <TableHead>Available From</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {roleMatrix.map((role) => (
                          <TableRow key={role.role}>
                            <TableCell className="font-medium">
                              <Badge variant="outline">{role.role}</Badge>
                            </TableCell>
                            <TableCell>{role.description}</TableCell>
                            <TableCell>
                              <ul className="list-disc list-inside text-sm">
                                {role.permissions.map((perm, i) => (
                                  <li key={i}>{perm}</li>
                                ))}
                              </ul>
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary" className="text-xs">{role.tier}</Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertTitle>Session Security</AlertTitle>
                    <AlertDescription>
                      Sessions automatically expire after 24 hours of inactivity. Users are required to re-authenticate for sensitive operations such as API key generation or user management.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </section>

            <section id="navigation" className="scroll-mt-6 print-break">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Home className="h-5 w-5" />
                    3. Portal Navigation
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-2">Sidebar Organization</h3>
                    <p className="text-muted-foreground mb-4">
                      The platform uses a 6-section collapsible sidebar following industry-standard dashboard patterns. Each section groups related features for efficient navigation.
                    </p>
                    
                    <Accordion type="multiple" defaultValue={["OVERVIEW"]} className="w-full">
                      {navigationSections.map((section) => (
                        <AccordionItem key={section.section} value={section.section}>
                          <AccordionTrigger className="text-left" data-testid={`accordion-nav-${section.section.toLowerCase()}`}>
                            <div>
                              <span className="font-semibold">{section.section}</span>
                              <span className="text-muted-foreground ml-2 text-sm">
                                ({section.items.length} items)
                              </span>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent>
                            <p className="text-muted-foreground mb-3">{section.description}</p>
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Feature</TableHead>
                                  <TableHead>Path</TableHead>
                                  <TableHead>Description</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {section.items.map((item) => (
                                  <TableRow key={item.path}>
                                    <TableCell className="font-medium">{item.title}</TableCell>
                                    <TableCell>
                                      <code className="text-xs bg-muted px-1 py-0.5 rounded">{item.path}</code>
                                    </TableCell>
                                    <TableCell className="text-sm">{item.description}</TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Header Controls</h3>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                      <li><strong>Sidebar Toggle:</strong> Collapse/expand navigation sidebar</li>
                      <li><strong>Admin View:</strong> Quick access to admin portal (if authorized)</li>
                      <li><strong>Notifications:</strong> Bell icon for in-app alerts and updates</li>
                      <li><strong>Theme Toggle:</strong> Switch between light and dark mode</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Data Refresh Behavior</h3>
                    <p className="text-muted-foreground">
                      Dashboard data refreshes automatically every 5 minutes. Manual refresh is available via the refresh button on each card. Real-time updates are pushed for critical events (new DSARs, incidents, SLA warnings).
                    </p>
                  </div>
                </CardContent>
              </Card>
            </section>

            <section id="dashboards" className="scroll-mt-6 print-break">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="h-5 w-5" />
                    4. Core Dashboards
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-2">Home / Lifecycle Dashboard</h3>
                    <p className="text-muted-foreground mb-3">
                      The primary landing page showing overall compliance health and pending actions.
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                      <li><strong>Health Score Widget:</strong> Composite score with trend indicator</li>
                      <li><strong>Open Tasks:</strong> Pending items requiring attention</li>
                      <li><strong>Recent Activity:</strong> Timeline of recent platform events</li>
                      <li><strong>Quick Actions:</strong> Shortcuts to common operations</li>
                      <li><strong>Upcoming Deadlines:</strong> Calendar-based deadline view</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Executive Dashboard</h3>
                    <p className="text-muted-foreground mb-3">
                      High-level metrics designed for leadership reporting and board presentations.
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                      <li><strong>Overall Compliance Score:</strong> Organization-wide compliance percentage</li>
                      <li><strong>Risk Posture:</strong> Current risk level with trend</li>
                      <li><strong>Key Metrics:</strong> DSARs processed, policies active, training completion</li>
                      <li><strong>Trend Charts:</strong> Historical performance over 6-12 months</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-3">Health Score Interpretation</h3>
                    <p className="text-muted-foreground mb-3">
                      The Health Score is a weighted composite of four components:
                    </p>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Component</TableHead>
                          <TableHead>Weight</TableHead>
                          <TableHead>Measures</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">Compliance</TableCell>
                          <TableCell>35%</TableCell>
                          <TableCell>Control implementation, policy coverage, assessment completion</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Data Inventory</TableCell>
                          <TableCell>20%</TableCell>
                          <TableCell>Inventory completeness, classification coverage, retention compliance</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Training</TableCell>
                          <TableCell>25%</TableCell>
                          <TableCell>Course completion rates, overdue assignments, certification status</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">DSAR</TableCell>
                          <TableCell>20%</TableCell>
                          <TableCell>SLA compliance, backlog size, response quality</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-3">Status Indicators</h3>
                    <div className="grid gap-3">
                      <div className="flex items-center gap-3">
                        <Badge className="bg-green-500/10 text-green-600 border-green-500/20">Healthy</Badge>
                        <span className="text-muted-foreground">Score 70 or higher - All systems operating normally</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">At Risk</Badge>
                        <span className="text-muted-foreground">Score 50-69 - Attention required, potential issues developing</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge className="bg-red-500/10 text-red-600 border-red-500/20">Critical</Badge>
                        <span className="text-muted-foreground">Score below 50 - Immediate action required</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>

            <section id="dsar" className="scroll-mt-6 print-break">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    5. DSAR Operations
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-2">Request Intake Workflow</h3>
                    <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
                      <li>Request received via Privacy Portal, email, or manual entry</li>
                      <li>System assigns unique ticket ID and starts SLA timer</li>
                      <li>Auto-classification of request type</li>
                      <li>Assignment to appropriate team member (manual or rule-based)</li>
                      <li>Identity verification initiated</li>
                      <li>Data collection from identified sources</li>
                      <li>Review and redaction of third-party data</li>
                      <li>Response delivery via secure portal</li>
                      <li>Confirmation and archival</li>
                    </ol>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-3">Request Types</h3>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Type</TableHead>
                          <TableHead>GDPR Article</TableHead>
                          <TableHead>SLA</TableHead>
                          <TableHead>Description</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">Access</TableCell>
                          <TableCell>Art. 15</TableCell>
                          <TableCell>30 days</TableCell>
                          <TableCell>Provide copy of all personal data held</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Deletion</TableCell>
                          <TableCell>Art. 17</TableCell>
                          <TableCell>30 days</TableCell>
                          <TableCell>Erase personal data (Right to be Forgotten)</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Rectification</TableCell>
                          <TableCell>Art. 16</TableCell>
                          <TableCell>30 days</TableCell>
                          <TableCell>Correct inaccurate personal data</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Portability</TableCell>
                          <TableCell>Art. 20</TableCell>
                          <TableCell>30 days</TableCell>
                          <TableCell>Transfer data to another controller</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">SLA Tracking</h3>
                    <p className="text-muted-foreground mb-2">
                      The DSAR SLA Tracker provides real-time visibility into request status:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                      <li><strong>Green:</strong> More than 7 days remaining</li>
                      <li><strong>Yellow:</strong> 3-7 days remaining - Warning state</li>
                      <li><strong>Red:</strong> Less than 3 days or overdue - Critical</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Identity Verification</h3>
                    <p className="text-muted-foreground mb-2">
                      Before processing any request, verify the requestor's identity using a minimum of two factors:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                      <li>Email verification (link sent to registered email)</li>
                      <li>Account credentials (if registered user)</li>
                      <li>Government ID (for high-sensitivity requests)</li>
                      <li>Knowledge-based questions (last transaction, account details)</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </section>

            <section id="data-inventory" className="scroll-mt-6 print-break">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5" />
                    6. Data Inventory & Discovery
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-3">4-Level Classification System</h3>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Level</TableHead>
                          <TableHead>Color</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead>Examples</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell><Badge variant="outline">Public</Badge></TableCell>
                          <TableCell>Green</TableCell>
                          <TableCell>Information intended for public disclosure</TableCell>
                          <TableCell>Marketing materials, press releases</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell><Badge variant="outline">Internal</Badge></TableCell>
                          <TableCell>Blue</TableCell>
                          <TableCell>General business information for employees</TableCell>
                          <TableCell>Policies, procedures, org charts</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell><Badge variant="outline">Confidential</Badge></TableCell>
                          <TableCell>Orange</TableCell>
                          <TableCell>Sensitive business or personal data</TableCell>
                          <TableCell>Customer PII, financial records</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell><Badge variant="outline">Secret</Badge></TableCell>
                          <TableCell>Red</TableCell>
                          <TableCell>Highly sensitive, restricted access</TableCell>
                          <TableCell>Encryption keys, health records, credentials</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-3">9 PII Categories</h3>
                    <div className="grid grid-cols-3 gap-2">
                      {["Email", "Phone", "SSN", "Credit Card", "Address", "Name", "IP Address", "Health Records", "Financial Data"].map((cat) => (
                        <Badge key={cat} variant="secondary">{cat}</Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Sync to Inventory Process</h3>
                    <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
                      <li>Navigate to Data Discovery page</li>
                      <li>Review discovered data sources and classifications</li>
                      <li>Validate PII detection accuracy</li>
                      <li>Click "Sync to Inventory" button</li>
                      <li>Confirm sync operation (creates/updates inventory records)</li>
                      <li>Review sync results in Data Inventory</li>
                    </ol>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Classification Heatmap</h3>
                    <p className="text-muted-foreground">
                      The heatmap provides a visual representation of data classification distribution across all data sources. Darker cells indicate higher concentrations of sensitive data, helping identify areas requiring additional controls or monitoring.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </section>

            <section id="consent" className="scroll-mt-6 print-break">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Cookie className="h-5 w-5" />
                    7. Consent & Cookie Governance
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-3">6 Consent Management Tabs</h3>
                    <Accordion type="single" collapsible>
                      <AccordionItem value="categories">
                        <AccordionTrigger data-testid="accordion-consent-categories">Cookie Categories</AccordionTrigger>
                        <AccordionContent>
                          Define and manage cookie categories (Essential, Analytics, Marketing, Functional). Each category can be set as required or optional, with custom descriptions and linked cookies.
                        </AccordionContent>
                      </AccordionItem>
                      <AccordionItem value="records">
                        <AccordionTrigger data-testid="accordion-consent-records">Consent Records</AccordionTrigger>
                        <AccordionContent>
                          View and export all consent records with timestamp, user identifier, consent choices, and consent version. Records are immutable for audit purposes.
                        </AccordionContent>
                      </AccordionItem>
                      <AccordionItem value="analytics">
                        <AccordionTrigger data-testid="accordion-consent-analytics">Analytics</AccordionTrigger>
                        <AccordionContent>
                          Dashboard showing consent rates by category, geographic distribution, opt-in vs opt-out trends, and banner interaction metrics.
                        </AccordionContent>
                      </AccordionItem>
                      <AccordionItem value="banner">
                        <AccordionTrigger data-testid="accordion-consent-banner">Banner Preview</AccordionTrigger>
                        <AccordionContent>
                          Live preview of consent banner appearance. Customize colors, text, button styles, and positioning. Test across desktop and mobile views.
                        </AccordionContent>
                      </AccordionItem>
                      <AccordionItem value="scanner">
                        <AccordionTrigger data-testid="accordion-consent-scanner">Cookie Scanner</AccordionTrigger>
                        <AccordionContent>
                          Add domains to scan, trigger on-demand scans, and review discovered cookies. Scanner automatically categorizes cookies and identifies unknown third-party trackers.
                        </AccordionContent>
                      </AccordionItem>
                      <AccordionItem value="geo">
                        <AccordionTrigger data-testid="accordion-consent-georules">Geo-Rules</AccordionTrigger>
                        <AccordionContent>
                          Configure region-specific consent rules. Pre-seeded rules include EU/GDPR (opt-in), US-CA/CCPA (opt-out), BR/LGPD (opt-in), US General (notice-only), and GLOBAL fallback.
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Cookie Scanner Operation</h3>
                    <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
                      <li>Navigate to Consent Orchestration {">"} Cookie Scanner tab</li>
                      <li>Click "Add Property" and enter domain URL</li>
                      <li>Click "Scan Now" to initiate scan</li>
                      <li>Review results showing cookies by category</li>
                      <li>Categorize any unknown cookies</li>
                      <li>Update cookie policy documentation</li>
                    </ol>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Banner Customization</h3>
                    <p className="text-muted-foreground">
                      The banner editor supports customization of colors (primary, secondary, background), typography (font family selection), button styles (rounded, square, pill), positioning (bottom, top, center modal), and custom CSS for advanced styling.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </section>

            <section id="policy-training" className="scroll-mt-6 print-break">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileCheck className="h-5 w-5" />
                    8. Policy & Training
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-2">Policy Lifecycle Management</h3>
                    <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
                      <li><strong>Draft:</strong> Initial creation or revision in progress</li>
                      <li><strong>Review:</strong> Submitted for stakeholder review</li>
                      <li><strong>Approved:</strong> Approved by designated authority</li>
                      <li><strong>Published:</strong> Active and visible to organization</li>
                      <li><strong>Archived:</strong> Superseded by newer version</li>
                    </ol>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Version Control</h3>
                    <p className="text-muted-foreground mb-2">
                      All policy changes are tracked with full version history:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                      <li>Each version is immutable once published</li>
                      <li>View diff between versions</li>
                      <li>Rollback to previous versions if needed</li>
                      <li>Export any version to DOCX or PDF</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Review Reminders</h3>
                    <p className="text-muted-foreground">
                      Policies have configurable review cycles (typically annual). The system sends automated reminders to policy owners 30, 14, and 7 days before review due dates. Overdue reviews impact the compliance health score.
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Training Administration</h3>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                      <li><strong>Course Assignment:</strong> Assign courses to individuals, roles, or departments</li>
                      <li><strong>Completion Tracking:</strong> Real-time progress and completion status</li>
                      <li><strong>Certificates:</strong> Auto-generated upon successful completion</li>
                      <li><strong>Recertification:</strong> Automatic re-assignment based on validity periods</li>
                      <li><strong>Reporting:</strong> Completion rates, overdue assignments, quiz scores</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </section>

            <section id="incident" className="scroll-mt-6 print-break">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5" />
                    9. Incident & Breach Response
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-2">Incident Logging</h3>
                    <p className="text-muted-foreground mb-2">
                      When a privacy incident is discovered:
                    </p>
                    <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
                      <li>Navigate to Incident Response and click "Log Incident"</li>
                      <li>Complete required fields: description, discovery date, affected systems</li>
                      <li>Assign incident severity (Low, Medium, High, Critical)</li>
                      <li>Assign incident owner for investigation</li>
                      <li>System starts tracking timelines and notifications</li>
                    </ol>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Breach Assessment</h3>
                    <p className="text-muted-foreground mb-2">
                      If incident involves personal data, assess for breach using the following criteria:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                      <li>Was personal data accessed, disclosed, or destroyed?</li>
                      <li>What categories of data were affected?</li>
                      <li>How many individuals are affected?</li>
                      <li>What is the risk to affected individuals?</li>
                      <li>Are there likely adverse effects?</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-3">Notification Requirements</h3>
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>72-Hour Rule</AlertTitle>
                      <AlertDescription>
                        Under GDPR, notifiable breaches must be reported to the supervisory authority within 72 hours of becoming aware. The system tracks this deadline automatically when a breach is confirmed.
                      </AlertDescription>
                    </Alert>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Evidence Collection</h3>
                    <p className="text-muted-foreground">
                      Document all investigation steps and findings. Attach relevant evidence (logs, screenshots, communications) to the incident record. All attachments are timestamped and stored immutably for regulatory defense.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </section>

            <section id="reporting" className="scroll-mt-6 print-break">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    10. Reporting & Analytics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-2">Report Builder</h3>
                    <p className="text-muted-foreground mb-2">
                      Create custom reports with the following capabilities:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                      <li>Select data sources (DSARs, policies, training, incidents, etc.)</li>
                      <li>Apply filters (date range, status, department)</li>
                      <li>Choose visualization type (table, chart, summary)</li>
                      <li>Schedule recurring delivery (daily, weekly, monthly)</li>
                      <li>Export in multiple formats (PDF, Excel, CSV)</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Compliance Calendar</h3>
                    <p className="text-muted-foreground">
                      The compliance calendar consolidates all regulatory deadlines, policy reviews, training due dates, and audit schedules into a single view. Events are color-coded by type and can be filtered by category or owner.
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Export Formats</h3>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                      <li><strong>PDF:</strong> Formatted reports for presentation and archival</li>
                      <li><strong>Excel:</strong> Editable spreadsheets with data tables</li>
                      <li><strong>CSV:</strong> Raw data for import into other systems</li>
                      <li><strong>DOCX:</strong> Word documents for policy and assessment exports</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Evidence Library Management</h3>
                    <p className="text-muted-foreground">
                      Centralized repository for all compliance evidence. Documents are tagged with relevant controls and regulations, versioned automatically, and searchable by keyword, date, or control mapping.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </section>

            <section id="integrations" className="scroll-mt-6 print-break">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Link2 className="h-5 w-5" />
                    11. Integrations & API
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-2">API Key Management</h3>
                    <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
                      <li>Navigate to Integrations {">"} API & Webhooks {">"} API Keys</li>
                      <li>Click "Generate New Key"</li>
                      <li>Provide a descriptive name for the key</li>
                      <li>Copy the key immediately (shown only once)</li>
                      <li>Configure key permissions (read-only or full access)</li>
                      <li>Set optional expiration date</li>
                    </ol>
                    <Alert className="mt-3">
                      <Key className="h-4 w-4" />
                      <AlertTitle>Security Warning</AlertTitle>
                      <AlertDescription>
                        API keys provide programmatic access to your data. Never share keys in code repositories, logs, or public channels. Rotate keys regularly and revoke unused keys.
                      </AlertDescription>
                    </Alert>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Webhook Configuration</h3>
                    <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
                      <li>Navigate to Integrations {">"} Webhooks</li>
                      <li>Click "Add Webhook"</li>
                      <li>Enter destination URL (HTTPS required)</li>
                      <li>Select events to subscribe to</li>
                      <li>Copy the generated HMAC secret for verification</li>
                      <li>Test webhook delivery with sample event</li>
                    </ol>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">SDK Examples</h3>
                    <p className="text-muted-foreground mb-2">
                      The platform provides SDK examples in multiple languages:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                      <li>JavaScript/Node.js</li>
                      <li>Python</li>
                      <li>cURL commands</li>
                    </ul>
                    <p className="text-muted-foreground mt-2">
                      Examples are available in the API Documentation section with copy-to-clipboard functionality.
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Integration Directory</h3>
                    <p className="text-muted-foreground">
                      Pre-built connectors are available for common enterprise systems including identity providers (Okta, Azure AD), SIEM platforms, ticketing systems (Jira, ServiceNow), cloud providers (AWS, GCP, Azure), and blockchain analytics platforms.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </section>

            <section id="ecosystem-sync" className="scroll-mt-6 print-break">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <RefreshCw className="h-5 w-5" />
                    12. Ecosystem Synchronization
                  </CardTitle>
                  <CardDescription>
                    How the platform syncs data and events across all features in real-time
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-3">Platform Event Architecture</h3>
                    <p className="text-muted-foreground mb-4">
                      The Halogate platform uses an event-driven architecture to synchronize data across all features. When an action occurs in one module, it automatically triggers updates in related modules through the central event bus.
                    </p>
                    <Alert>
                      <Zap className="h-4 w-4" />
                      <AlertTitle>26 Platform Event Types</AlertTitle>
                      <AlertDescription>
                        The platform processes 26 distinct event types across 8 categories: DSAR, Policy, Consent, Discovery, Training, Incident, Health, and Staff.
                      </AlertDescription>
                    </Alert>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-3">Event Categories</h3>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-32">Category</TableHead>
                          <TableHead className="w-20">Events</TableHead>
                          <TableHead>Example Events</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">DSAR</TableCell>
                          <TableCell><Badge variant="secondary">3</Badge></TableCell>
                          <TableCell className="text-sm text-muted-foreground">submitted, completed, overdue</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Policy</TableCell>
                          <TableCell><Badge variant="secondary">3</Badge></TableCell>
                          <TableCell className="text-sm text-muted-foreground">created, approved, updated</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Consent</TableCell>
                          <TableCell><Badge variant="secondary">6</Badge></TableCell>
                          <TableCell className="text-sm text-muted-foreground">recorded, withdrawn, scanner completed, property added, geo-rule created/updated</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Discovery</TableCell>
                          <TableCell><Badge variant="secondary">3</Badge></TableCell>
                          <TableCell className="text-sm text-muted-foreground">scan completed, PII detected, synced to inventory</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Training</TableCell>
                          <TableCell><Badge variant="secondary">2</Badge></TableCell>
                          <TableCell className="text-sm text-muted-foreground">completed, overdue</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Incident</TableCell>
                          <TableCell><Badge variant="secondary">2</Badge></TableCell>
                          <TableCell className="text-sm text-muted-foreground">reported, resolved</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Health</TableCell>
                          <TableCell><Badge variant="secondary">2</Badge></TableCell>
                          <TableCell className="text-sm text-muted-foreground">score changed, threshold breach</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Staff</TableCell>
                          <TableCell><Badge variant="secondary">4</Badge></TableCell>
                          <TableCell className="text-sm text-muted-foreground">created, role changed, deactivated, reactivated</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-3">Health Score Calculation</h3>
                    <p className="text-muted-foreground mb-4">
                      The platform health score is a composite metric calculated from 4 weighted components. When events occur, the relevant component scores are automatically recalculated.
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="p-4 border rounded-lg text-center">
                        <div className="text-2xl font-bold text-primary">35%</div>
                        <div className="text-sm text-muted-foreground">Compliance</div>
                        <div className="text-xs text-muted-foreground mt-1">Policy status, approvals</div>
                      </div>
                      <div className="p-4 border rounded-lg text-center">
                        <div className="text-2xl font-bold text-primary">25%</div>
                        <div className="text-sm text-muted-foreground">Training</div>
                        <div className="text-xs text-muted-foreground mt-1">Completion rates</div>
                      </div>
                      <div className="p-4 border rounded-lg text-center">
                        <div className="text-2xl font-bold text-primary">20%</div>
                        <div className="text-sm text-muted-foreground">Data Inventory</div>
                        <div className="text-xs text-muted-foreground mt-1">Discovery, classification</div>
                      </div>
                      <div className="p-4 border rounded-lg text-center">
                        <div className="text-2xl font-bold text-primary">20%</div>
                        <div className="text-sm text-muted-foreground">DSAR</div>
                        <div className="text-xs text-muted-foreground mt-1">Response timeliness</div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-3">Real-Time Notifications & Activity Feeds</h3>
                    <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                      <li>In-app notification bell updates within seconds of event occurrence</li>
                      <li>Activity feeds on dashboards show latest platform events with timestamps</li>
                      <li>Email notifications configurable per event type and user preferences</li>
                      <li>Webhook delivery for external system integration</li>
                      <li>All events logged to audit trail for compliance and troubleshooting</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-3">Cross-Feature Data Synchronization</h3>
                    <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                      <li><strong>Discovery to Inventory:</strong> PII detections automatically populate data inventory</li>
                      <li><strong>Policy to Training:</strong> New policies trigger training assignment workflows</li>
                      <li><strong>DSAR to Consent:</strong> Consent withdrawals may trigger DSAR processing</li>
                      <li><strong>Incident to Notification:</strong> Breach confirmation triggers 72-hour countdown</li>
                      <li><strong>All to Health Score:</strong> Component actions recalculate overall health</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </section>

            <section id="enterprise-features" className="scroll-mt-6 print-break">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Plug className="h-5 w-5" />
                    13. Enterprise Integration Features
                  </CardTitle>
                  <CardDescription>
                    Advanced enterprise capabilities for large-scale compliance operations
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      <Layers className="h-4 w-4" />
                      Systems Integration Hub (54+ Connectors)
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      The integration hub provides 54+ pre-built connectors with lazy loading architecture for optimal performance. Connectors load on-demand to reduce startup time and memory usage.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 border rounded-lg">
                        <h4 className="font-medium mb-2">Identity & Access</h4>
                        <p className="text-sm text-muted-foreground">Okta, Azure AD, Google Workspace, Ping Identity</p>
                      </div>
                      <div className="p-4 border rounded-lg">
                        <h4 className="font-medium mb-2">Cloud Platforms</h4>
                        <p className="text-sm text-muted-foreground">AWS, GCP, Azure, Salesforce, Oracle Cloud</p>
                      </div>
                      <div className="p-4 border rounded-lg">
                        <h4 className="font-medium mb-2">SIEM & Security</h4>
                        <p className="text-sm text-muted-foreground">Splunk, Sentinel, Datadog, Elastic SIEM, Sumo Logic</p>
                      </div>
                      <div className="p-4 border rounded-lg">
                        <h4 className="font-medium mb-2">HR & Ticketing</h4>
                        <p className="text-sm text-muted-foreground">Workday, BambooHR, Jira, ServiceNow, Zendesk</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      <GitBranch className="h-4 w-4" />
                      Workflow Automation (30 Pre-Built Templates)
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      Jump-start your automation with 30 pre-built workflow templates covering common compliance scenarios.
                    </p>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Category</TableHead>
                          <TableHead className="w-20">Templates</TableHead>
                          <TableHead>Examples</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">DSAR Response</TableCell>
                          <TableCell><Badge>5</Badge></TableCell>
                          <TableCell className="text-sm text-muted-foreground">Auto-acknowledge, identity verification, response routing</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Policy Lifecycle</TableCell>
                          <TableCell><Badge>4</Badge></TableCell>
                          <TableCell className="text-sm text-muted-foreground">Review reminders, approval chains, publication alerts</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Incident Response</TableCell>
                          <TableCell><Badge>4</Badge></TableCell>
                          <TableCell className="text-sm text-muted-foreground">Severity escalation, breach notification, evidence collection</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Training & Awareness</TableCell>
                          <TableCell><Badge>3</Badge></TableCell>
                          <TableCell className="text-sm text-muted-foreground">Assignment triggers, overdue reminders, certification tracking</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Vendor Risk</TableCell>
                          <TableCell><Badge>3</Badge></TableCell>
                          <TableCell className="text-sm text-muted-foreground">Assessment scheduling, contract expiration, risk score alerts</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Consent Management</TableCell>
                          <TableCell><Badge>3</Badge></TableCell>
                          <TableCell className="text-sm text-muted-foreground">Preference sync, withdrawal processing, renewal requests</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Evidence & Audit</TableCell>
                          <TableCell><Badge>4</Badge></TableCell>
                          <TableCell className="text-sm text-muted-foreground">Evidence collection, control testing, audit prep</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Certification</TableCell>
                          <TableCell><Badge>4</Badge></TableCell>
                          <TableCell className="text-sm text-muted-foreground">Expiration alerts, renewal tracking, evidence gathering</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      <Shield className="h-4 w-4" />
                      Enterprise Controls Library (1,390 Controls)
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      Comprehensive control coverage across major compliance frameworks with cross-mapping capabilities.
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="p-3 border rounded-lg text-center">
                        <div className="text-xl font-bold">108</div>
                        <div className="text-xs text-muted-foreground">NIST CSF</div>
                      </div>
                      <div className="p-3 border rounded-lg text-center">
                        <div className="text-xl font-bold">114</div>
                        <div className="text-xs text-muted-foreground">ISO 27001/27701</div>
                      </div>
                      <div className="p-3 border rounded-lg text-center">
                        <div className="text-xl font-bold">64</div>
                        <div className="text-xs text-muted-foreground">SOC 2</div>
                      </div>
                      <div className="p-3 border rounded-lg text-center">
                        <div className="text-xl font-bold">153</div>
                        <div className="text-xs text-muted-foreground">CIS Controls</div>
                      </div>
                      <div className="p-3 border rounded-lg text-center">
                        <div className="text-xl font-bold">45</div>
                        <div className="text-xs text-muted-foreground">HIPAA</div>
                      </div>
                      <div className="p-3 border rounded-lg text-center">
                        <div className="text-xl font-bold">78</div>
                        <div className="text-xs text-muted-foreground">PCI-DSS</div>
                      </div>
                      <div className="p-3 border rounded-lg text-center">
                        <div className="text-xl font-bold">42</div>
                        <div className="text-xs text-muted-foreground">GDPR Art. 32</div>
                      </div>
                      <div className="p-3 border rounded-lg text-center">
                        <div className="text-xl font-bold">714+</div>
                        <div className="text-xs text-muted-foreground">Other Frameworks</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>

            <section id="staff-management" className="scroll-mt-6 print-break">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserCog className="h-5 w-5" />
                    14. Staff Management
                  </CardTitle>
                  <CardDescription>
                    Platform staff lifecycle management with complete audit trail
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-3">Staff Lifecycle Events</h3>
                    <p className="text-muted-foreground mb-4">
                      All staff account changes are tracked through the platform event system, providing a complete audit trail for security and compliance.
                    </p>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Event</TableHead>
                          <TableHead>Trigger</TableHead>
                          <TableHead>Automated Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">
                            <Badge variant="outline" className="gap-1">
                              <CheckCircle2 className="h-3 w-3" />
                              staff.created
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">New staff member added to platform</TableCell>
                          <TableCell className="text-sm text-muted-foreground">Send welcome email, log access grant, notify admin</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">
                            <Badge variant="outline" className="gap-1">
                              <RefreshCw className="h-3 w-3" />
                              staff.role_changed
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">Staff role/permissions updated</TableCell>
                          <TableCell className="text-sm text-muted-foreground">Update permissions, log role change, notify affected parties</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">
                            <Badge variant="outline" className="gap-1">
                              <XCircle className="h-3 w-3" />
                              staff.deactivated
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">Staff account disabled</TableCell>
                          <TableCell className="text-sm text-muted-foreground">Revoke access, archive sessions, log deactivation</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">
                            <Badge variant="outline" className="gap-1">
                              <CheckCircle2 className="h-3 w-3" />
                              staff.reactivated
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">Staff account re-enabled</TableCell>
                          <TableCell className="text-sm text-muted-foreground">Restore access, send notification, log reactivation</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-3">Audit Trail Requirements</h3>
                    <p className="text-muted-foreground mb-4">
                      Every staff lifecycle event captures comprehensive audit data for regulatory compliance and security investigations.
                    </p>
                    <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                      <li><strong>Who:</strong> Staff member affected and administrator who performed the action</li>
                      <li><strong>What:</strong> Specific action taken (create, role change, deactivate, reactivate)</li>
                      <li><strong>When:</strong> Precise timestamp of the action</li>
                      <li><strong>Why:</strong> Reason field for role changes and deactivations (optional but recommended)</li>
                      <li><strong>Before/After:</strong> Previous and new role values for role changes</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-3">Staff Roles & Permissions</h3>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Role</TableHead>
                          <TableHead>Access Level</TableHead>
                          <TableHead>Capabilities</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">Platform Administrator</TableCell>
                          <TableCell><Badge>Full Admin</Badge></TableCell>
                          <TableCell className="text-sm text-muted-foreground">All platform functions, staff management, critical operations</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Operations Specialist</TableCell>
                          <TableCell><Badge variant="secondary">Standard Admin</Badge></TableCell>
                          <TableCell className="text-sm text-muted-foreground">Daily monitoring, client onboarding, helpdesk</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Customer Success Manager</TableCell>
                          <TableCell><Badge variant="secondary">Limited Admin</Badge></TableCell>
                          <TableCell className="text-sm text-muted-foreground">Client relationships, onboarding support, escalations</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Technical Support</TableCell>
                          <TableCell><Badge variant="outline">Support Access</Badge></TableCell>
                          <TableCell className="text-sm text-muted-foreground">Issue troubleshooting, technical guidance</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>

                  <Alert>
                    <Bell className="h-4 w-4" />
                    <AlertTitle>Real-Time Notifications</AlertTitle>
                    <AlertDescription>
                      Staff lifecycle events trigger immediate notifications to platform administrators. Critical events like deactivations are also logged to external SIEM systems if configured.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </section>

            <section id="feature-documentation" className="scroll-mt-6 print-break">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Compass className="h-5 w-5" />
                    15. Feature Documentation
                  </CardTitle>
                  <CardDescription>
                    Detailed functionality documentation for each page organized by compliance journey phase
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                  {featureDocumentation.map((phaseDoc) => (
                    <div key={phaseDoc.phaseId} className="space-y-4">
                      <div className="flex items-center gap-3 pb-2 border-b">
                        <div className="p-2 rounded-lg bg-primary/10">
                          <phaseDoc.icon className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg" data-testid={`text-phase-title-${phaseDoc.phaseId}`}>{phaseDoc.phase}</h3>
                          <p className="text-sm text-muted-foreground">{phaseDoc.description}</p>
                        </div>
                      </div>
                      
                      <Accordion type="single" collapsible className="w-full">
                        {phaseDoc.pages.map((page) => (
                          <AccordionItem key={page.path} value={page.path}>
                            <AccordionTrigger 
                              className="text-left" 
                              data-testid={`accordion-feature-${page.path.replace(/\//g, '-').slice(1)}`}
                            >
                              <div className="flex flex-col items-start gap-1">
                                <span className="font-medium">{page.title}</span>
                                <span className="text-xs text-muted-foreground font-normal">{page.description}</span>
                              </div>
                            </AccordionTrigger>
                            <AccordionContent className="space-y-4 pt-2">
                              {page.features.map((feature, featureIdx) => (
                                <div key={featureIdx} className="space-y-2">
                                  <h4 
                                    className="font-semibold text-sm flex items-center gap-2"
                                    data-testid={`text-feature-${page.path.replace(/\//g, '-').slice(1)}-${featureIdx}`}
                                  >
                                    <CheckCircle2 className="h-4 w-4 text-primary" />
                                    {feature.name}
                                  </h4>
                                  <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1 ml-6">
                                    {feature.details.map((detail, detailIdx) => (
                                      <li key={detailIdx}>{detail}</li>
                                    ))}
                                  </ul>
                                </div>
                              ))}
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </div>
                  ))}
                  
                  <Alert className="mt-6">
                    <Info className="h-4 w-4" />
                    <AlertTitle>Navigation Tip</AlertTitle>
                    <AlertDescription>
                      Click on any page title to access that feature directly. Use the sidebar navigation to quickly jump between phases of your compliance journey.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </section>

            <section id="ai-trust-governance" className="scroll-mt-6 print-break">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5" />
                    18. AI Trust & Governance
                  </CardTitle>
                  <CardDescription>
                    Monitor AI agent compliance posture, trust scores, framework coverage, and complete audit trails across 10 regulatory frameworks
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertTitle>Available Across All Portals</AlertTitle>
                    <AlertDescription>
                      The AI Trust Dashboard is available in the main application (tenant view), the partner portal (cross-client view), and the admin portal (platform-wide view). Each portal shows metrics scoped to the appropriate level.
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold" data-testid="text-ai-trust-overview">AI Trust Dashboard Overview</h3>
                    <p className="text-sm text-muted-foreground">
                      The AI Trust Dashboard provides a centralized view of your organization's AI governance posture. Navigate to <strong>Tools &gt; AI Trust Dashboard</strong> to access it.
                    </p>

                    <div className="space-y-3">
                      <div className="border rounded-lg p-4">
                        <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                          <Target className="h-4 w-4 text-primary" />
                          Trust Score
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          A composite score from 0-100 calculated from three weighted components: control implementation coverage (40%), low-risk agent ratio (30%), and recent assessment freshness (30%). Scores above 80 indicate strong governance posture.
                        </p>
                      </div>

                      <div className="border rounded-lg p-4">
                        <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                          <Activity className="h-4 w-4 text-primary" />
                          Agent Registry
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          View all registered AI agents organized by status (active, inactive, under review, deprecated, quarantined) and risk level (critical, high, medium, low). Click through to manage individual agents.
                        </p>
                      </div>

                      <div className="border rounded-lg p-4">
                        <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                          <Shield className="h-4 w-4 text-primary" />
                          Framework Coverage
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          Progress bars show how many controls are implemented per framework. Supported frameworks include GDPR, CCPA, HIPAA, SOC 2, ISO 27001, NIST CSF, MiCA, DORA, ISO 42001, and EU AI Act.
                        </p>
                      </div>

                      <div className="border rounded-lg p-4">
                        <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                          <ClipboardList className="h-4 w-4 text-primary" />
                          Audit Events
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          The 20 most recent audit events are displayed with severity badges. Click any row to expand and see full details including input data, output data, data accessed, and the accountable user — essential for EU AI Act Art. 14 human oversight compliance.
                        </p>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold" data-testid="text-ai-frameworks">Supported AI Frameworks</h3>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-40">Framework</TableHead>
                          <TableHead>Key Controls Mapped</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">ISO 42001</TableCell>
                          <TableCell className="text-sm text-muted-foreground">A.4.2 AI Policy, A.6.2.4 AI Impact Assessment, A.6.2.6 Documentation, A.7.3 Awareness, A.8.4 Data Management</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">EU AI Act</TableCell>
                          <TableCell className="text-sm text-muted-foreground">Art. 9 Risk Management, Art. 12 Record-keeping, Art. 13 Transparency, Art. 14 Human Oversight, Art. 15 Accuracy</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">GDPR</TableCell>
                          <TableCell className="text-sm text-muted-foreground">Art. 22 Automated Decision-Making, Art. 35 DPIA, Art. 25 Data Protection by Design</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">SOC 2</TableCell>
                          <TableCell className="text-sm text-muted-foreground">CC6.1 Logical Access, CC7.2 System Monitoring, CC8.1 Change Management</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">NIST CSF</TableCell>
                          <TableCell className="text-sm text-muted-foreground">ID.AM Asset Management, PR.DS Data Security, DE.CM Continuous Monitoring</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </section>

            <section id="troubleshooting" className="scroll-mt-6 print-break">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <HelpCircle className="h-5 w-5" />
                    17. Troubleshooting Playbooks
                  </CardTitle>
                  <CardDescription>
                    Detailed resolution guides for 17 common issues including staff, sync, and integration topics
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Accordion type="single" collapsible className="w-full">
                    {troubleshootingIssues.map((issue) => (
                      <AccordionItem key={issue.id} value={issue.id}>
                        <AccordionTrigger className="text-left" data-testid={`accordion-troubleshoot-${issue.id}`}>
                          <span className="font-medium">{issue.title}</span>
                        </AccordionTrigger>
                        <AccordionContent className="space-y-4">
                          <div>
                            <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                              <AlertCircle className="h-4 w-4 text-yellow-500" />
                              Symptoms
                            </h4>
                            <ul className="list-disc list-inside text-sm text-muted-foreground">
                              {issue.symptoms.map((symptom, i) => (
                                <li key={i}>{symptom}</li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                              <CheckCircle2 className="h-4 w-4 text-green-500" />
                              Self-Service Resolution
                            </h4>
                            <ol className="list-decimal list-inside text-sm text-muted-foreground space-y-1">
                              {issue.resolution.map((step, i) => (
                                <li key={i}>{step}</li>
                              ))}
                            </ol>
                          </div>

                          <div>
                            <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                              <FileText className="h-4 w-4 text-blue-500" />
                              Log Capture
                            </h4>
                            <p className="text-sm text-muted-foreground">{issue.logs}</p>
                          </div>

                          <div>
                            <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                              <Phone className="h-4 w-4 text-red-500" />
                              Escalation Criteria
                            </h4>
                            <p className="text-sm text-muted-foreground">{issue.escalation}</p>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            </section>

            <Separator className="my-8" />

            <section id="bitcoin-anchoring" className="scroll-mt-6 print-break">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Anchor className="h-5 w-5" />
                    21. Bitcoin Evidence Anchoring
                  </CardTitle>
                  <CardDescription>
                    Cryptographic evidence integrity through Bitcoin's immutable ledger
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="font-semibold text-lg mb-3">What is Bitcoin Anchoring?</h4>
                    <p className="text-sm text-muted-foreground mb-3">
                      Halogate uses Bitcoin's blockchain as an immutable credibility anchor for your compliance evidence.
                      Every piece of evidence you generate — audit reports, risk assessments, policy documents, breach notifications —
                      is cryptographically hashed and included in a Merkle tree. These trees are batched daily and anchored to the
                      Bitcoin blockchain via an OP_RETURN transaction, creating a permanent, independently verifiable record that
                      your evidence existed at a specific point in time and has not been altered.
                    </p>
                    <p className="text-sm text-muted-foreground">
                      This means your auditors, regulators, and third parties can independently verify the authenticity of your
                      compliance evidence without relying on Halogate's systems — all they need is the verification package and
                      access to any Bitcoin block explorer like mempool.space.
                    </p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-lg mb-3">Viewing Your Anchoring Status</h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      Navigate to <strong>Evidence Anchoring</strong> in the sidebar under the Audit section. The dashboard shows:
                    </p>
                    <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1 ml-2">
                      <li><strong>Last Anchor:</strong> When your evidence was last anchored to Bitcoin</li>
                      <li><strong>Next Scheduled:</strong> When the next daily anchoring batch will run</li>
                      <li><strong>Pending Items:</strong> Evidence items waiting to be included in the next batch</li>
                      <li><strong>Total Anchored:</strong> Total evidence items anchored to Bitcoin to date</li>
                      <li><strong>Anchor History:</strong> Table of all Bitcoin transactions containing your evidence</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-semibold text-lg mb-3">Generating Verification Packages</h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      A verification package is a self-contained JSON file that contains everything needed to independently verify
                      a piece of evidence. To generate one:
                    </p>
                    <ol className="list-decimal list-inside text-sm text-muted-foreground space-y-1 ml-2">
                      <li>Go to <strong>Evidence Anchoring</strong> → <strong>Generate Package</strong></li>
                      <li>Enter the SHA-256 hash of the document you want to verify</li>
                      <li>Click <strong>Generate</strong> — the package JSON will download automatically</li>
                      <li>Share the package with your auditor along with the original document</li>
                    </ol>
                  </div>

                  <div>
                    <h4 className="font-semibold text-lg mb-3">Sharing with Auditors</h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      When sharing verification packages with auditors, include:
                    </p>
                    <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1 ml-2">
                      <li>The original evidence document</li>
                      <li>The verification package JSON file</li>
                      <li>A link to the Auditor Verification Guide at <code>/auditor-guide</code></li>
                      <li>A link to the Verify page at <code>/verify</code> for browser-based verification</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-semibold text-lg mb-3">Independent Verification</h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      Anyone can verify evidence independently using these steps:
                    </p>
                    <ol className="list-decimal list-inside text-sm text-muted-foreground space-y-1 ml-2">
                      <li>Hash the original document with SHA-256</li>
                      <li>Walk the tenant proof path in the verification package to reconstruct the tenant Merkle root</li>
                      <li>If a meta-proof exists, walk it to reconstruct the meta-root</li>
                      <li>Verify the meta-root matches the OP_RETURN data in the Bitcoin transaction at mempool.space</li>
                    </ol>
                  </div>

                  <div>
                    <h4 className="font-semibold text-lg mb-3">Anchoring Cadence</h4>
                    <p className="text-sm text-muted-foreground">
                      Halogate batches evidence anchoring on a daily cycle. Each day, all tenant Merkle roots are aggregated
                      into a meta-Merkle tree, and the meta-root is written to a single Bitcoin OP_RETURN transaction.
                      This approach keeps costs minimal (typically $0.50–$2 per day) while providing the same level of
                      cryptographic guarantee as anchoring each document individually. If Bitcoin network fees spike above
                      the configured ceiling, anchoring is queued until fees return to normal levels.
                    </p>
                  </div>

                  <Accordion type="single" collapsible className="w-full">
                    <AccordionItem value="why-bitcoin">
                      <AccordionTrigger className="text-sm font-medium">Why Bitcoin?</AccordionTrigger>
                      <AccordionContent className="text-sm text-muted-foreground">
                        Bitcoin is the most secure, decentralized, and immutable blockchain in existence. It has operated
                        continuously since 2009 with near-perfect uptime. Unlike other chains, Bitcoin has no governance
                        mechanism that could alter historical data. For compliance evidence that may need to be verified
                        years or decades in the future, Bitcoin's permanence is unmatched.
                      </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="fees-spike">
                      <AccordionTrigger className="text-sm font-medium">What if Bitcoin fees spike?</AccordionTrigger>
                      <AccordionContent className="text-sm text-muted-foreground">
                        Halogate implements a fee ceiling mechanism. If network fees exceed the configured threshold,
                        anchoring is queued until fees return to acceptable levels. Your evidence remains cryptographically
                        secured in the pending queue and will be anchored as soon as fees normalize. This typically resolves
                        within hours.
                      </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="auditor-no-halogate">
                      <AccordionTrigger className="text-sm font-medium">Can my auditor verify without Halogate?</AccordionTrigger>
                      <AccordionContent className="text-sm text-muted-foreground">
                        Yes. The verification package is fully self-contained. An auditor can verify evidence using only
                        the original document, the JSON package, a SHA-256 hashing tool, and any Bitcoin block explorer.
                        No Halogate account or access is required. The verification process is pure mathematics —
                        SHA-256 hashing and Merkle proof walking.
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </CardContent>
              </Card>
            </section>

            <Separator className="my-8" />

            <section id="appendix-a" className="scroll-mt-6 print-break">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    Appendix A: Glossary of Terms
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-40">Term</TableHead>
                        <TableHead>Definition</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {glossaryTerms.map((item) => (
                        <TableRow key={item.term}>
                          <TableCell className="font-medium">{item.term}</TableCell>
                          <TableCell>{item.definition}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </section>

            <section id="appendix-b" className="scroll-mt-6 print-break">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Workflow className="h-5 w-5" />
                    Appendix B: API Endpoint Quick Reference
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-24">Method</TableHead>
                        <TableHead className="w-64">Endpoint</TableHead>
                        <TableHead>Description</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {apiEndpoints.map((endpoint, i) => (
                        <TableRow key={i}>
                          <TableCell>
                            <Badge variant={endpoint.method === "GET" ? "secondary" : endpoint.method === "POST" ? "default" : "outline"}>
                              {endpoint.method}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <code className="text-xs bg-muted px-1 py-0.5 rounded">{endpoint.endpoint}</code>
                          </TableCell>
                          <TableCell className="text-sm">{endpoint.description}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </section>

            <section id="appendix-c" className="scroll-mt-6 print-break">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-5 w-5" />
                    Appendix C: Automation Event Map
                  </CardTitle>
                  <CardDescription>26 platform events across 8 categories that trigger notifications, webhooks, health score updates, and system actions</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-56">Event</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Automated Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {automationEvents.map((event, i) => (
                        <TableRow key={i}>
                          <TableCell>
                            <code className="text-xs bg-muted px-1 py-0.5 rounded">{event.event}</code>
                          </TableCell>
                          <TableCell className="text-sm">{event.description}</TableCell>
                          <TableCell>
                            <ul className="list-disc list-inside text-xs text-muted-foreground">
                              {event.actions.map((action, j) => (
                                <li key={j}>{action}</li>
                              ))}
                            </ul>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </section>

            <section id="appendix-d" className="scroll-mt-6 print-break">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Phone className="h-5 w-5" />
                    Appendix D: Support Contact Matrix
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Support Tier</TableHead>
                        <TableHead>Channel</TableHead>
                        <TableHead>Response SLA</TableHead>
                        <TableHead>Scope</TableHead>
                        <TableHead>Contact</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {supportContacts.map((contact, i) => (
                        <TableRow key={i}>
                          <TableCell className="font-medium">
                            <Badge variant="outline">{contact.tier}</Badge>
                          </TableCell>
                          <TableCell>{contact.channel}</TableCell>
                          <TableCell>{contact.response}</TableCell>
                          <TableCell className="text-sm">{contact.scope}</TableCell>
                          <TableCell>
                            {contact.contact.includes("@") ? (
                              <a href={`mailto:${contact.contact}`} className="text-primary flex items-center gap-1">
                                <Mail className="h-3 w-3" />
                                {contact.contact}
                              </a>
                            ) : contact.contact.includes(".") ? (
                              <a href={`https://${contact.contact}`} className="text-primary flex items-center gap-1" target="_blank" rel="noopener noreferrer">
                                <ExternalLink className="h-3 w-3" />
                                {contact.contact}
                              </a>
                            ) : (
                              contact.contact
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>

                  <Alert className="mt-6">
                    <Info className="h-4 w-4" />
                    <AlertTitle>Emergency Escalation</AlertTitle>
                    <AlertDescription>
                      For confirmed data breaches or critical security incidents requiring immediate response, contact priority@halogate.io with subject line: URGENT: [Incident Type]. Priority response for enterprise customers.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </section>

            <div className="mt-8 text-center text-sm text-muted-foreground pb-8">
              <p>Customer Portal Operations Manual v1.1</p>
              <p>Halogate Privacy Compliance Platform</p>
              <p>108 Features Across 6 Domains - 251 Routes - 583 API Endpoints</p>
              <p>Document Last Updated: December 31, 2025</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
