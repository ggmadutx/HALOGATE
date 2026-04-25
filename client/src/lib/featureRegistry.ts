import {
  LayoutDashboard,
  FileText,
  Database,
  Key,
  GraduationCap,
  FileCheck,
  Shield,
  AlertTriangle,
  BookOpen,
  Workflow,
  Bot,
  Brain,
  Rocket,
  Activity,
  ClipboardCheck,
  Building2,
  Cookie,
  Target,
  Home,
  FolderOpen,
  Scale,
  Cog,
  PieChart,
  Globe,
  Calendar,
  Link2,
  Users,
  HelpCircle,
  Compass,
  Zap,
  Settings,
  TrendingUp,
  FileCode,
  ClipboardList,
  FileSearch,
  Gavel,
  Siren,
  ShieldCheck,
  Lock,
  UserCheck,
  Fingerprint,
  MapPin,
  Landmark,
  Building,
  FileX,
  BarChart3,
  Laptop,
  Blocks,
  ScrollText,
  Handshake,
  ScanSearch,
  HeartHandshake,
  UserCog,
  Coins,
  ImageIcon,
  Wallet,
  ArrowLeftRight,
  Layers,
  Network,
  FlaskConical,
  Calculator,
  Award,
  Vote,
  MessageSquare,
  ArrowUpCircle,
  Droplet,
  Gift,
  Eye,
  Radio,
  Cpu,
  CheckCircle2,
  Search,
  Mail,
  Route,
  RefreshCw,
  Package,
  Bell,
} from "lucide-react";
import type { FeatureKey } from "@shared/roleAccessMatrix";

export type FeatureDomain =
  | "sovereign_data"
  | "audit_workspace"
  | "market_intelligence"
  | "tprm_hub"
  | "ops_intel"
  | "system_enterprise";

export type FeatureCluster =
  // Sovereign Data Engine
  | "data_engine"
  | "rights_ops"
  | "consent_prefs"
  | "privacy_design"
  | "transparency"
  // Audit-Ready Workspace
  | "evidence_management"
  | "audit_ops"
  | "controls_risk"
  | "cert_journeys"
  | "iso_artifacts"
  | "remediation"
  // Market Access Intelligence
  | "regulatory_mesh"
  | "mica_dora"
  | "blockchain_compliance"
  // TPRM Hub
  | "vendor_ops"
  | "partner_health"
  | "supply_chain"
  // Operations & Intelligence
  | "ops_center"
  | "griot_ai"
  | "ai_gov"
  | "reg_intel"
  // System & Enterprise
  | "enterprise_sec"
  | "system_admin";

export interface Feature {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  url: string;
  icon: any;
  domain: FeatureDomain;
  cluster: FeatureCluster;
  keywords: string[];
  /** Maps to ROLE_ACCESS_MATRIX FeatureKey; if set, role-gating is enforced in FeatureHub */
  roleKey?: FeatureKey;
  premium?: boolean;
  new?: boolean;
  commandActions?: string[];
}

export const featureRegistry: Feature[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // SOVEREIGN DATA ENGINE
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: "data_engine",
    title: "Sovereign Data Engine",
    shortTitle: "Data Engine",
    description: "Unified data inventory, PII discovery, mapping, and automated scanning",
    url: "/sovereign/inventory",
    icon: Database,
    domain: "sovereign_data",
    cluster: "data_engine",
    roleKey: "data_inventory",
    keywords: ["data", "inventory", "pii", "discovery", "mapping", "scanning", "engine"],
    new: true,
  },
  {
    id: "rights_ops",
    title: "Rights Operations",
    shortTitle: "DSARs",
    description: "Automated DSAR management, correction propagation, and retention enforcement",
    url: "/sovereign/rights",
    icon: FileSearch,
    domain: "sovereign_data",
    cluster: "rights_ops",
    roleKey: "dsar_management",
    keywords: ["dsar", "rights", "access", "retention", "gdpr", "ccpa"],
  },
  {
    id: "consent_hub",
    title: "Consent & Preference Hub",
    shortTitle: "Consent",
    description: "Unified cookie, biometric, and preference management center",
    url: "/sovereign/consent",
    icon: CheckCircle2,
    domain: "sovereign_data",
    cluster: "consent_prefs",
    roleKey: "consent_management",
    keywords: ["consent", "cookie", "preferences", "biometric", "opt-in"],
  },
  {
    id: "privacy_design",
    title: "Privacy by Design",
    shortTitle: "Privacy",
    description: "PIA/DPIA assessments, privacy architecture, and linter scans",
    url: "/sovereign/design",
    icon: Shield,
    domain: "sovereign_data",
    cluster: "privacy_design",
    roleKey: "privacy_design",
    keywords: ["pia", "dpia", "design", "architecture", "linter", "privacy"],
  },
  {
    id: "transparency_gateway",
    title: "Transparency Gateway",
    shortTitle: "Gateway",
    description: "Unified public trust center and privacy portal with live compliance status",
    url: "/sovereign/transparency",
    icon: Laptop,
    domain: "sovereign_data",
    cluster: "transparency",
    keywords: ["public", "trust", "portal", "transparency", "gateway"],
    new: true,
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // AUDIT-READY WORKSPACE
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: "evidence_vault",
    title: "Evidence Vault",
    shortTitle: "Vault",
    description: "Cryptographically-secured evidence repository with automated collection pulses",
    url: "/audit/vault",
    icon: FolderOpen,
    domain: "audit_workspace",
    cluster: "evidence_management",
    roleKey: "evidence_vault",
    keywords: ["evidence", "vault", "collection", "hash", "attestation", "blockchain"],
    premium: true,
  },
  {
    id: "audit_manager",
    title: "Audit Manager",
    shortTitle: "Audit",
    description: "Readiness scoring, pre-flight checks, finding management, and package exports",
    url: "/audit/manager",
    icon: Target,
    domain: "audit_workspace",
    cluster: "audit_ops",
    roleKey: "audit_manager",
    keywords: ["audit", "readiness", "score", "checks", "exports", "auditor"],
  },
  {
    id: "controls_risk",
    title: "Controls & Risk Engine",
    shortTitle: "Risk/Controls",
    description: "Unified controls library, risk register, and automated effectiveness testing",
    url: "/audit/risk-controls",
    icon: ShieldCheck,
    domain: "audit_workspace",
    cluster: "controls_risk",
    roleKey: "controls_library",
    keywords: ["controls", "risk", "register", "testing", "soc2", "iso", "gdpr"],
  },
  {
    id: "cert_journeys",
    title: "Certification Journeys",
    shortTitle: "Journeys",
    description: "Guided paths for ISO 27001/27701, SOC 2, HIPAA, and industry certifications",
    url: "/audit/journeys",
    icon: Route,
    domain: "audit_workspace",
    cluster: "cert_journeys",
    roleKey: "certifications",
    keywords: ["iso", "soc2", "hipaa", "certification", "readiness", "journey"],
    premium: true,
  },
  {
    id: "iso_artifacts",
    title: "ISO Artifacts Center",
    shortTitle: "ISO",
    description: "Statement of Applicability (SOA), Management Review, and Clause Mapping",
    url: "/audit/iso",
    icon: ClipboardList,
    domain: "audit_workspace",
    cluster: "iso_artifacts",
    roleKey: "iso27001_gateway",
    keywords: ["soa", "iso", "27001", "clause", "mapping", "review"],
    new: true,
  },
  {
    id: "remediation_hub",
    title: "Remediation Hub",
    shortTitle: "Remediation",
    description: "CAPA tracking, root cause analysis, and automated remediation triggers",
    url: "/audit/remediation",
    icon: AlertTriangle,
    domain: "audit_workspace",
    cluster: "remediation",
    roleKey: "gap_analysis",
    keywords: ["remediation", "capa", "root-cause", "tasks", "fixing"],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // MARKET ACCESS INTELLIGENCE
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: "regulatory_mesh",
    title: "Regulatory Mesh",
    shortTitle: "Mesh",
    description: "Unified jurisdictional rule-base for global licensing and regional compliance",
    url: "/market/mesh",
    icon: Globe,
    domain: "market_intelligence",
    cluster: "regulatory_mesh",
    roleKey: "regulatory_intel",
    keywords: ["mesh", "global", "jurisdiction", "regulatory", "licensing", "filings"],
    new: true,
  },
  {
    id: "mica_dora_hub",
    title: "MiCA & DORA Hub",
    shortTitle: "MiCA/DORA",
    description: "EU digital asset and operational resilience compliance management",
    url: "/market/mica-dora",
    icon: Landmark,
    domain: "market_intelligence",
    cluster: "mica_dora",
    roleKey: "mica_dora",
    keywords: ["mica", "dora", "eu", "casp", "whitepapers", "resilience"],
  },
  {
    id: "blockchain_compliance",
    title: "Blockchain Compliance",
    shortTitle: "Blockchain",
    description: "Travel Rule, VASP operations, and chain-native compliance primitives",
    url: "/market/blockchain",
    icon: Blocks,
    domain: "market_intelligence",
    cluster: "blockchain_compliance",
    roleKey: "blockchain_compliance",
    keywords: ["blockchain", "vasp", "travel-rule", "shredding", "zk", "l2"],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // THIRD-PARTY RISK HUB
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: "vendor_ops",
    title: "Vendor Operations",
    shortTitle: "Vendors",
    description: "Third-party inventory, due diligence, and contract obligation tracking",
    url: "/tprm/vendors",
    icon: Building2,
    domain: "tprm_hub",
    cluster: "vendor_ops",
    roleKey: "vendor_management",
    keywords: ["vendor", "supplier", "third-party", "contract", "baa", "outsourcing"],
  },
  {
    id: "partner_health",
    title: "Partner Health Score",
    shortTitle: "Health",
    description: "Live vulnerability scanning and security rating synchronization for partners",
    url: "/tprm/partners",
    icon: Activity,
    domain: "tprm_hub",
    cluster: "partner_health",
    keywords: ["partner", "health", "vulnerability", "risk", "security", "rating"],
    new: true,
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // OPERATIONS & INTELLIGENCE
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: "ops_center",
    title: "Operations Command Center",
    shortTitle: "Ops Center",
    description: "Unified AI orchestrator, event bus, and automation command center",
    url: "/ops/center",
    icon: Cpu,
    domain: "ops_intel",
    cluster: "ops_center",
    keywords: ["operations", "command", "center", "action", "dispatcher", "automation"],
    new: true,
  },
  {
    id: "griot_ai",
    title: "Griot: The Living Archive",
    shortTitle: "Griot",
    description:
      "Sovereign AI memory and context-aware conversational assistant for compliance automation",
    url: "/ops/griot",
    icon: Bot,
    domain: "ops_intel",
    cluster: "griot_ai",
    keywords: ["assistant", "chat", "griot", "ai", "copilot", "memory", "archive"],
  },
  {
    id: "ai_governance",
    title: "AI Governance Hub",
    shortTitle: "AI Gov",
    description: "EU AI Act compliance, verification architecture, and risk auditing",
    url: "/ops/ai-gov",
    icon: Brain,
    domain: "ops_intel",
    cluster: "ai_gov",
    roleKey: "compliance_frameworks",
    keywords: ["ai", "act", "governance", "verification", "risk"],
  },
  {
    id: "reg_intel",
    title: "Regulatory Intelligence",
    shortTitle: "Reg Intel",
    description: "Monitoring, predictions, and automated knowledge graph synchronization",
    url: "/ops/intel",
    icon: Radio,
    domain: "ops_intel",
    cluster: "reg_intel",
    roleKey: "regulatory_intel",
    keywords: ["intel", "monitoring", "regulatory", "updates", "predictions"],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // SYSTEM & ENTERPRISE
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: "enterprise_security",
    title: "Enterprise Security Hub",
    shortTitle: "Security Hub",
    description: "SOX compliance, BCDR testing, Change Management, and Physical Security",
    url: "/system/security",
    icon: Building,
    domain: "system_enterprise",
    cluster: "enterprise_sec",
    roleKey: "technical_security",
    keywords: ["enterprise", "sox", "bcdr", "change", "physical", "security"],
  },
  {
    id: "system_admin",
    title: "System Administration",
    shortTitle: "System",
    description: "IAM, Roles, Permissions, Billing, and global configuration",
    url: "/system/admin",
    icon: Settings,
    domain: "system_enterprise",
    cluster: "system_admin",
    roleKey: "system_settings",
    keywords: ["iam", "billing", "settings", "admin", "roles"],
  },
  {
    id: "incident_hub",
    title: "Incident Hub",
    shortTitle: "Incidents",
    description: "Unified incident and breach management with automated response",
    url: "/system/incidents",
    icon: Siren,
    domain: "system_enterprise",
    cluster: "enterprise_sec",
    roleKey: "incident_management",
    keywords: ["incident", "breach", "response", "siren"],
  },
];

// Domain metadata
export const domainMeta: Record<
  FeatureDomain,
  { title: string; description: string; icon: any; color: string }
> = {
  sovereign_data: {
    title: "Sovereign Data Engine",
    description: "Integrated data inventory, discovery, and rights operations",
    icon: Database,
    color: "blue",
  },
  audit_workspace: {
    title: "Audit-Ready Workspace",
    description: "Relational evidence graph and certification automation",
    icon: Gavel,
    color: "emerald",
  },
  market_intelligence: {
    title: "Market Access Intelligence",
    description: "Unified regulatory mesh and global compliance bridge",
    icon: Globe,
    color: "cyan",
  },
  tprm_hub: {
    title: "Third-Party Risk Hub",
    description: "Partner health scoring and supply chain compliance",
    icon: Building2,
    color: "amber",
  },
  ops_intel: {
    title: "Operations & Intelligence",
    description: "AI-driven automation, Griot Copilot, and regulatory intel",
    icon: Cpu,
    color: "purple",
  },
  system_enterprise: {
    title: "System & Enterprise",
    description: "Core infrastructure, IAM, and enterprise security controls",
    icon: Settings,
    color: "slate",
  },
};

// Cluster metadata
export const clusterMeta: Record<FeatureCluster, { title: string; domain: FeatureDomain }> = {
  // Sovereign Data
  data_engine: { title: "Data Engine", domain: "sovereign_data" },
  rights_ops: { title: "Rights Operations", domain: "sovereign_data" },
  consent_prefs: { title: "Consent & Preferences", domain: "sovereign_data" },
  privacy_design: { title: "Privacy by Design", domain: "sovereign_data" },
  transparency: { title: "Transparency Gateway", domain: "sovereign_data" },
  // Audit Workspace
  evidence_management: { title: "Evidence Management", domain: "audit_workspace" },
  audit_ops: { title: "Audit Operations", domain: "audit_workspace" },
  controls_risk: { title: "Controls & Risk", domain: "audit_workspace" },
  cert_journeys: { title: "Certification Journeys", domain: "audit_workspace" },
  iso_artifacts: { title: "ISO Artifacts", domain: "audit_workspace" },
  remediation: { title: "Remediation Hub", domain: "audit_workspace" },
  // Market Intelligence
  regulatory_mesh: { title: "Regulatory Mesh", domain: "market_intelligence" },
  mica_dora: { title: "MiCA & DORA", domain: "market_intelligence" },
  blockchain_compliance: { title: "Blockchain Compliance", domain: "market_intelligence" },
  // TPRM Hub
  vendor_ops: { title: "Vendor Operations", domain: "tprm_hub" },
  partner_health: { title: "Partner Health", domain: "tprm_hub" },
  supply_chain: { title: "Supply Chain", domain: "tprm_hub" },
  // Ops & Intel
  ops_center: { title: "Operations Center", domain: "ops_intel" },
  griot_ai: { title: "Griot AI", domain: "ops_intel" },
  ai_gov: { title: "AI Governance", domain: "ops_intel" },
  reg_intel: { title: "Regulatory Intel", domain: "ops_intel" },
  // System & Enterprise
  enterprise_sec: { title: "Enterprise Security", domain: "system_enterprise" },
  system_admin: { title: "System Administration", domain: "system_enterprise" },
};

// Helper functions
export function getFeaturesByDomain(domain: FeatureDomain): Feature[] {
  return featureRegistry.filter((f) => f.domain === domain);
}

export function getFeaturesByCluster(cluster: FeatureCluster): Feature[] {
  return featureRegistry.filter((f) => f.cluster === cluster);
}

export function searchFeatures(query: string): Feature[] {
  const q = query.toLowerCase();
  return featureRegistry.filter(
    (f) =>
      f.title.toLowerCase().includes(q) ||
      f.shortTitle.toLowerCase().includes(q) ||
      f.description.toLowerCase().includes(q) ||
      f.keywords.some((k) => k.includes(q)),
  );
}

export function getNewFeatures(): Feature[] {
  return featureRegistry.filter((f) => f.new);
}

export function getPremiumFeatures(): Feature[] {
  return featureRegistry.filter((f) => f.premium);
}
