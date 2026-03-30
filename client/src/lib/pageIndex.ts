import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard, Shield, FileText, Users, Database, AlertTriangle,
  ClipboardCheck, Target, Building2, Settings, BookOpen, Briefcase,
  Activity, Eye, Lock, Key, Link2, Cpu, Gauge, BarChart3,
  DollarSign, Handshake, GraduationCap, HeartPulse, Scale,
  Landmark, Globe, Layers, FileSearch, MessageSquare, Zap,
  Network, Fingerprint, Search, CheckCircle2, Boxes, Server,
  Receipt, UserCog, FileBadge, Workflow, PenTool, Code2,
  ShieldCheck, Bitcoin, TrendingUp, Package, Star, Lightbulb,
  Radio, Megaphone, LifeBuoy, Award, Coins, ChartBar, FileBarChart,
  Map, ScrollText, Gavel,
} from "lucide-react";

export type PortalType = "admin" | "partner" | "customer";

export interface PageEntry {
  path: string;
  title: string;
  shortTitle: string;
  description: string;
  keywords: string[];
  section: string;
  portal: PortalType;
  icon: LucideIcon;
  regulatoryID?: string;
  auditLevel?: "Critical" | "High" | "Medium" | "Low";
}

const ADMIN_PAGES: PageEntry[] = [
  { path: "/halogate-admin", title: "Audit Readiness Dashboard", shortTitle: "Dashboard", description: "Compliance posture and audit preparation status", keywords: ["dashboard", "overview", "home", "audit", "readiness"], section: "Overview", portal: "admin", icon: LayoutDashboard },
  { path: "/halogate-admin/command-center", title: "Command Center", shortTitle: "Command Center", description: "Operational command hub", keywords: ["command", "center", "ops", "hub"], section: "Overview", portal: "admin", icon: Radio },
  { path: "/halogate-admin/ops-center", title: "Operations Center", shortTitle: "Ops Center", description: "Platform operations monitoring", keywords: ["operations", "monitoring", "ops"], section: "Overview", portal: "admin", icon: Activity },
  { path: "/halogate-admin/operations", title: "Platform Operations", shortTitle: "Platform Ops", description: "Manage platform operations", keywords: ["platform", "operations"], section: "Overview", portal: "admin", icon: Server },
  { path: "/halogate-admin/ops-manual", title: "Operations Manual", shortTitle: "Ops Manual", description: "Standard operating procedures", keywords: ["manual", "procedures", "sop", "runbook"], section: "Overview", portal: "admin", icon: BookOpen },
  { path: "/halogate-admin/portal-analytics", title: "Portal Analytics", shortTitle: "Analytics", description: "Portal usage analytics and metrics", keywords: ["analytics", "metrics", "usage", "statistics"], section: "Overview", portal: "admin", icon: BarChart3 },

  { path: "/halogate-admin/frameworks", title: "Compliance Frameworks", shortTitle: "Frameworks", description: "Manage compliance frameworks", keywords: ["frameworks", "compliance", "gdpr", "sox", "iso", "hipaa", "pci"], section: "Governance", portal: "admin", icon: Layers },
  { path: "/halogate-admin/controls-library", title: "Controls Library", shortTitle: "Controls", description: "Browse and manage security controls", keywords: ["controls", "library", "security", "measures"], section: "Governance", portal: "admin", icon: Shield },
  { path: "/halogate-admin/rcsa-controls", title: "RCSA Controls", shortTitle: "RCSA", description: "Risk and control self-assessment", keywords: ["rcsa", "risk", "control", "self-assessment"], section: "Governance", portal: "admin", icon: ClipboardCheck },
  { path: "/halogate-admin/questionnaires", title: "Questionnaires", shortTitle: "Questionnaires", description: "Compliance questionnaire management", keywords: ["questionnaire", "survey", "assessment", "questions"], section: "Governance", portal: "admin", icon: FileSearch },
  { path: "/halogate-admin/policies", title: "Policy Workspace", shortTitle: "Policies", description: "Draft, review, and approve policies", keywords: ["policy", "policies", "workspace", "draft", "review", "approve"], section: "Governance", portal: "admin", icon: FileText },
  { path: "/halogate-admin/soa", title: "Statement of Applicability", shortTitle: "SOA", description: "ISO 27001 statement of applicability", keywords: ["soa", "statement", "applicability", "iso", "27001"], section: "Governance", portal: "admin", icon: FileBadge },
  { path: "/halogate-admin/governance-signoff", title: "Governance Sign-off", shortTitle: "Sign-off", description: "Governance approval and sign-off workflow", keywords: ["governance", "signoff", "sign-off", "approval", "board"], section: "Governance", portal: "admin", icon: CheckCircle2 },

  { path: "/halogate-admin/risk-register", title: "Risk Register", shortTitle: "Risk Register", description: "Privacy and security risk management", keywords: ["risk", "register", "privacy", "security", "assessment"], section: "Risk", portal: "admin", icon: AlertTriangle },
  { path: "/halogate-admin/iso-gap-analysis", title: "ISO Gap Analysis", shortTitle: "Gap Analysis", description: "Identify gaps in ISO compliance", keywords: ["iso", "gap", "analysis", "compliance", "gaps"], section: "Risk", portal: "admin", icon: Target },

  { path: "/halogate-admin/pre-flight", title: "Pre-Flight Audit Check", shortTitle: "Pre-Flight", description: "Run pre-flight checks before audit", keywords: ["pre-flight", "preflight", "audit", "check", "readiness"], section: "Evidence", portal: "admin", icon: Target },
  { path: "/halogate-admin/mandatory-rules", title: "Mandatory Rules", shortTitle: "Mandatory Rules", description: "Platform mandatory compliance rules", keywords: ["mandatory", "rules", "requirements", "compliance"], section: "Evidence", portal: "admin", icon: Scale },
  { path: "/halogate-admin/audit-package", title: "Audit Package", shortTitle: "Audit Package", description: "Prepare and export audit evidence package", keywords: ["audit", "package", "evidence", "export", "bundle"], section: "Evidence", portal: "admin", icon: Package },
  { path: "/halogate-admin/findings", title: "Audit Findings", shortTitle: "Findings", description: "Track and resolve audit findings", keywords: ["findings", "audit", "issues", "remediation", "observations"], section: "Evidence", portal: "admin", icon: Search },
  { path: "/halogate-admin/audit-log", title: "Audit Trail", shortTitle: "Audit Log", description: "System audit trail and activity log", keywords: ["audit", "log", "trail", "activity", "events", "history"], section: "Evidence", portal: "admin", icon: ScrollText },

  { path: "/halogate-admin/organizations", title: "Organizations Management", shortTitle: "Organizations", description: "Manage customer organizations", keywords: ["organizations", "customers", "tenants", "companies"], section: "Customers", portal: "admin", icon: Building2 },
  { path: "/halogate-admin/customer-health", title: "Customer Health", shortTitle: "Customer Health", description: "Monitor customer health scores", keywords: ["customer", "health", "score", "churn", "engagement"], section: "Customers", portal: "admin", icon: HeartPulse },
  { path: "/halogate-admin/onboarding", title: "Client Onboarding", shortTitle: "Onboarding", description: "Manage client onboarding workflows", keywords: ["onboarding", "client", "setup", "welcome", "new"], section: "Customers", portal: "admin", icon: Users },
  { path: "/halogate-admin/communications", title: "Communications", shortTitle: "Communications", description: "Customer communication management", keywords: ["communications", "messages", "email", "notifications"], section: "Customers", portal: "admin", icon: Megaphone },
  { path: "/halogate-admin/escalations", title: "Escalations", shortTitle: "Escalations", description: "Manage customer escalations", keywords: ["escalations", "issues", "support", "tickets", "urgent"], section: "Customers", portal: "admin", icon: AlertTriangle },
  { path: "/halogate-admin/demo-requests", title: "Demo Requests", shortTitle: "Demo Requests", description: "Manage inbound demo requests", keywords: ["demo", "requests", "leads", "prospects", "sales"], section: "Customers", portal: "admin", icon: Eye },
  { path: "/halogate-admin/demo-access", title: "Demo Access Management", shortTitle: "Demo Access", description: "Control demo environment access", keywords: ["demo", "access", "sandbox", "trial"], section: "Customers", portal: "admin", icon: Key },

  { path: "/halogate-admin/template-landscape", title: "Template Landscape", shortTitle: "Templates", description: "Overview of all document templates", keywords: ["template", "landscape", "overview", "documents"], section: "Product", portal: "admin", icon: Boxes },
  { path: "/halogate-admin/template-library", title: "Template Library", shortTitle: "Template Library", description: "Browse and manage document templates", keywords: ["template", "library", "documents", "browse"], section: "Product", portal: "admin", icon: BookOpen },
  { path: "/halogate-admin/template-content-studio", title: "Template Content Studio", shortTitle: "Content Studio", description: "Edit and create template content", keywords: ["template", "content", "studio", "editor", "create"], section: "Product", portal: "admin", icon: PenTool },
  { path: "/halogate-admin/workflow-builder", title: "Workflow Builder", shortTitle: "Workflows", description: "Build and manage automation workflows", keywords: ["workflow", "builder", "automation", "process"], section: "Product", portal: "admin", icon: Workflow },
  { path: "/halogate-admin/diagrams", title: "Diagrams", shortTitle: "Diagrams", description: "Architecture and process diagrams", keywords: ["diagrams", "architecture", "flowchart", "process"], section: "Product", portal: "admin", icon: Network },
  { path: "/halogate-admin/api-docs", title: "API Documentation", shortTitle: "API Docs", description: "API reference documentation", keywords: ["api", "documentation", "reference", "swagger", "openapi"], section: "Product", portal: "admin", icon: Code2 },
  { path: "/halogate-admin/pulse", title: "Pulse Automation", shortTitle: "Pulse", description: "Automated platform health monitoring", keywords: ["pulse", "automation", "health", "monitoring", "heartbeat"], section: "Product", portal: "admin", icon: Activity },

  { path: "/halogate-admin/partners", title: "Partner Management", shortTitle: "Partners", description: "Manage channel partners", keywords: ["partners", "resellers", "channel", "management"], section: "Partners", portal: "admin", icon: Handshake },
  { path: "/halogate-admin/partner-applications", title: "Partner Applications", shortTitle: "Applications", description: "Review partner applications", keywords: ["partner", "applications", "apply", "review", "approve"], section: "Partners", portal: "admin", icon: FileText },
  { path: "/halogate-admin/partner-analytics", title: "Partner Analytics", shortTitle: "Partner Analytics", description: "Partner performance metrics", keywords: ["partner", "analytics", "performance", "metrics"], section: "Partners", portal: "admin", icon: BarChart3 },
  { path: "/halogate-admin/commissions", title: "Commission Management", shortTitle: "Commissions", description: "Manage partner commissions", keywords: ["commissions", "payouts", "earnings", "revenue"], section: "Partners", portal: "admin", icon: Coins },

  { path: "/halogate-admin/tenant-health", title: "Tenant Health", shortTitle: "Tenant Health", description: "Infrastructure health by tenant", keywords: ["tenant", "health", "infrastructure", "performance"], section: "Platform", portal: "admin", icon: HeartPulse },
  { path: "/halogate-admin/infrastructure", title: "Infrastructure Monitor", shortTitle: "Infrastructure", description: "System infrastructure monitoring", keywords: ["infrastructure", "monitor", "servers", "system", "uptime"], section: "Platform", portal: "admin", icon: Server },
  { path: "/halogate-admin/throttle", title: "Throttle Dashboard", shortTitle: "Throttle", description: "API throttle and rate limit management", keywords: ["throttle", "rate", "limit", "api", "quota"], section: "Platform", portal: "admin", icon: Gauge },
  { path: "/halogate-admin/cache-monitoring", title: "Cache Monitoring", shortTitle: "Cache", description: "Cache hit rates and performance", keywords: ["cache", "redis", "hit", "miss", "performance"], section: "Platform", portal: "admin", icon: Cpu },
  { path: "/halogate-admin/ai-monitoring", title: "AI Monitoring", shortTitle: "AI Monitor", description: "AI model usage and performance", keywords: ["ai", "monitoring", "model", "llm", "usage", "tokens"], section: "Platform", portal: "admin", icon: Lightbulb },
  { path: "/halogate-admin/bulk-operations", title: "Bulk Operations", shortTitle: "Bulk Ops", description: "Batch processing operations", keywords: ["bulk", "operations", "batch", "mass", "import", "export"], section: "Platform", portal: "admin", icon: Boxes },
  { path: "/halogate-admin/auth-analytics", title: "Auth Analytics", shortTitle: "Auth Analytics", description: "Authentication patterns and security", keywords: ["auth", "authentication", "login", "security", "sessions"], section: "Platform", portal: "admin", icon: Fingerprint },
  { path: "/halogate-admin/access-reviews", title: "Access Reviews", shortTitle: "Access Reviews", description: "Periodic access review campaigns", keywords: ["access", "review", "permissions", "audit", "recertification"], section: "Platform", portal: "admin", icon: UserCog },
  { path: "/halogate-admin/kms", title: "Key Management System", shortTitle: "KMS", description: "Cryptographic key lifecycle management", keywords: ["kms", "key", "management", "encryption", "cryptographic", "keys"], section: "Platform", portal: "admin", icon: Key },
  { path: "/halogate-admin/custody-oversight", title: "Custody Oversight", shortTitle: "Custody", description: "Digital asset custody monitoring", keywords: ["custody", "oversight", "digital", "assets", "wallet"], section: "Platform", portal: "admin", icon: Lock },
  { path: "/halogate-admin/sanctions", title: "Sanctions Screening", shortTitle: "Sanctions", description: "Sanctions and watchlist screening", keywords: ["sanctions", "screening", "watchlist", "ofac", "aml"], section: "Platform", portal: "admin", icon: ShieldCheck },
  { path: "/halogate-admin/legal", title: "Legal Documents", shortTitle: "Legal", description: "Legal document management", keywords: ["legal", "documents", "contracts", "agreements", "terms"], section: "Platform", portal: "admin", icon: Gavel },
  { path: "/halogate-admin/data-transfers", title: "Data Transfers", shortTitle: "Data Transfers", description: "Cross-border data transfer management", keywords: ["data", "transfers", "cross-border", "international", "schrems"], section: "Platform", portal: "admin", icon: Globe },
  { path: "/halogate-admin/ai-trust-governance", title: "AI Trust Governance", shortTitle: "AI Trust", description: "AI governance and trust framework", keywords: ["ai", "trust", "governance", "responsible", "ethics"], section: "Platform", portal: "admin", icon: ShieldCheck },
  { path: "/halogate-admin/bitcoin-anchoring", title: "Bitcoin Anchoring", shortTitle: "Bitcoin", description: "Blockchain evidence anchoring", keywords: ["bitcoin", "anchoring", "blockchain", "evidence", "immutable", "merkle"], section: "Platform", portal: "admin", icon: Bitcoin },

  { path: "/halogate-admin/billing", title: "Billing Management", shortTitle: "Billing", description: "Subscription and billing management", keywords: ["billing", "subscription", "invoices", "payment", "pricing"], section: "Finance", portal: "admin", icon: Receipt },
  { path: "/halogate-admin/staff", title: "Staff Management", shortTitle: "Staff", description: "Platform staff and team management", keywords: ["staff", "team", "employees", "management", "hr"], section: "Finance", portal: "admin", icon: Users },
  { path: "/halogate-admin/training-admin", title: "Training Administration", shortTitle: "Training Admin", description: "Manage training content and assignments", keywords: ["training", "admin", "courses", "learning", "certification"], section: "Finance", portal: "admin", icon: GraduationCap },
  { path: "/halogate-admin/profile", title: "Admin Profile", shortTitle: "Profile", description: "Your admin profile settings", keywords: ["profile", "account", "personal", "settings"], section: "Account", portal: "admin", icon: UserCog },
  { path: "/halogate-admin/settings", title: "Platform Settings", shortTitle: "Settings", description: "Platform configuration and settings", keywords: ["settings", "configuration", "preferences", "system"], section: "Account", portal: "admin", icon: Settings },
];

const PARTNER_PAGES: PageEntry[] = [
  { path: "/partners/portal", title: "Partner Dashboard", shortTitle: "Dashboard", description: "Partner portal overview", keywords: ["dashboard", "overview", "home", "portal"], section: "Overview", portal: "partner", icon: LayoutDashboard },
  { path: "/partners/command-center", title: "Partner Command Center", shortTitle: "Command Center", description: "Partner operational hub", keywords: ["command", "center", "hub"], section: "Overview", portal: "partner", icon: Radio },
  { path: "/partners/clients", title: "My Clients", shortTitle: "Clients", description: "View and manage your clients", keywords: ["clients", "customers", "accounts", "portfolio"], section: "Overview", portal: "partner", icon: Users },

  { path: "/partners/onboarding", title: "Onboarding Checklist", shortTitle: "Onboarding", description: "Client onboarding workflow", keywords: ["onboarding", "checklist", "setup", "new", "client"], section: "Client Management", portal: "partner", icon: ClipboardCheck },
  { path: "/partners/governance-builder", title: "Governance Builder", shortTitle: "Governance", description: "Build governance framework for clients", keywords: ["governance", "builder", "framework", "compliance"], section: "Client Management", portal: "partner", icon: Shield },
  { path: "/partners/client-health", title: "Client Health", shortTitle: "Client Health", description: "Monitor client health and engagement", keywords: ["client", "health", "engagement", "score", "churn"], section: "Client Management", portal: "partner", icon: HeartPulse },
  { path: "/partners/hipaa-readiness", title: "HIPAA Readiness", shortTitle: "HIPAA", description: "HIPAA compliance readiness tracking", keywords: ["hipaa", "healthcare", "readiness", "compliance"], section: "Client Management", portal: "partner", icon: ShieldCheck },
  { path: "/partners/auditor-access", title: "Auditor Access", shortTitle: "Auditor Access", description: "Manage auditor access to client data", keywords: ["auditor", "access", "review", "external"], section: "Client Management", portal: "partner", icon: Eye },
  { path: "/partners/ai-overview", title: "AI Trust Overview", shortTitle: "AI Trust", description: "AI governance for clients", keywords: ["ai", "trust", "governance", "overview"], section: "Client Management", portal: "partner", icon: Lightbulb },
  { path: "/partners/evidence-anchoring", title: "Evidence Anchoring", shortTitle: "Anchoring", description: "Blockchain evidence anchoring for clients", keywords: ["evidence", "anchoring", "blockchain", "bitcoin", "proof"], section: "Client Management", portal: "partner", icon: Bitcoin },

  { path: "/partners/submit-client", title: "Submit Client", shortTitle: "Submit Client", description: "Submit a new client lead", keywords: ["submit", "client", "lead", "new", "referral"], section: "Sales", portal: "partner", icon: Users },
  { path: "/partners/deals", title: "Deal Registration", shortTitle: "Deals", description: "Register and track deals", keywords: ["deals", "registration", "pipeline", "opportunities"], section: "Sales", portal: "partner", icon: Briefcase },
  { path: "/partners/battlecard", title: "Sales Battlecard", shortTitle: "Battlecard", description: "Competitive intelligence and positioning", keywords: ["battlecard", "sales", "competitive", "positioning", "pitch"], section: "Sales", portal: "partner", icon: Target },
  { path: "/partners/demo-access", title: "Demo Access", shortTitle: "Demo Access", description: "Request demo environment access", keywords: ["demo", "access", "sandbox", "trial", "preview"], section: "Sales", portal: "partner", icon: Eye },
  { path: "/partners/demo-sandbox", title: "Demo Sandbox", shortTitle: "Sandbox", description: "Interactive demo environment", keywords: ["demo", "sandbox", "interactive", "try"], section: "Sales", portal: "partner", icon: Boxes },
  { path: "/partners/managed-services", title: "Managed Services", shortTitle: "Managed Services", description: "White-label managed services", keywords: ["managed", "services", "white-label", "outsource"], section: "Sales", portal: "partner", icon: Briefcase },

  { path: "/partners/training", title: "Training & Certification", shortTitle: "Training", description: "Partner training and certification program", keywords: ["training", "certification", "courses", "learning", "education"], section: "Enablement", portal: "partner", icon: GraduationCap },
  { path: "/partners/certification", title: "Certification", shortTitle: "Certification", description: "Partner certification status", keywords: ["certification", "certified", "badge", "accreditation"], section: "Enablement", portal: "partner", icon: Award },
  { path: "/partners/resources", title: "Marketing Resources", shortTitle: "Resources", description: "Co-marketing materials and resources", keywords: ["marketing", "resources", "materials", "collateral", "co-marketing"], section: "Enablement", portal: "partner", icon: Star },
  { path: "/partners/docs", title: "Product Documentation", shortTitle: "Docs", description: "Technical product documentation", keywords: ["documentation", "docs", "technical", "api", "reference"], section: "Enablement", portal: "partner", icon: BookOpen },

  { path: "/partners/profitability", title: "Path to Profitability", shortTitle: "Profitability", description: "Revenue and profitability modeling", keywords: ["profitability", "revenue", "profit", "path", "model"], section: "Earnings", portal: "partner", icon: TrendingUp },
  { path: "/partners/commissions", title: "Commissions", shortTitle: "Commissions", description: "Track your commission earnings", keywords: ["commissions", "earnings", "payouts", "revenue", "money"], section: "Earnings", portal: "partner", icon: Coins },
  { path: "/partners/tier", title: "Tier Progress", shortTitle: "Tier", description: "Partner tier status and progression", keywords: ["tier", "progress", "level", "status", "silver", "gold", "platinum"], section: "Earnings", portal: "partner", icon: Award },
  { path: "/partners/mdf", title: "MDF Requests", shortTitle: "MDF", description: "Market development fund requests", keywords: ["mdf", "market", "development", "fund", "budget"], section: "Earnings", portal: "partner", icon: DollarSign },
  { path: "/partners/qbr", title: "QBR Sessions", shortTitle: "QBR", description: "Quarterly business review sessions", keywords: ["qbr", "quarterly", "business", "review", "meeting"], section: "Earnings", portal: "partner", icon: ChartBar },

  { path: "/partners/support", title: "Client Support", shortTitle: "Support", description: "Submit and track support requests", keywords: ["support", "help", "ticket", "issue", "assistance"], section: "Support", portal: "partner", icon: LifeBuoy },
  { path: "/partners/escalations", title: "Escalate Issue", shortTitle: "Escalations", description: "Escalate critical client issues", keywords: ["escalate", "escalation", "critical", "urgent", "priority"], section: "Support", portal: "partner", icon: AlertTriangle },
  { path: "/partners/legal", title: "Agreements & Documents", shortTitle: "Legal", description: "Partner agreements and legal documents", keywords: ["legal", "agreements", "contracts", "nda", "terms"], section: "Legal", portal: "partner", icon: Gavel },
];

const CUSTOMER_PAGES: PageEntry[] = [
  { path: "/dashboard", title: "Today", shortTitle: "Dashboard", description: "Your compliance dashboard", keywords: ["dashboard", "today", "overview", "home"], section: "Essentials", portal: "customer", icon: LayoutDashboard },
  { path: "/compliance-calendar", title: "Action Items", shortTitle: "Action Items", description: "Upcoming compliance deadlines", keywords: ["action", "items", "calendar", "deadlines", "tasks", "todo"], section: "Essentials", portal: "customer", icon: ClipboardCheck },
  { path: "/guidance-center", title: "Health Score", shortTitle: "Health Score", description: "Compliance health and guidance", keywords: ["health", "score", "guidance", "readiness", "maturity"], section: "Essentials", portal: "customer", icon: HeartPulse },

  { path: "/dsar", title: "DSAR Management", shortTitle: "DSAR", description: "Automate the intake, verification, and fulfillment of Data Subject Access Requests across GDPR, NDPA, and CCPA.", keywords: ["dsar", "data", "subject", "access", "request", "privacy"], section: "Privacy & Data", portal: "customer", icon: Users, regulatoryID: "HG-PRIV-DSAR", auditLevel: "High" },
  { path: "/consent-hub", title: "Consent Hub", shortTitle: "Consent", description: "Manage lawful consent records, withdrawal tracking, and preference centers for GDPR Art. 6–7 compliance.", keywords: ["consent", "hub", "management", "records", "opt-in"], section: "Privacy & Data", portal: "customer", icon: CheckCircle2, regulatoryID: "HG-PRIV-CONSENT", auditLevel: "High" },
  { path: "/data-inventory", title: "Data Inventory", shortTitle: "Data Inventory", description: "Map data assets, processing purposes, and cross-border flows for GDPR Art. 30 and NDPA compliance.", keywords: ["data", "inventory", "assets", "mapping", "processing"], section: "Privacy & Data", portal: "customer", icon: Database, regulatoryID: "HG-PRIV-DINV", auditLevel: "Medium" },
  { path: "/pia", title: "Privacy Assessments", shortTitle: "PIA / DPIA", description: "Conduct Data Protection Impact Assessments required under GDPR Art. 35 for high-risk processing activities.", keywords: ["pia", "dpia", "privacy", "impact", "assessment"], section: "Privacy & Data", portal: "customer", icon: FileSearch, regulatoryID: "HG-PRIV-DPIA", auditLevel: "High" },
  { path: "/incident-hub", title: "Incidents & Breach", shortTitle: "Incidents", description: "Manage breach detection, 72-hour GDPR notification workflow, and cross-framework incident response.", keywords: ["incident", "breach", "security", "response", "notification"], section: "Privacy & Data", portal: "customer", icon: AlertTriangle, regulatoryID: "HG-PRIV-BREACH", auditLevel: "Critical" },
  { path: "/ropa-generator", title: "RoPA Generator", shortTitle: "RoPA", description: "Generate GDPR Art. 30 Records of Processing Activities with automated legal basis mapping.", keywords: ["ropa", "record", "processing", "activities", "gdpr"], section: "Privacy & Data", portal: "customer", icon: FileText, regulatoryID: "HG-PRIV-ROPA", auditLevel: "High" },
  { path: "/legal-basis-justification", title: "Legal Basis", shortTitle: "Legal Basis", description: "Document and justify lawful processing grounds under GDPR Art. 6 with balancing test templates.", keywords: ["legal", "basis", "justification", "lawful", "processing"], section: "Privacy & Data", portal: "customer", icon: Scale, regulatoryID: "HG-PRIV-LBASIS", auditLevel: "High" },
  { path: "/data-discovery", title: "Data Discovery", shortTitle: "Discovery", description: "Automated scanning and classification of personal data across your infrastructure.", keywords: ["data", "discovery", "automated", "scan", "find"], section: "Privacy & Data", portal: "customer", icon: Search, regulatoryID: "HG-PRIV-DISC", auditLevel: "Medium" },
  { path: "/privacy-notices", title: "Privacy Notices", shortTitle: "Notices", description: "Draft and manage transparent privacy notices for GDPR Art. 13–14 information obligations.", keywords: ["privacy", "notices", "policy", "statement"], section: "Privacy & Data", portal: "customer", icon: FileText, regulatoryID: "HG-PRIV-NOTICE", auditLevel: "Medium" },
  { path: "/whistleblower", title: "Whistleblower Channel", shortTitle: "Whistleblower", description: "Secure anonymous reporting channel for compliance concerns and regulatory violations.", keywords: ["whistleblower", "anonymous", "reporting", "channel"], section: "Privacy & Data", portal: "customer", icon: MessageSquare, regulatoryID: "HG-PRIV-WHISTLE", auditLevel: "High" },

  { path: "/enterprise-controls", title: "Controls Library", shortTitle: "Controls", description: "Manage security and privacy controls mapped to ISO 27001 Annex A, DORA, and SOC 2 requirements.", keywords: ["controls", "library", "security", "privacy", "measures"], section: "Security & Controls", portal: "customer", icon: Shield, regulatoryID: "HG-SEC-CONTROLS", auditLevel: "High" },
  { path: "/security-posture", title: "Security Posture", shortTitle: "Security Posture", description: "Unified security posture assessment across ISO 27001 and DORA ICT risk management frameworks.", keywords: ["security", "posture", "assessment", "overview"], section: "Security & Controls", portal: "customer", icon: ShieldCheck, regulatoryID: "HG-SEC-POSTURE", auditLevel: "Medium" },
  { path: "/vendor-management", title: "Vendor Management", shortTitle: "Vendors", description: "Third-party and operator risk management for POPIA § 19 and DORA Art. 28–44 compliance.", keywords: ["vendor", "management", "third-party", "risk", "suppliers"], section: "Security & Controls", portal: "customer", icon: Building2, regulatoryID: "HG-SEC-VENDOR", auditLevel: "High" },
  { path: "/access-control", title: "Access Control", shortTitle: "Access Control", description: "Identity and access management controls aligned with ISO 27001 Annex A.9.", keywords: ["access", "control", "iam", "identity", "permissions"], section: "Security & Controls", portal: "customer", icon: Lock, regulatoryID: "HG-SEC-ACCESS", auditLevel: "High" },
  { path: "/crypto-shredding", title: "Crypto-Shredding", shortTitle: "Crypto-Shred", description: "Cryptographic data erasure for GDPR Art. 17 right-to-erasure compliance with verifiable proof.", keywords: ["crypto", "shredding", "deletion", "erasure", "destroy"], section: "Security & Controls", portal: "customer", icon: Key, regulatoryID: "HG-SEC-CSHRED", auditLevel: "High" },
  { path: "/policies", title: "Policy Library", shortTitle: "Policies", description: "Organizational policy documents and templates for ISO 27001 Cl. 7.5 documentation requirements.", keywords: ["policy", "policies", "library", "documents"], section: "Security & Controls", portal: "customer", icon: FileText, regulatoryID: "HG-GOV-POLICY", auditLevel: "Medium" },
  { path: "/access-reviews", title: "Access Reviews", shortTitle: "Access Reviews", description: "Periodic access recertification campaigns for ISO 27001 Annex A.9.2.5.", keywords: ["access", "reviews", "recertification", "periodic"], section: "Security & Controls", portal: "customer", icon: UserCog, regulatoryID: "HG-SEC-AREV", auditLevel: "Medium" },
  { path: "/vulnerability-management", title: "Vulnerability Management", shortTitle: "Vulnerabilities", description: "Track and remediate vulnerabilities with DORA Art. 24–27 resilience testing alignment.", keywords: ["vulnerability", "management", "cve", "patch", "remediate"], section: "Security & Controls", portal: "customer", icon: AlertTriangle, regulatoryID: "HG-SEC-VULN", auditLevel: "High" },
  { path: "/security-training", title: "Security Training", shortTitle: "Training", description: "Security awareness training programs aligned with ISO 27001 A.7.2.2.", keywords: ["security", "training", "awareness", "phishing"], section: "Security & Controls", portal: "customer", icon: GraduationCap, regulatoryID: "HG-SEC-TRAIN", auditLevel: "Medium" },
  { path: "/physical-security", title: "Physical Security", shortTitle: "Physical Security", description: "Physical security controls aligned with ISO 27001 Annex A.11.", keywords: ["physical", "security", "premises", "badge", "cctv"], section: "Security & Controls", portal: "customer", icon: Lock, regulatoryID: "HG-SEC-PHYS", auditLevel: "Medium" },

  { path: "/audit-workspace-hub", title: "Audit Workspace", shortTitle: "Audit", description: "Unified audit preparation, evidence management, and ISO 27001 Cl. 9.2 internal audit workflows.", keywords: ["audit", "workspace", "preparation", "evidence"], section: "Compliance & Audit", portal: "customer", icon: ClipboardCheck, regulatoryID: "HG-AUD-WORKSPACE", auditLevel: "Critical" },
  { path: "/certification-hub", title: "Certifications", shortTitle: "Certifications", description: "Track ISO 27001, SOC 2, and other certification progress with milestone tracking.", keywords: ["certification", "certifications", "iso", "soc2", "progress"], section: "Compliance & Audit", portal: "customer", icon: Award, regulatoryID: "HG-AUD-CERT", auditLevel: "High" },
  { path: "/evidence-hub", title: "Evidence Hub", shortTitle: "Evidence", description: "Centralized evidence management with blockchain anchoring for tamper-proof audit readiness.", keywords: ["evidence", "hub", "collection", "artifacts", "proof"], section: "Compliance & Audit", portal: "customer", icon: FileBarChart, regulatoryID: "HG-AUD-EVIDENCE", auditLevel: "Critical" },
  { path: "/assessment-hub?tab=gap", title: "Gap Analysis", shortTitle: "Gap Analysis", description: "Identify compliance gaps across frameworks with prioritized remediation plans.", keywords: ["gap", "analysis", "assessment", "compliance", "gaps"], section: "Compliance & Audit", portal: "customer", icon: Target, regulatoryID: "HG-AUD-GAP", auditLevel: "High" },
  { path: "/reports", title: "Reports & Analytics", shortTitle: "Reports", description: "Generate board-ready compliance reports with framework-specific metrics and trend analysis.", keywords: ["reports", "analytics", "reporting", "export", "dashboard"], section: "Compliance & Audit", portal: "customer", icon: FileBarChart, regulatoryID: "HG-AUD-REPORTS", auditLevel: "Medium" },
  { path: "/executive-dashboard", title: "Executive View", shortTitle: "Executive", description: "Board-level compliance posture view with risk heatmaps, financial liability estimates, and certification status.", keywords: ["executive", "board", "overview", "leadership", "c-suite", "cfo"], section: "Compliance & Audit", portal: "customer", icon: Briefcase, regulatoryID: "HG-AUD-EXEC", auditLevel: "Medium" },
  { path: "/compliance-command-center", title: "Command Center", shortTitle: "Command Center", description: "Continuous monitoring, predictive risk radar, auto-mapping inference, integration pulse, policy synthesis, AI evidence agents, cross-pillar drift detection, evidence virtualization, legal hold lifecycle, and admin kill switch.", keywords: ["command", "center", "monitoring", "ccm", "shadow", "auditor", "predictive", "pulse", "mapping", "agents", "drift", "detection", "sentinel", "evidence", "virtualization", "legal", "hold", "retention", "crypto-shred", "kill", "switch", "throttle"], section: "Compliance & Audit", portal: "customer", icon: Briefcase, regulatoryID: "HG-AUD-CMD", auditLevel: "High" },
  { path: "/strategic-resilience", title: "Strategic Resilience Hub", shortTitle: "Resilience", description: "DORA-grade operational resilience with scenario simulation, zero-knowledge compliance attestations, and shadow AI discovery & governance.", keywords: ["strategic", "resilience", "dora", "operational", "stress", "test", "scenario", "simulator", "zk", "zero-knowledge", "attestation", "proof", "shadow", "ai", "governance", "discovery", "interceptor", "business-continuity"], section: "Compliance & Audit", portal: "customer", icon: Shield, regulatoryID: "HG-AUD-RESILIENCE", auditLevel: "Critical" },
  { path: "/ai-verification-hub", title: "AI Verification Hub", shortTitle: "AI Verification", description: "Triple-Lock Verification Architecture — deterministic guardrails, cross-model peer review, human-in-the-loop approval, explainable AI reasoning, verification sandbox, algorithmic impact assessments, multi-sig evidence anchoring, dual-staged validation engine, provenance metadata standard, cross-framework regulatory regression testing, and three-tier ValidationGate evidence pipeline.", keywords: ["verification", "triple-lock", "explainable", "xai", "sandbox", "algorithmic", "impact", "multi-sig", "anchoring", "ai", "trust", "guardrail", "dual-validation", "provenance", "regression", "schema", "adversarial", "validation-gate", "three-tier", "bitcoin", "anchor"], section: "Compliance & Audit", portal: "customer", icon: Shield, regulatoryID: "HG-AUD-VERIFY", auditLevel: "Critical" },
  { path: "/rcsa", title: "RCSA", shortTitle: "RCSA", description: "Risk and Control Self-Assessment with ISO 27001 Cl. 6.1.2 risk evaluation methodology.", keywords: ["rcsa", "risk", "control", "self-assessment"], section: "Compliance & Audit", portal: "customer", icon: ClipboardCheck, regulatoryID: "HG-AUD-RCSA", auditLevel: "Medium" },
  { path: "/sox-compliance", title: "SOX Compliance", shortTitle: "SOX", description: "Sarbanes-Oxley internal controls over financial reporting (ICFR) management.", keywords: ["sox", "sarbanes", "oxley", "financial", "controls"], section: "Compliance & Audit", portal: "customer", icon: Landmark, regulatoryID: "HG-AUD-SOX", auditLevel: "Critical" },
  { path: "/benchmarks", title: "Benchmarks", shortTitle: "Benchmarks", description: "Compare compliance posture against industry peers and framework maturity benchmarks.", keywords: ["benchmarks", "industry", "comparison", "peers"], section: "Compliance & Audit", portal: "customer", icon: BarChart3, regulatoryID: "HG-AUD-BENCH", auditLevel: "Low" },
  { path: "/iso-gap-analysis", title: "ISO Gap Analysis", shortTitle: "ISO Gaps", description: "ISO 27001 Annex A gap analysis with control implementation tracking.", keywords: ["iso", "gap", "analysis", "27001"], section: "Compliance & Audit", portal: "customer", icon: Target, regulatoryID: "HG-AUD-ISOGAP", auditLevel: "High" },
  { path: "/healthcare-governance", title: "Healthcare Governance", shortTitle: "Healthcare", description: "HIPAA compliance with ePHI inventory, OCR audit simulation, and breach management.", keywords: ["healthcare", "governance", "hipaa", "medical"], section: "Compliance & Audit", portal: "customer", icon: HeartPulse, regulatoryID: "HG-HC-GOV", auditLevel: "Critical" },

  { path: "/blockchain-hub", title: "Blockchain Hub", shortTitle: "Blockchain", description: "Web3 compliance monitoring with MiCA CASP authorization and DeFi protocol oversight.", keywords: ["blockchain", "hub", "web3", "crypto", "defi"], section: "Blockchain & Web3", portal: "customer", icon: Link2, regulatoryID: "HG-WEB3-CHAIN", auditLevel: "High" },
  { path: "/mica-dora-hub", title: "MiCA & DORA", shortTitle: "MiCA/DORA", description: "EU crypto regulation compliance — MiCA Art. 6 white paper verification and DORA ICT resilience.", keywords: ["mica", "dora", "eu", "crypto", "regulation", "markets"], section: "Blockchain & Web3", portal: "customer", icon: Landmark, regulatoryID: "HG-WEB3-MICADORA", auditLevel: "Critical" },
  { path: "/travel-rule", title: "Travel Rule", shortTitle: "Travel Rule", description: "FATF Recommendation 16 compliance for virtual asset transfer information sharing.", keywords: ["travel", "rule", "fatf", "wire", "transfer"], section: "Blockchain & Web3", portal: "customer", icon: Globe, regulatoryID: "HG-WEB3-TRAVEL", auditLevel: "High" },
  { path: "/smart-contract-audit", title: "Smart Contract Audits", shortTitle: "Smart Contracts", description: "Smart contract security audit tracking and vulnerability remediation.", keywords: ["smart", "contract", "audit", "solidity", "security"], section: "Blockchain & Web3", portal: "customer", icon: Code2, regulatoryID: "HG-WEB3-SMART", auditLevel: "High" },
  { path: "/dao-governance", title: "DAO Governance", shortTitle: "DAO", description: "Decentralized governance compliance with voting transparency and proposal tracking.", keywords: ["dao", "governance", "decentralized", "voting", "proposals"], section: "Blockchain & Web3", portal: "customer", icon: Users, regulatoryID: "HG-WEB3-DAO", auditLevel: "Medium" },
  { path: "/defi-compliance", title: "DeFi Compliance", shortTitle: "DeFi", description: "Decentralized finance protocol compliance monitoring and risk assessment.", keywords: ["defi", "decentralized", "finance", "protocol", "compliance"], section: "Blockchain & Web3", portal: "customer", icon: Coins, regulatoryID: "HG-WEB3-DEFI", auditLevel: "High" },
  { path: "/stablecoin-reserves", title: "Stablecoin Reserves", shortTitle: "Stablecoins", description: "MiCA Art. 36 stablecoin reserve transparency and independent audit verification.", keywords: ["stablecoin", "reserves", "transparency", "backing", "audit"], section: "Blockchain & Web3", portal: "customer", icon: DollarSign, regulatoryID: "HG-WEB3-STABLE", auditLevel: "High" },
  { path: "/proof-of-reserves", title: "Proof of Reserves", shortTitle: "PoR", description: "Cryptographic Merkle tree proof-of-reserves attestations for asset verification.", keywords: ["proof", "reserves", "por", "attestation", "merkle"], section: "Blockchain & Web3", portal: "customer", icon: CheckCircle2, regulatoryID: "HG-WEB3-POR", auditLevel: "High" },
  { path: "/zk-attestation", title: "ZK Attestation", shortTitle: "ZK Proofs", description: "Zero-knowledge compliance proofs for privacy-preserving regulatory verification.", keywords: ["zk", "zero", "knowledge", "attestation", "proof", "privacy"], section: "Blockchain & Web3", portal: "customer", icon: Fingerprint, regulatoryID: "HG-WEB3-ZK", auditLevel: "Medium" },

  { path: "/cross-border-bridge", title: "Cross-Border Market Access Engine", shortTitle: "Bridge Engine", description: "The Infrastructure of Trust — control mappings engine and Bridge Lifecycle pipeline. Select source/target jurisdictions for overlap/conflict/gap analysis, then follow the 4-phase automated bridge: Intelligent Onboarding → Gap-Fill → Evidence Anchoring → Audit Package.", keywords: ["cross-border", "bridge", "corridor", "engine", "market", "access", "jurisdiction", "mapping", "conflict", "gap", "overlap", "evidence", "reusable", "gdpr", "popia", "ndpa", "kenya", "mica", "dora", "ai-act", "iso", "lifecycle", "pipeline", "onboarding", "discovery", "gap-fill", "anchoring", "audit-package", "closed-loop"], section: "Global Markets", portal: "customer", icon: Globe, regulatoryID: "HG-GLOBAL-BRIDGE", auditLevel: "Critical" },
  { path: "/global-market-access", title: "Market Access Hub", shortTitle: "Market Access", description: "Cross-border licensing pathways and jurisdiction mapping for market expansion.", keywords: ["global", "market", "access", "licensing", "jurisdiction", "mesh", "pathway", "bridge"], section: "Global Markets", portal: "customer", icon: Globe, regulatoryID: "HG-GLOBAL-ACCESS", auditLevel: "Medium" },
  { path: "/global-market-access?tab=mesh", title: "Jurisdiction Mesh", shortTitle: "Mesh", description: "US-EU-Africa jurisdiction topology map", keywords: ["jurisdiction", "mesh", "topology", "map", "us", "eu", "africa", "mauritius"], section: "Global Markets", portal: "customer", icon: Network },
  { path: "/global-market-access?tab=pathways", title: "Licensing Pathways", shortTitle: "Pathways", description: "Step-by-step market entry licensing pathways", keywords: ["licensing", "pathways", "mica", "vaitos", "eu", "bridge", "steps"], section: "Global Markets", portal: "customer", icon: Map },
  { path: "/global-market-access?tab=compare", title: "Compare Pathways", shortTitle: "Compare", description: "Side-by-side pathway comparison tool", keywords: ["compare", "comparison", "pathway", "side-by-side", "evaluate"], section: "Global Markets", portal: "customer", icon: Map },
  { path: "/global-market-access?tab=africa-bridge", title: "Africa–EU Bridge", shortTitle: "Africa Bridge", description: "Mauritius and South Africa bridge jurisdictions to EU", keywords: ["africa", "eu", "bridge", "mauritius", "south africa", "vaitos", "fsca"], section: "Global Markets", portal: "customer", icon: Globe },
  { path: "/ai-assistant", title: "AI Assistant", shortTitle: "AI Assistant", description: "AI-powered compliance assistant", keywords: ["ai", "assistant", "help", "chat", "ask"], section: "AI & Automation", portal: "customer", icon: Lightbulb },
  { path: "/automation-hub", title: "Automation Hub", shortTitle: "Automation", description: "Compliance automation workflows", keywords: ["automation", "hub", "workflows", "automate"], section: "AI & Automation", portal: "customer", icon: Zap },
  { path: "/integration-hub", title: "Integrations", shortTitle: "Integrations", description: "Connect third-party tools", keywords: ["integrations", "hub", "connect", "api", "tools"], section: "AI & Automation", portal: "customer", icon: Link2 },
  { path: "/regulatory-intelligence", title: "Regulatory Intelligence", shortTitle: "Reg Intel", description: "Track regulatory changes and updates", keywords: ["regulatory", "intelligence", "updates", "changes", "news"], section: "AI & Automation", portal: "customer", icon: Globe },
  { path: "/ai-governance", title: "AI Governance", shortTitle: "AI Governance", description: "AI model governance and oversight", keywords: ["ai", "governance", "model", "oversight", "responsible"], section: "AI & Automation", portal: "customer", icon: ShieldCheck },
  { path: "/knowledge-graph", title: "Knowledge Graph", shortTitle: "Knowledge", description: "Compliance knowledge graph", keywords: ["knowledge", "graph", "ontology", "relationships"], section: "AI & Automation", portal: "customer", icon: Network },
  { path: "/training", title: "Training Portal", shortTitle: "Training", description: "Compliance training courses", keywords: ["training", "portal", "courses", "learning", "education"], section: "AI & Automation", portal: "customer", icon: GraduationCap },
];

export const ALL_PAGES: PageEntry[] = [...ADMIN_PAGES, ...PARTNER_PAGES, ...CUSTOMER_PAGES];

export function getPagesByPortal(portal: PortalType): PageEntry[] {
  return ALL_PAGES.filter((p) => p.portal === portal);
}

export function detectCurrentPortal(path: string): PortalType {
  if (path.startsWith("/halogate-admin")) return "admin";
  if (path.startsWith("/partners")) return "partner";
  return "customer";
}

export function searchPages(
  query: string,
  portal?: PortalType,
  limit: number = 20
): PageEntry[] {
  const normalizedQuery = query.toLowerCase().trim();
  if (!normalizedQuery) return [];

  const pages = portal ? getPagesByPortal(portal) : ALL_PAGES;
  const terms = normalizedQuery.split(/\s+/);

  const scored = pages.map((page) => {
    let score = 0;
    const titleLower = page.title.toLowerCase();
    const shortLower = page.shortTitle.toLowerCase();
    const descLower = page.description.toLowerCase();

    if (titleLower === normalizedQuery) score += 100;
    if (shortLower === normalizedQuery) score += 90;
    if (titleLower.startsWith(normalizedQuery)) score += 60;
    if (shortLower.startsWith(normalizedQuery)) score += 55;

    for (const term of terms) {
      if (titleLower.includes(term)) score += 30;
      if (shortLower.includes(term)) score += 25;
      if (descLower.includes(term)) score += 15;
      if (page.keywords.some((k) => k.startsWith(term))) score += 20;
      if (page.keywords.some((k) => k.includes(term))) score += 10;
      if (page.section.toLowerCase().includes(term)) score += 5;
    }

    return { page, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.page);
}

export function getPageSections(portal: PortalType): string[] {
  const pages = getPagesByPortal(portal);
  const sections = new Set(pages.map((p) => p.section));
  return Array.from(sections);
}

export function getPageByPath(path: string): PageEntry | undefined {
  const cleanPath = path.split("?")[0];
  return ALL_PAGES.find((p) => p.path.split("?")[0] === cleanPath);
}
