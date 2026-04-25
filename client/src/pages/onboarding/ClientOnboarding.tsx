import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link } from "wouter";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Check,
  ArrowRight,
  ArrowLeft,
  Building2,
  Shield,
  FileCheck,
  Users,
  Loader2,
  PartyPopper,
  AlertTriangle,
  XCircle,
  Scale,
  Plus,
  Trash2,
  Mail,
  HelpCircle,
  FileText,
  ChevronDown,
  BookOpen,
  Bot,
  Zap,
  Compass,
  Target,
  TrendingUp,
  Award,
  Briefcase,
  Cpu,
  ChevronRight,
  Globe,
  Bell,
  Sparkles,
  Star,
  Rocket,
  Wand2,
  CheckCircle2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ROLE_ACCESS_MATRIX, isShadowRole } from "@shared/roleAccessMatrix";
import type { ClientOnboardingChecklist } from "@shared/schema-onboarding";
import confetti from "canvas-confetti";
import { useMissionControlPreferences } from "@/hooks/useMissionControlPreferences";
import { featureRegistry } from "@/lib/featureRegistry";
import {
  PremiumCard,
  PremiumCardContent,
  PremiumCardHeader,
  PremiumCardTitle,
  PremiumCardDescription,
} from "@/components/ui/premium/PremiumCard";
import { cn } from "@/lib/utils";
import { GlassyProgress } from "@/components/ui/premium/GlassyProgress";
import { getRiskTextColor } from "@/lib/colorUtils";

// ─── Constants ────────────────────────────────────────────────────────────────

const INDUSTRIES = [
  "Banking & Financial Services",
  "Insurance",
  "Pharmaceuticals & Biotech",
  "Aerospace & Defense",
  "Government & Public Sector",
  "Legal Services",
  "Manufacturing",
  "Healthcare & Life Sciences",
  "Energy & Utilities",
  "Telecommunications",
  "Retail & E-Commerce",
  "Education & EdTech",
  "Real Estate",
  "Media & Entertainment",
  "Transportation & Logistics",
  "Hospitality & Tourism",
  "Agriculture",
  "Construction & Engineering",
  "Automotive",
  "Professional Services (Consulting)",
  "Non-Profit",
  "Digital Asset Exchange (CEX)",
  "Decentralized Exchange (DEX)",
  "Custody & Wallet Provider",
  "NFT Marketplace",
  "DeFi Protocol",
  "Layer 1/2 Blockchain Protocol",
  "Smart Contract Auditor",
  "VASP (Virtual Asset Service Provider)",
  "Stablecoin Issuer",
  "DAO (Decentralized Autonomous Org)",
  "Web3 Infrastructure",
  "Crypto Payment Processor",
  "Gaming & Metaverse (Social/Web3)",
  "Digital Identity (DID)",
  "Supply Chain (Blockchain-enabled)",
  "SaaS & Cloud Services",
  "Cybersecurity",
];

const ORG_TYPES = [
  {
    value: "traditional_enterprise",
    label: "Traditional Enterprise",
    icon: Briefcase,
    description:
      "Established business in finance, healthcare, tech, manufacturing, or another regulated industry.",
    hint: "SOC 2, ISO 27001, HIPAA, PCI DSS — your path to customer trust and audit readiness.",
  },
  {
    value: "digital_asset",
    label: "Digital Asset / Crypto-Native",
    icon: Cpu,
    description:
      "Exchange, DeFi protocol, stablecoin issuer, VASP, or other blockchain-native business.",
    hint: "MiCA, DORA, FSCA, FinCEN — your path to regulatory authorization and market access.",
  },
  {
    value: "hybrid",
    label: "Hybrid (Both)",
    icon: TrendingUp,
    description: "Traditional financial institution or tech company expanding into digital assets.",
    hint: "You need both enterprise and crypto-native compliance tracks. We cover both.",
  },
];

const COMPANY_SIZES = [
  { value: "1-10", label: "1-10 employees" },
  { value: "11-50", label: "11-50 employees" },
  { value: "51-200", label: "51-200 employees" },
  { value: "201-1000", label: "201-1,000 employees" },
  { value: "1001+", label: "1,001+ employees" },
];

const FRAMEWORKS = [
  {
    id: "iso27001",
    label: "ISO 27001",
    description: "Information security management systems",
    category: "security",
  },
  {
    id: "iso27701",
    label: "ISO 27701",
    description: "Privacy Information Management System",
    category: "privacy",
  },
  {
    id: "gdpr",
    label: "GDPR",
    description: "EU General Data Protection Regulation",
    category: "privacy",
  },
  {
    id: "mica",
    label: "MiCA",
    description: "Markets in Crypto-Assets Regulation",
    category: "regulatory",
  },
  {
    id: "soc2",
    label: "SOC 2",
    description: "Service Organization Control 2",
    category: "security",
  },
  {
    id: "hipaa",
    label: "HIPAA",
    description: "Health Insurance Portability and Accountability Act",
    category: "privacy",
  },
  {
    id: "pci_dss",
    label: "PCI DSS",
    description: "Payment Card Industry Data Security Standard",
    category: "security",
  },
  { id: "nist", label: "NIST CSF", description: "Cybersecurity Framework", category: "security" },
  {
    id: "ccpa",
    label: "CCPA/CPRA",
    description: "California Consumer Privacy Act",
    category: "privacy",
  },
  {
    id: "dora",
    label: "DORA",
    description: "Digital Operational Resilience Act",
    category: "regulatory",
  },
  {
    id: "casp_esma",
    label: "CASP/ESMA",
    description: "Crypto-Asset Service Provider Regulation",
    category: "regulatory",
  },
  {
    id: "genius_act",
    label: "GENIUS Act",
    description: "US Stablecoin Regulation Framework",
    category: "financial",
  },
  {
    id: "occ_banking",
    label: "OCC Banking",
    description: "Office of Comptroller of Currency Standards",
    category: "financial",
  },
  {
    id: "ndpa",
    label: "NDPA",
    description: "Nigeria Data Protection Act 2023",
    category: "privacy",
  },
  {
    id: "popia",
    label: "POPIA",
    description: "South Africa Protection of Personal Information Act",
    category: "privacy",
  },
  {
    id: "ke_dpa",
    label: "Kenya DPA",
    description: "Kenya Data Protection Act 2019",
    category: "privacy",
  },
  {
    id: "ng_sec_vasp",
    label: "Nigeria SEC VASP",
    description: "SEC ARIP Registration for Virtual Asset Providers",
    category: "regulatory",
  },
  {
    id: "za_fsca",
    label: "FSCA Crypto",
    description: "South Africa Financial Sector Conduct Authority",
    category: "regulatory",
  },
];

const JURISDICTIONS = [
  { id: "eu", label: "European Union", frameworks: ["gdpr", "mica", "dora", "casp_esma"] },
  {
    id: "us",
    label: "United States",
    frameworks: ["soc2", "hipaa", "ccpa", "nist", "genius_act", "occ_banking"],
  },
  {
    id: "us_enterprise_quickstart",
    label: "US Enterprise Quick-Start (SOC 2, ISO, HIPAA)",
    frameworks: ["soc2", "iso27001", "hipaa", "nist"],
  },
  { id: "uk", label: "United Kingdom", frameworks: ["iso27001", "iso27701", "gdpr"] },
  { id: "singapore", label: "Singapore (MAS)", frameworks: ["iso27001", "iso27701"] },
  { id: "hong_kong", label: "Hong Kong (SFC/HKMA)", frameworks: ["iso27001", "iso27701"] },
  { id: "japan", label: "Japan (FSA/JFSA)", frameworks: ["iso27001", "iso27701"] },
  { id: "australia", label: "Australia (ASIC)", frameworks: ["iso27001", "iso27701"] },
  { id: "brazil", label: "Brazil (CVM)", frameworks: ["iso27001", "gdpr"] },
  { id: "canada", label: "Canada (CSA/OSFI)", frameworks: ["iso27001", "soc2", "iso27701"] },
  { id: "south_korea", label: "South Korea (FSC)", frameworks: ["iso27001", "iso27701"] },
  { id: "uae", label: "UAE (VARA/DFSA)", frameworks: ["iso27001", "casp_esma"] },
  { id: "cayman_islands", label: "Cayman Islands", frameworks: ["iso27001", "occ_banking"] },
  { id: "bermuda", label: "Bermuda (BMA)", frameworks: ["iso27001", "casp_esma"] },
  { id: "nigeria", label: "Nigeria (SEC/NDPC)", frameworks: ["ndpa", "ng_sec_vasp", "iso27001"] },
  {
    id: "south_africa",
    label: "South Africa (FSCA/InfoReg)",
    frameworks: ["popia", "za_fsca", "iso27001"],
  },
  { id: "kenya", label: "Kenya (CBK/ODPC)", frameworks: ["ke_dpa", "iso27001"] },
  { id: "ghana", label: "Ghana (DPC)", frameworks: ["iso27001"] },
];

// ─── Industry Templates (one-click presets) ──────────────────────────────────

interface IndustryTemplate {
  id: string;
  label: string;
  tagline: string;
  icon: React.ElementType;
  accent: string; // tailwind color class fragment, e.g. "primary" | "violet-500"
  apply: (sd: StepData) => StepData;
}

// Defined after StepData interface — see below.

const MATURITY_LEVELS = [
  {
    value: "starting_fresh",
    label: "Starting Fresh",
    description: "No existing compliance program",
  },
  { value: "basic", label: "Basic Program", description: "Some policies and procedures in place" },
  {
    value: "intermediate",
    label: "Intermediate",
    description: "Documented program with regular reviews",
  },
  {
    value: "advanced",
    label: "Advanced",
    description: "Mature program with continuous monitoring",
  },
];

const TARGET_MATURITY_LEVELS = [
  {
    value: "basic",
    label: "Documented Baseline",
    description: "Policies written, key risks identified, basic controls in place.",
  },
  {
    value: "intermediate",
    label: "Audit-Ready Program",
    description: "Documented controls, regular reviews, ready for Type I audit.",
  },
  {
    value: "advanced",
    label: "Continuous Compliance",
    description: "Automated evidence, continuous monitoring, Type II / certification ready.",
  },
  {
    value: "optimized",
    label: "Optimized & Certified",
    description: "Fully certified, board-level reporting, proactive regulatory engagement.",
  },
];

const PRIORITY_AREAS = [
  { value: "Data Protection", help: "Safeguard personal and sensitive data across your systems" },
  { value: "Access Control", help: "Manage who can access systems, data, and resources" },
  { value: "Incident Response", help: "Detect, respond to, and recover from security incidents" },
  { value: "Business Continuity", help: "Keep operations running during disruptions or disasters" },
  { value: "Vendor Management", help: "Assess and monitor third-party risk and compliance" },
  { value: "Asset Management", help: "Track and protect hardware, software, and data assets" },
  { value: "Network Security", help: "Protect network infrastructure from threats and intrusions" },
  { value: "Change Management", help: "Control and document changes to systems and processes" },
  { value: "Audit & Monitoring", help: "Continuously monitor systems and maintain audit trails" },
  { value: "Employee Training", help: "Educate staff on security policies and compliance duties" },
];

const CERTIFICATION_GOALS = [
  {
    id: "soc2_type1",
    label: "SOC 2 Type I",
    category: "enterprise",
    description:
      "Point-in-time audit of your security controls — fastest path to enterprise trust.",
  },
  {
    id: "soc2_type2",
    label: "SOC 2 Type II",
    category: "enterprise",
    description: "12-month operational audit — required by most enterprise procurement teams.",
  },
  {
    id: "iso27001",
    label: "ISO 27001 Certification",
    category: "enterprise",
    description: "International standard for information security management systems.",
  },
  {
    id: "iso27701",
    label: "ISO 27701 Certification",
    category: "enterprise",
    description: "Privacy extension to ISO 27001 — demonstrates GDPR/CCPA alignment.",
  },
  {
    id: "hipaa_attestation",
    label: "HIPAA Attestation",
    category: "enterprise",
    description: "Required for any business handling US protected health information.",
  },
  {
    id: "pci_dss",
    label: "PCI DSS Compliance",
    category: "enterprise",
    description: "Mandatory for businesses storing, processing, or transmitting card data.",
  },
  {
    id: "nist_csf",
    label: "NIST CSF Alignment",
    category: "enterprise",
    description: "Widely required by US federal contractors and financial institutions.",
  },
  {
    id: "fedramp",
    label: "FedRAMP Authorization",
    category: "enterprise",
    description: "Required to sell cloud services to the US federal government.",
  },
  {
    id: "mica_casp",
    label: "MiCA CASP Authorization",
    category: "crypto",
    description: "EU authorization to operate as a Crypto-Asset Service Provider.",
  },
  {
    id: "dora_compliance",
    label: "DORA Compliance",
    category: "crypto",
    description: "EU digital operational resilience requirements for financial entities.",
  },
  {
    id: "fsca_license",
    label: "FSCA License (South Africa)",
    category: "crypto",
    description: "Authorization from South Africa's Financial Sector Conduct Authority.",
  },
  {
    id: "vasp_fincen",
    label: "FinCEN VASP Registration",
    category: "crypto",
    description: "US federal registration as a virtual asset service provider.",
  },
  {
    id: "genius_act",
    label: "GENIUS Act (Stablecoin)",
    category: "crypto",
    description: "US stablecoin compliance framework readiness.",
  },
  {
    id: "gdpr_readiness",
    label: "GDPR Readiness",
    category: "privacy",
    description: "Demonstrate compliance with EU General Data Protection Regulation.",
  },
  {
    id: "ccpa_cpra",
    label: "CCPA/CPRA Compliance",
    category: "privacy",
    description: "California Consumer Privacy Act compliance program.",
  },
  {
    id: "ndpa",
    label: "NDPA Compliance (Nigeria)",
    category: "privacy",
    description: "Nigeria Data Protection Act 2023 compliance.",
  },
];

const BUSINESS_DRIVERS = [
  {
    value: "customer_demand",
    label: "Customer / Procurement Requirement",
    description:
      "Enterprise customers are asking for evidence of compliance before signing contracts.",
  },
  {
    value: "regulatory_mandate",
    label: "Regulatory Mandate",
    description: "A regulator or licensing authority requires this of your business.",
  },
  {
    value: "investor_requirement",
    label: "Investor / Board Requirement",
    description: "Investors or the board have mandated a compliance program as part of growth.",
  },
  {
    value: "market_expansion",
    label: "New Market Entry",
    description: "You're entering a new geography or regulated market segment.",
  },
  {
    value: "incident_response",
    label: "Post-Incident Remediation",
    description: "Responding to a security incident, breach, or audit finding.",
  },
  {
    value: "competitive_differentiation",
    label: "Competitive Differentiation",
    description: "Compliance certifications are a sales advantage in your market.",
  },
  {
    value: "proactive",
    label: "Proactive Program Build",
    description: "Building the right foundation before it becomes urgent.",
  },
];

const RISK_QUESTIONS = [
  { id: "eu_data", question: "Do you process personal data of EU citizens?", riskWeight: 2 },
  {
    id: "blockchain",
    question: "Do you operate blockchain nodes or smart contracts?",
    riskWeight: 2,
  },
  { id: "security_team", question: "Do you have a dedicated security team?", riskWeight: -2 },
  {
    id: "documented_policies",
    question: "Do you currently have documented security policies?",
    riskWeight: -1,
  },
  {
    id: "data_breach",
    question: "Have you experienced a data breach in the past 12 months?",
    riskWeight: 3,
  },
  { id: "third_party", question: "Do you use third-party data processors?", riskWeight: 1 },
  { id: "incident_response", question: "Do you have an incident response plan?", riskWeight: -2 },
];

const EVIDENCE_METHODS = [
  { value: "manual", label: "Manual Upload", description: "Upload evidence documents manually" },
  {
    value: "integration",
    label: "Integration Sync",
    description: "Connect tools for automatic evidence collection",
  },
  {
    value: "hybrid",
    label: "Hybrid",
    description: "Combine manual uploads with automated integrations",
  },
];

const AVAILABLE_INTEGRATIONS = [
  "AWS",
  "Azure",
  "Google Cloud",
  "GitHub",
  "GitLab",
  "Jira",
  "Slack",
  "Microsoft 365",
  "Okta",
  "Datadog",
];

const EVIDENCE_TYPES = [
  "Security Policies",
  "Access Logs",
  "Penetration Test Reports",
  "Vulnerability Scans",
  "Training Records",
  "Incident Reports",
  "Business Continuity Plans",
  "Vendor Assessments",
  "Data Processing Records",
  "Encryption Certificates",
];

const TEAM_ROLES = Object.entries(ROLE_ACCESS_MATRIX)
  .filter(([role]) => !isShadowRole(role) && role !== "reseller")
  .map(([value, detail]) => ({
    value,
    label: (detail as any).label,
    description: (detail as any).description,
  }));

const FRAMEWORK_REQUIRED_DOCUMENTS: Record<string, { name: string; description: string }[]> = {
  iso27001: [
    {
      name: "Information Security Policy",
      description:
        "Your organization's overarching policy defining security objectives and commitments",
    },
    {
      name: "Risk Assessment Report",
      description:
        "Documented analysis of information security risks and how you plan to address them",
    },
    {
      name: "Statement of Applicability (SoA)",
      description:
        "List of all ISO 27001 controls with justification for which are included or excluded",
    },
    {
      name: "Asset Inventory",
      description: "Register of all information assets (systems, data, hardware) and their owners",
    },
    {
      name: "Business Continuity Plan",
      description:
        "Plan for maintaining operations during disruptions such as outages or disasters",
    },
    {
      name: "Access Control Policy",
      description: "Rules defining who can access what systems and data, and how access is granted",
    },
  ],
  soc2: [
    {
      name: "System Description",
      description: "Overview of your system boundaries, components, and how you deliver services",
    },
    {
      name: "Control Descriptions",
      description: "Documentation of each security control you have in place and how it works",
    },
  ],
  gdpr: [
    {
      name: "Privacy Policy / Privacy Notice",
      description: "Public-facing document explaining how you collect and use personal data",
    },
    {
      name: "Data Processing Records (ROPA)",
      description: "Record of all processing activities — what data you collect, why, and how",
    },
  ],
  mica: [
    {
      name: "White Paper / Digital Asset Description",
      description:
        "Detailed description of the digital asset, its technology, and associated risks",
    },
    {
      name: "AML/KYC Policies",
      description:
        "Policies for customer identity verification and anti-money laundering compliance",
    },
  ],
};

const MATURITY_RANK: Record<string, number> = {
  starting_fresh: 0,
  basic: 1,
  intermediate: 2,
  advanced: 3,
  optimized: 4,
};

// ─── Interfaces ───────────────────────────────────────────────────────────────

interface StepData {
  org_profile: {
    companyName: string;
    orgType: string;
    industry: string;
    companySize: string;
    headquarters: string;
    handlesBlockchain: boolean;
    frameworks: string[];
  };
  regulatory_scope: {
    jurisdictions: string[];
    selectedFrameworks: string[];
  };
  compliance_program: {
    maturityLevel: string;
    priorityAreas: string[];
    timeline: string;
  };
  target_state: {
    targetMaturityLevel: string;
    certificationGoals: string[];
    businessDriver: string;
    targetTimeline: string;
  };
  initial_assessment: {
    answers: Record<string, boolean | null>;
  };
  evidence_setup: {
    collectionMethod: string;
    integrations: string[];
    evidenceTypes: string[];
  };
  team_setup: {
    members: { name: string; email: string; role: string }[];
    notifications: { email: boolean; slack: boolean; inApp: boolean };
  };
  workspace_setup: {
    expandedDomains: string[];
    pinnedFeatures: string[];
    notificationsEnabled: boolean;
  };
  meta: {
    appliedTemplate: string | null;
  };
}

interface StepDefinition {
  id: keyof StepData;
  title: string;
  icon: React.ElementType;
  description: string;
  validate: (data: StepData) => string | null;
  render: (
    stepData: StepData,
    update: <K extends keyof StepData>(step: K, field: keyof StepData[K], value: any) => void,
    toggle: <K extends keyof StepData>(step: K, field: keyof StepData[K], item: string) => void,
  ) => React.ReactNode;
}

const STEP_DEFINITIONS: StepDefinition[] = [
  {
    id: "org_profile",
    title: "Organization Profile",
    icon: Building2,
    description:
      "Tell us about your company and industry — this helps us tailor compliance requirements to your business context.",
    validate: ({ org_profile: d }) => {
      if (!d.companyName.trim()) return "Company name is required";
      if (!d.industry) return "Please select an industry";
      if (!d.companySize) return "Please select company size";
      if (!d.orgType) return "Please select your organization type";
      return null;
    },
    render: (sd, update, toggle) => (
      <OrgProfileStep
        data={sd.org_profile}
        update={(f, v) => update("org_profile", f, v)}
        toggle={(f, i) => toggle("org_profile", f, i)}
      />
    ),
  },
  {
    id: "regulatory_scope",
    title: "Regulatory Scoping",
    icon: Scale,
    description:
      "Define which regulations apply to you. Operating in the EU? You need GDPR. Handling crypto? You need MiCA/DORA.",
    validate: ({ regulatory_scope: d }) => {
      if (d.jurisdictions.length === 0) return "Please select at least one jurisdiction";
      if (d.selectedFrameworks.length === 0) return "Please select at least one framework";
      return null;
    },
    render: (sd, update, toggle) => (
      <RegulatoryScopeStep
        data={sd.regulatory_scope}
        orgData={sd.org_profile}
        update={(f, v) => update("regulatory_scope", f, v)}
        toggle={(f, i) => toggle("regulatory_scope", f, i)}
      />
    ),
  },
  {
    id: "compliance_program",
    title: "Compliance Program Setup",
    icon: Shield,
    description: "Describe where your compliance program stands today. This becomes your baseline.",
    validate: ({ compliance_program: d }) => {
      if (!d.maturityLevel) return "Please select your current maturity level";
      if (d.priorityAreas.length === 0) return "Please select at least one priority area";
      if (!d.timeline) return "Please select a timeline";
      return null;
    },
    render: (sd, update, toggle) => (
      <ComplianceProgramStep
        data={sd.compliance_program}
        update={(f, v) => update("compliance_program", f, v)}
        toggle={(f, i) => toggle("compliance_program", f, i)}
      />
    ),
  },
  {
    id: "target_state",
    title: "Compliance Target State",
    icon: Compass,
    description: "Define your certification goals, target maturity, and business driver.",
    validate: ({ target_state: d }) => {
      if (!d.targetMaturityLevel) return "Please select your target maturity level";
      if (d.certificationGoals.length === 0) return "Please select at least one certification goal";
      if (!d.businessDriver) return "Please select your primary business driver";
      if (!d.targetTimeline) return "Please select a target timeline";
      return null;
    },
    render: (sd, update, toggle) => (
      <TargetStateStep
        data={sd.target_state}
        currentMaturity={sd.compliance_program.maturityLevel}
        orgType={sd.org_profile.orgType}
        update={(f, v) => update("target_state", f, v)}
        toggle={(f, i) => toggle("target_state", f, i)}
      />
    ),
  },
  {
    id: "initial_assessment",
    title: "Risk Assessment",
    icon: AlertTriangle,
    description: "Quick assessment of your current compliance posture.",
    validate: ({ initial_assessment: d }) => {
      const answered = Object.values(d.answers).filter((v) => v !== null).length;
      if (answered < RISK_QUESTIONS.length) return "Please answer all risk assessment questions";
      return null;
    },
    render: (sd, update) => (
      <RiskAssessmentStep
        data={sd.initial_assessment}
        update={(f, v) => update("initial_assessment", f, v)}
      />
    ),
  },
  {
    id: "evidence_setup",
    title: "Evidence Setup",
    icon: FileCheck,
    description: "Configure evidence collection channels and your initial evidence library.",
    validate: ({ evidence_setup: d }) => {
      if (!d.collectionMethod) return "Please select an evidence collection method";
      if (d.evidenceTypes.length === 0) return "Please select at least one evidence type";
      return null;
    },
    render: (sd, update, toggle) => (
      <EvidenceSetupStep
        data={sd.evidence_setup}
        update={(f, v) => update("evidence_setup", f, v)}
        toggle={(f, i) => toggle("evidence_setup", f, i)}
      />
    ),
  },
  {
    id: "team_setup",
    title: "Team & Access Setup",
    icon: Users,
    description: "Invite team members and assign compliance roles.",
    validate: () => null,
    render: (sd, update) => (
      <TeamSetupStep data={sd.team_setup} update={(f, v) => update("team_setup", f, v)} />
    ),
  },
  {
    id: "workspace_setup",
    title: "Personalize Workspace",
    icon: Sparkles,
    description: "Pick the domains and features you want front-and-center on your dashboard.",
    validate: () => null,
    render: (sd, update, toggle) => (
      <WorkspaceSetupStep
        data={sd.workspace_setup}
        orgData={sd.org_profile}
        update={(f, v) => update("workspace_setup", f, v)}
        toggle={(f, i) => toggle("workspace_setup", f, i)}
      />
    ),
  },
];

const defaultStepData: StepData = {
  org_profile: {
    companyName: "",
    orgType: "",
    industry: "",
    companySize: "",
    headquarters: "",
    handlesBlockchain: false,
    frameworks: [],
  },
  regulatory_scope: { jurisdictions: [], selectedFrameworks: [] },
  compliance_program: { maturityLevel: "", priorityAreas: [], timeline: "" },
  target_state: {
    targetMaturityLevel: "",
    certificationGoals: [],
    businessDriver: "",
    targetTimeline: "",
  },
  initial_assessment: { answers: {} },
  evidence_setup: { collectionMethod: "", integrations: [], evidenceTypes: [] },
  team_setup: { members: [], notifications: { email: true, slack: false, inApp: true } },
  workspace_setup: {
    expandedDomains: ["audit_workspace"],
    pinnedFeatures: [],
    notificationsEnabled: true,
  },
  meta: { appliedTemplate: null },
};

// ─── Industry Template Definitions ────────────────────────────────────────────

const INDUSTRY_TEMPLATES: IndustryTemplate[] = [
  {
    id: "us_fintech",
    label: "US Fintech / SaaS",
    tagline: "SOC 2 + ISO 27001 + NIST. Customer-procurement ready.",
    icon: Briefcase,
    accent: "primary",
    apply: (sd) => ({
      ...sd,
      org_profile: {
        ...sd.org_profile,
        orgType: "traditional_enterprise",
        handlesBlockchain: false,
        frameworks: ["soc2", "iso27001", "nist"],
      },
      regulatory_scope: {
        jurisdictions: ["us"],
        selectedFrameworks: ["soc2", "iso27001", "nist", "ccpa"],
      },
      compliance_program: {
        ...sd.compliance_program,
        maturityLevel: sd.compliance_program.maturityLevel || "basic",
        priorityAreas: [
          "Access Control",
          "Audit & Monitoring",
          "Vendor Management",
          "Incident Response",
        ],
        timeline: sd.compliance_program.timeline || "6_months",
      },
      target_state: {
        targetMaturityLevel: "intermediate",
        certificationGoals: ["soc2_type1", "iso27001"],
        businessDriver: "customer_demand",
        targetTimeline: "6_months",
      },
      meta: { appliedTemplate: "us_fintech" },
    }),
  },
  {
    id: "crypto_native",
    label: "Crypto Exchange / VASP",
    tagline: "MiCA + DORA + SOC 2. EU & US authorization.",
    icon: Cpu,
    accent: "violet-500",
    apply: (sd) => ({
      ...sd,
      org_profile: {
        ...sd.org_profile,
        orgType: "digital_asset",
        handlesBlockchain: true,
        frameworks: ["mica", "dora", "soc2", "gdpr"],
      },
      regulatory_scope: {
        jurisdictions: ["eu", "us"],
        selectedFrameworks: ["mica", "dora", "soc2", "gdpr", "casp_esma"],
      },
      compliance_program: {
        ...sd.compliance_program,
        maturityLevel: sd.compliance_program.maturityLevel || "starting_fresh",
        priorityAreas: [
          "Data Protection",
          "Access Control",
          "Incident Response",
          "Audit & Monitoring",
        ],
        timeline: sd.compliance_program.timeline || "6_months",
      },
      target_state: {
        targetMaturityLevel: "intermediate",
        certificationGoals: ["mica_casp", "soc2_type1", "dora_compliance"],
        businessDriver: "regulatory_mandate",
        targetTimeline: "6_months",
      },
      workspace_setup: {
        ...sd.workspace_setup,
        expandedDomains: ["market_intelligence", "audit_workspace"],
      },
      meta: { appliedTemplate: "crypto_native" },
    }),
  },
  {
    id: "eu_fintech",
    label: "EU Fintech",
    tagline: "GDPR + DORA + ISO 27001. Built for the single market.",
    icon: Globe,
    accent: "blue-500",
    apply: (sd) => ({
      ...sd,
      org_profile: {
        ...sd.org_profile,
        orgType: "traditional_enterprise",
        handlesBlockchain: false,
        frameworks: ["gdpr", "iso27001", "dora"],
      },
      regulatory_scope: {
        jurisdictions: ["eu"],
        selectedFrameworks: ["gdpr", "iso27001", "dora", "iso27701"],
      },
      compliance_program: {
        ...sd.compliance_program,
        maturityLevel: sd.compliance_program.maturityLevel || "basic",
        priorityAreas: [
          "Data Protection",
          "Vendor Management",
          "Business Continuity",
          "Audit & Monitoring",
        ],
        timeline: sd.compliance_program.timeline || "6_months",
      },
      target_state: {
        targetMaturityLevel: "intermediate",
        certificationGoals: ["gdpr_readiness", "iso27001", "dora_compliance"],
        businessDriver: "regulatory_mandate",
        targetTimeline: "6_months",
      },
      meta: { appliedTemplate: "eu_fintech" },
    }),
  },
  {
    id: "africa_vasp",
    label: "Africa Crypto VASP",
    tagline: "NDPA + POPIA + FSCA + ISO 27001. Cross-border ready.",
    icon: Shield,
    accent: "emerald-500",
    apply: (sd) => ({
      ...sd,
      org_profile: {
        ...sd.org_profile,
        orgType: "digital_asset",
        handlesBlockchain: true,
        frameworks: ["ndpa", "popia", "iso27001"],
      },
      regulatory_scope: {
        jurisdictions: ["nigeria", "south_africa"],
        selectedFrameworks: ["ndpa", "popia", "ng_sec_vasp", "za_fsca", "iso27001"],
      },
      compliance_program: {
        ...sd.compliance_program,
        maturityLevel: sd.compliance_program.maturityLevel || "starting_fresh",
        priorityAreas: [
          "Data Protection",
          "Access Control",
          "Incident Response",
          "Vendor Management",
        ],
        timeline: sd.compliance_program.timeline || "12_months",
      },
      target_state: {
        targetMaturityLevel: "intermediate",
        certificationGoals: ["ndpa", "fsca_license"],
        businessDriver: "regulatory_mandate",
        targetTimeline: "12_months",
      },
      workspace_setup: {
        ...sd.workspace_setup,
        expandedDomains: ["market_intelligence", "audit_workspace"],
      },
      meta: { appliedTemplate: "africa_vasp" },
    }),
  },
  {
    id: "healthcare",
    label: "Healthcare / HealthTech",
    tagline: "HIPAA + SOC 2 + NIST. PHI-handling baseline.",
    icon: Award,
    accent: "rose-500",
    apply: (sd) => ({
      ...sd,
      org_profile: {
        ...sd.org_profile,
        orgType: "traditional_enterprise",
        handlesBlockchain: false,
        frameworks: ["hipaa", "soc2", "nist"],
      },
      regulatory_scope: {
        jurisdictions: ["us"],
        selectedFrameworks: ["hipaa", "soc2", "nist", "iso27001"],
      },
      compliance_program: {
        ...sd.compliance_program,
        maturityLevel: sd.compliance_program.maturityLevel || "basic",
        priorityAreas: [
          "Data Protection",
          "Access Control",
          "Audit & Monitoring",
          "Employee Training",
        ],
        timeline: sd.compliance_program.timeline || "6_months",
      },
      target_state: {
        targetMaturityLevel: "intermediate",
        certificationGoals: ["hipaa_attestation", "soc2_type2"],
        businessDriver: "regulatory_mandate",
        targetTimeline: "6_months",
      },
      meta: { appliedTemplate: "healthcare" },
    }),
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getRiskScore(answers: Record<string, boolean | null>): {
  score: number;
  level: string;
  riskLevel: string;
} {
  let score = 50;
  for (const q of RISK_QUESTIONS) {
    const answer = answers[q.id];
    if (answer === true) score += q.riskWeight * 5;
    else if (answer === false) score -= q.riskWeight * 5;
  }
  score = Math.max(0, Math.min(100, score));
  if (score >= 70) return { score, level: "High Risk", riskLevel: "high" };
  if (score >= 40) return { score, level: "Medium Risk", riskLevel: "medium" };
  return { score, level: "Low Risk", riskLevel: "low" };
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ClientOnboarding() {
  const { toast } = useToast();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [stepData, setStepData] = useState<StepData>(defaultStepData);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [showCelebration, setShowCelebration] = useState(false);
  const { updatePreferences: updateMcPreferences } = useMissionControlPreferences();

  const {
    data: checklist,
    isLoading,
    isError,
    refetch,
  } = useQuery<{
    steps: ClientOnboardingChecklist[];
    overallProgress: number;
    currentStep: string;
  }>({
    queryKey: ["/api/client-onboarding/checklist"],
  });

  const initializeMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/client-onboarding/initialize"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/client-onboarding/checklist"] });
      toast({ title: "Onboarding Started" });
    },
  });

  const completeMutation = useMutation({
    mutationFn: ({ stepId, metadata }: { stepId: string; metadata: any }) =>
      apiRequest("POST", `/api/client-onboarding/steps/${stepId}/complete`, { metadata }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/client-onboarding/checklist"] });
    },
  });

  useEffect(() => {
    if (checklist?.steps) {
      const completed = new Set<number>();
      checklist.steps.forEach((step) => {
        const idx = STEP_DEFINITIONS.findIndex((d) => d.id === step.stepId);
        if (idx >= 0 && step.status === "completed") {
          completed.add(idx);
          if (step.metadata) {
            const key = step.stepId as keyof StepData;
            setStepData((prev) => ({
              ...prev,
              [key]: { ...prev[key], ...(step.metadata as any) },
            }));
          }
        }
      });
      setCompletedSteps(completed);
      if (checklist.currentStep) {
        const idx = STEP_DEFINITIONS.findIndex((d) => d.id === checklist.currentStep);
        if (idx >= 0 && !completed.has(idx)) setCurrentStepIndex(idx);
      }
    }
  }, [checklist]);

  const triggerConfetti = useCallback(() => {
    const duration = 3000;
    const end = Date.now() + duration;
    const frame = () => {
      confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0 } });
      confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1 } });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  }, []);

  const updateStepField = useCallback(
    <K extends keyof StepData>(step: K, field: keyof StepData[K], value: any) => {
      setStepData((prev) => ({ ...prev, [step]: { ...prev[step], [field]: value } }));
    },
    [],
  );

  const toggleArrayItem = useCallback(
    <K extends keyof StepData>(step: K, field: keyof StepData[K], item: string) => {
      setStepData((prev) => {
        const arr = (prev[step] as any)[field] as string[];
        const next = arr.includes(item) ? arr.filter((i: string) => i !== item) : [...arr, item];
        return { ...prev, [step]: { ...prev[step], [field]: next } };
      });
    },
    [],
  );

  const handleNext = async () => {
    const stepDef = STEP_DEFINITIONS[currentStepIndex];
    const error = stepDef.validate(stepData);
    if (error) {
      toast({ title: "Validation Error", description: error, variant: "destructive" });
      return;
    }

    try {
      await completeMutation.mutateAsync({ stepId: stepDef.id, metadata: stepData[stepDef.id] });
      setCompletedSteps((prev) => new Set(prev).add(currentStepIndex));
      if (currentStepIndex < STEP_DEFINITIONS.length - 1) {
        setCurrentStepIndex(currentStepIndex + 1);
      } else {
        // Apply unified workspace prefs atomically so the dashboard is prefilled
        // and the legacy MissionControlSetupWizard popup never triggers.
        try {
          const ws = stepData.workspace_setup;
          updateMcPreferences((prev) => ({
            ...prev,
            expandedDomains: Array.from(
              new Set([...(prev.expandedDomains || []), ...ws.expandedDomains]),
            ),
            pinnedFeatures: Array.from(
              new Set([...(prev.pinnedFeatures || []), ...ws.pinnedFeatures]),
            ),
            welcomeBannerDismissed: true,
          }));
        } catch {
          // non-fatal — dashboard will fall back to defaults
        }
        setShowCelebration(true);
        triggerConfetti();
      }
    } catch (e) {
      // handled in mutation
    }
  };

  const applyTemplate = useCallback(
    (tpl: IndustryTemplate) => {
      setStepData((prev) => tpl.apply(prev));
      toast({
        title: `Applied: ${tpl.label}`,
        description:
          "Pre-filled jurisdictions, frameworks, and goals — review and tweak as you go.",
      });
    },
    [toast],
  );

  const handlePrev = () => {
    if (currentStepIndex > 0) setCurrentStepIndex(currentStepIndex - 1);
  };

  if (isLoading)
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );

  if (isError)
    return (
      <div className="flex items-center justify-center h-full p-8">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <XCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
            <CardTitle>Failed to Load Onboarding</CardTitle>
            <Button onClick={() => refetch()} className="mt-4">
              Retry
            </Button>
          </CardHeader>
        </Card>
      </div>
    );

  const steps = checklist?.steps || [];
  if (steps.length === 0)
    return (
      <div className="flex items-center justify-center h-full p-8">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <Shield className="w-12 h-12 text-primary mx-auto mb-4" />
            <CardTitle>Welcome to Halogate</CardTitle>
            <CardDescription>Let's build your compliance program.</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center mt-4">
            <Button
              onClick={() => initializeMutation.mutate()}
              disabled={initializeMutation.isPending}
            >
              {initializeMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <ArrowRight className="w-4 h-4 mr-2" />
              )}
              Start Setup
            </Button>
          </CardContent>
        </Card>
      </div>
    );

  if (showCelebration)
    return (
      <div className="flex items-center justify-center h-full p-8">
        <Card className="max-w-lg w-full">
          <CardHeader className="text-center">
            <PartyPopper className="w-16 h-16 text-emerald-600 mx-auto mb-4 animate-bounce" />
            <CardTitle className="text-2xl font-black">Setup Complete!</CardTitle>
            <CardDescription>Your compliance program is initialized.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 mt-4">
            <Link href="/dashboard">
              <Button className="w-full" size="lg">
                Go to Dashboard <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );

  const progressPercent = Math.round((completedSteps.size / STEP_DEFINITIONS.length) * 100);
  const isLastStep = currentStepIndex === STEP_DEFINITIONS.length - 1;

  const getRefinedStatus = (stepId: string, isCompleted: boolean) => {
    if (isCompleted) return { label: "PROVISIONED", color: "text-emerald-400" };
    if (currentStepIndex === STEP_DEFINITIONS.findIndex((d) => d.id === stepId))
      return { label: "IN PROGRESS", color: "text-amber-400" };
    return { label: "PENDING", color: "text-muted-foreground/30" };
  };

  return (
    <div className="h-full overflow-auto p-4 md:p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tighter uppercase">Node Provisioning</h1>
            <p className="text-muted-foreground mt-1 font-medium italic">
              Guided platform initialization & framework alignment
            </p>
          </div>
          <Badge
            variant="outline"
            className="bg-primary/5 border-primary/20 text-primary font-black px-3 py-1 text-[10px] tracking-widest uppercase"
          >
            v2.12 Standard
          </Badge>
        </div>

        <PremiumCard className="overflow-hidden border-primary/10">
          <PremiumCardContent className="pt-6">
            <div className="flex items-center justify-between gap-4 mb-3">
              <span className="text-xs font-black uppercase tracking-widest text-muted-foreground/70">
                SYNC PROGRESS
              </span>
              <span className="text-xs font-black text-primary">{progressPercent}%</span>
            </div>
            <GlassyProgress value={progressPercent} className="h-2" />
          </PremiumCardContent>
        </PremiumCard>

        <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-none">
          {STEP_DEFINITIONS.map((step, idx) => {
            const isCompleted = completedSteps.has(idx);
            const isCurrent = idx === currentStepIndex;
            const StepIcon = step.icon;
            const status = getRefinedStatus(step.id, isCompleted);

            return (
              <button
                key={step.id}
                onClick={() => setCurrentStepIndex(idx)}
                className={cn(
                  "flex flex-col gap-2 p-4 rounded-2xl min-w-[160px] border-2 transition-all group relative",
                  isCurrent
                    ? "bg-primary border-primary text-primary-foreground shadow-xl shadow-primary/20 scale-105 z-10"
                    : isCompleted
                      ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-400 hover:border-emerald-500/40"
                      : "bg-muted/30 border-border/50 text-muted-foreground hover:border-border",
                )}
              >
                <div className="flex items-center justify-between w-full">
                  <div
                    className={cn(
                      "p-2 rounded-xl transition-colors",
                      isCurrent ? "bg-white/10" : "bg-muted/50",
                    )}
                  >
                    <StepIcon className="w-5 h-5" />
                  </div>
                  {isCompleted && <Check className="w-4 h-4 text-emerald-400" />}
                </div>
                <div className="text-left mt-2">
                  <p
                    className={cn(
                      "text-xs font-black tracking-tight",
                      isCurrent ? "text-white" : "text-foreground",
                    )}
                  >
                    {step.title}
                  </p>
                  <p
                    className={cn(
                      "text-[9px] font-bold uppercase tracking-widest mt-0.5",
                      isCurrent ? "text-white/70" : status.color,
                    )}
                  >
                    {status.label}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {currentStepIndex === 0 && (
          <IndustryTemplatePicker applied={stepData.meta.appliedTemplate} onApply={applyTemplate} />
        )}

        <PremiumCard glow={true}>
          <PremiumCardHeader className="border-b border-border/50 pb-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20">
                {(() => {
                  const Icon = STEP_DEFINITIONS[currentStepIndex].icon;
                  return <Icon className="w-6 h-6 text-primary" />;
                })()}
              </div>
              <div>
                <PremiumCardTitle className="text-xl font-black tracking-tight">
                  {STEP_DEFINITIONS[currentStepIndex].title}
                </PremiumCardTitle>
                <PremiumCardDescription className="text-sm">
                  {STEP_DEFINITIONS[currentStepIndex].description}
                </PremiumCardDescription>
              </div>
            </div>
          </PremiumCardHeader>
          <PremiumCardContent className="space-y-6 pt-6">
            {STEP_DEFINITIONS[currentStepIndex].render(stepData, updateStepField, toggleArrayItem)}

            <div className="flex items-center justify-between gap-3 pt-6 border-t border-border/50 flex-wrap">
              <Button
                variant="ghost"
                onClick={handlePrev}
                disabled={currentStepIndex === 0 || completeMutation.isPending}
                className="font-bold text-xs uppercase tracking-widest"
              >
                <ArrowLeft className="w-4 h-4 mr-2" /> REVERT
              </Button>
              <Button
                onClick={handleNext}
                disabled={completeMutation.isPending}
                className={cn(
                  "font-black px-8",
                  isLastStep && "bg-emerald-600 hover:bg-emerald-700 text-white",
                )}
              >
                {completeMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : isLastStep ? (
                  <Zap className="w-4 h-4 mr-2" />
                ) : null}
                {isLastStep ? "FINALIZE NODE" : "CONTINUE"}
                {!isLastStep && <ArrowRight className="w-4 h-4 ml-2" />}
              </Button>
            </div>
          </PremiumCardContent>
        </PremiumCard>
      </div>
    </div>
  );
}

// ─── Step Components ─────────────────────────────────────────────────────────

function OrgProfileStep({
  data,
  update,
  toggle,
}: {
  data: StepData["org_profile"];
  update: (f: keyof StepData["org_profile"], v: any) => void;
  toggle: (f: keyof StepData["org_profile"], i: string) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          Organization Type *
        </Label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {ORG_TYPES.map((ot) => {
            const Icon = ot.icon;
            const selected = data.orgType === ot.value;
            return (
              <button
                key={ot.value}
                type="button"
                onClick={() => update("orgType", ot.value)}
                className={cn(
                  "text-left p-4 rounded-2xl border-2 transition-all space-y-2",
                  selected
                    ? "border-primary bg-primary/5 shadow-lg shadow-primary/10"
                    : "border-border/50 bg-muted/20 hover:border-primary/30",
                )}
              >
                <div className="flex items-center gap-2">
                  <Icon
                    className={cn("h-5 w-5", selected ? "text-primary" : "text-muted-foreground")}
                  />
                  <span className="font-black text-sm tracking-tight">{ot.label}</span>
                </div>
                <p className="text-[10px] text-muted-foreground leading-tight">{ot.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label
            htmlFor="companyName"
            className="text-[10px] font-black uppercase tracking-widest text-muted-foreground"
          >
            Entity Name *
          </Label>
          <Input
            id="companyName"
            value={data.companyName}
            onChange={(e) => update("companyName", e.target.value)}
            placeholder="Official Registered Name"
            className="h-11 bg-muted/20 border-border/50"
          />
        </div>
        <div className="space-y-2">
          <Label
            htmlFor="headquarters"
            className="text-[10px] font-black uppercase tracking-widest text-muted-foreground"
          >
            Headquarters
          </Label>
          <Input
            id="headquarters"
            value={data.headquarters}
            onChange={(e) => update("headquarters", e.target.value)}
            placeholder="City, Country"
            className="h-11 bg-muted/20 border-border/50"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
            Operating Sector *
          </Label>
          <Select value={data.industry} onValueChange={(v) => update("industry", v)}>
            <SelectTrigger className="h-11 bg-muted/20 border-border/50">
              <SelectValue placeholder="Select industry" />
            </SelectTrigger>
            <SelectContent>
              {INDUSTRIES.map((ind) => (
                <SelectItem key={ind} value={ind}>
                  {ind}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
            Organization Size *
          </Label>
          <Select value={data.companySize} onValueChange={(v) => update("companySize", v)}>
            <SelectTrigger className="h-11 bg-muted/20 border-border/50">
              <SelectValue placeholder="Select scale" />
            </SelectTrigger>
            <SelectContent>
              {COMPANY_SIZES.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-primary/10">
            <Bot className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-black tracking-tight">Blockchain/Crypto Operations</p>
            <p className="text-[10px] text-muted-foreground">
              Enable specialized Web3 regulatory modules
            </p>
          </div>
        </div>
        <Checkbox
          checked={data.handlesBlockchain}
          onCheckedChange={(checked) => update("handlesBlockchain", !!checked)}
          className="h-5 w-5 rounded-md"
        />
      </div>

      <div className="space-y-3">
        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          Framework Alignment (Initial)
        </Label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {FRAMEWORKS.slice(0, 6).map((fw) => (
            <div key={fw.id} className="flex items-start gap-3 p-3 rounded-xl bg-muted/30">
              <Checkbox
                checked={data.frameworks.includes(fw.id)}
                onCheckedChange={() => toggle("frameworks", fw.id)}
              />
              <div>
                <div className="font-bold text-xs tracking-tight">{fw.label}</div>
                <div className="text-[10px] text-muted-foreground leading-tight">
                  {fw.description}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function RegulatoryScopeStep({
  data,
  update,
  toggle,
}: {
  data: StepData["regulatory_scope"];
  orgData: StepData["org_profile"];
  update: (f: keyof StepData["regulatory_scope"], v: any) => void;
  toggle: (f: keyof StepData["regulatory_scope"], i: string) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          Active Jurisdictions *
        </Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
          {JURISDICTIONS.map((j) => (
            <div
              key={j.id}
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl border transition-all",
                data.jurisdictions.includes(j.id)
                  ? "bg-primary/5 border-primary/20"
                  : "bg-muted/20 border-transparent hover:border-primary/10",
              )}
            >
              <Checkbox
                checked={data.jurisdictions.includes(j.id)}
                onCheckedChange={() => toggle("jurisdictions", j.id)}
              />
              <Label className="cursor-pointer text-xs font-bold">{j.label}</Label>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <Label className="text-sm font-medium text-foreground">
          Select compliance frameworks *
        </Label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {FRAMEWORKS.map((fw) => (
            <div
              key={fw.id}
              className={cn(
                "flex items-start gap-3 p-4 rounded-2xl border transition-all",
                data.selectedFrameworks.includes(fw.id)
                  ? "bg-primary/5 border-primary/20"
                  : "bg-muted/20 border-transparent",
              )}
            >
              <Checkbox
                checked={data.selectedFrameworks.includes(fw.id)}
                onCheckedChange={() => toggle("selectedFrameworks", fw.id)}
                className="mt-1"
              />
              <div>
                <div className="font-black text-sm tracking-tight">{fw.label}</div>
                <div className="text-[10px] text-muted-foreground font-medium italic mt-0.5">
                  {fw.description}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ComplianceProgramStep({
  data,
  update,
  toggle,
}: {
  data: StepData["compliance_program"];
  update: (f: keyof StepData["compliance_program"], v: any) => void;
  toggle: (f: keyof StepData["compliance_program"], i: string) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          Maturity Baseline *
        </Label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {MATURITY_LEVELS.map((level) => (
            <div
              key={level.value}
              onClick={() => update("maturityLevel", level.value)}
              className={cn(
                "p-4 rounded-2xl border-2 transition-all cursor-pointer",
                data.maturityLevel === level.value
                  ? "border-primary bg-primary/5"
                  : "border-border/50 bg-muted/20",
              )}
            >
              <div className="font-black text-sm tracking-tight">{level.label}</div>
              <div className="text-[10px] text-muted-foreground mt-1 leading-tight">
                {level.description}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          Priority Areas *
        </Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {PRIORITY_AREAS.map((area) => (
            <div key={area.value} className="flex items-start gap-3 p-3 rounded-xl bg-muted/30">
              <Checkbox
                checked={data.priorityAreas.includes(area.value)}
                onCheckedChange={() => toggle("priorityAreas", area.value)}
              />
              <div>
                <span className="text-xs font-bold block leading-tight">{area.value}</span>
                <span className="text-[9px] text-muted-foreground block mt-0.5">{area.help}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TargetStateStep({
  data,
  update,
  toggle,
}: {
  data: StepData["target_state"];
  currentMaturity: string;
  orgType: string;
  update: (f: keyof StepData["target_state"], v: any) => void;
  toggle: (f: keyof StepData["target_state"], i: string) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          Target Maturity Level *
        </Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {TARGET_MATURITY_LEVELS.map((m) => (
            <div
              key={m.value}
              onClick={() => update("targetMaturityLevel", m.value)}
              className={cn(
                "p-4 rounded-2xl border-2 transition-all cursor-pointer",
                data.targetMaturityLevel === m.value
                  ? "border-primary bg-primary/5 shadow-lg shadow-primary/10"
                  : "border-border/50 bg-muted/20",
              )}
            >
              <div className="font-black text-sm tracking-tight">{m.label}</div>
              <div className="text-[10px] text-muted-foreground mt-1 leading-tight">
                {m.description}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          Certification Goals *
        </Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
          {CERTIFICATION_GOALS.slice(0, 9).map((cert) => (
            <div
              key={cert.id}
              className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-transparent hover:border-primary/20"
            >
              <Checkbox
                id={`cert-${cert.id}`}
                checked={data.certificationGoals.includes(cert.id)}
                onCheckedChange={() => toggle("certificationGoals", cert.id)}
              />
              <Label htmlFor={`cert-${cert.id}`} className="cursor-pointer text-xs font-bold">
                {cert.label}
              </Label>
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
            Business Driver
          </Label>
          <Select value={data.businessDriver} onValueChange={(v) => update("businessDriver", v)}>
            <SelectTrigger className="h-11 bg-muted/20 border-border/50">
              <SelectValue placeholder="Select driver" />
            </SelectTrigger>
            <SelectContent>
              {BUSINESS_DRIVERS.map((d) => (
                <SelectItem key={d.value} value={d.value}>
                  {d.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
            Timeline
          </Label>
          <Select value={data.targetTimeline} onValueChange={(v) => update("targetTimeline", v)}>
            <SelectTrigger className="h-11 bg-muted/20 border-border/50">
              <SelectValue placeholder="Select timeline" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3_months">3 Months (Aggressive)</SelectItem>
              <SelectItem value="6_months">6 Months (Standard)</SelectItem>
              <SelectItem value="12_months">12 Months (Organic)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}

function RiskAssessmentStep({
  data,
  update,
}: {
  data: StepData["initial_assessment"];
  update: (f: keyof StepData["initial_assessment"], v: any) => void;
}) {
  const setAnswer = (qId: string, value: boolean) =>
    update("answers", { ...data.answers, [qId]: value });
  const risk = getRiskScore(data.answers);
  const allAnswered =
    Object.values(data.answers).filter((v) => v !== null).length === RISK_QUESTIONS.length;

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {RISK_QUESTIONS.map((q, idx) => (
          <div key={q.id} className="p-4 rounded-2xl bg-muted/30 border border-border/50 space-y-3">
            <p className="text-sm font-bold tracking-tight">
              {idx + 1}. {q.question}
            </p>
            <div className="flex gap-2">
              <Button
                variant={data.answers[q.id] === true ? "default" : "outline"}
                size="sm"
                onClick={() => setAnswer(q.id, true)}
                className="font-bold"
              >
                YES
              </Button>
              <Button
                variant={data.answers[q.id] === false ? "default" : "outline"}
                size="sm"
                onClick={() => setAnswer(q.id, false)}
                className="font-bold"
              >
                NO
              </Button>
            </div>
          </div>
        ))}
      </div>
      {allAnswered && (
        <div className="p-5 rounded-2xl bg-primary/5 border border-primary/20 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-3xl font-black">{risk.score}</span>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                Composite Risk Index
              </p>
            </div>
            <Badge
              className={cn(
                "font-black tracking-widest uppercase",
                getRiskTextColor(risk.riskLevel),
              )}
            >
              {risk.level}
            </Badge>
          </div>
          <Progress value={risk.score} className="h-2" />
        </div>
      )}
    </div>
  );
}

function EvidenceSetupStep({
  data,
  update,
  toggle,
}: {
  data: StepData["evidence_setup"];
  update: (f: keyof StepData["evidence_setup"], v: any) => void;
  toggle: (f: keyof StepData["evidence_setup"], i: string) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          Collection Method *
        </Label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {EVIDENCE_METHODS.map((m) => (
            <div
              key={m.value}
              onClick={() => update("collectionMethod", m.value)}
              className={cn(
                "p-4 rounded-2xl border-2 transition-all cursor-pointer text-center",
                data.collectionMethod === m.value
                  ? "border-primary bg-primary/5 shadow-lg shadow-primary/10"
                  : "border-border/50 bg-muted/20",
              )}
            >
              <div className="font-black text-sm tracking-tight">{m.label}</div>
              <div className="text-[10px] text-muted-foreground mt-1 leading-tight">
                {m.description}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
            Cloud Integrations
          </Label>
          <span className="text-[10px] font-bold text-muted-foreground/70">
            Queued for Integration Hub
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {AVAILABLE_INTEGRATIONS.map((intg) => {
            const selected = data.integrations.includes(intg);
            return (
              <button
                key={intg}
                type="button"
                onClick={() => toggle("integrations", intg)}
                data-testid={`integration-card-${intg.toLowerCase().replace(/\s+/g, "-")}`}
                className={cn(
                  "group relative flex flex-col gap-2 p-4 rounded-2xl border-2 text-left transition-all",
                  selected
                    ? "border-primary bg-primary/5 shadow-lg shadow-primary/10"
                    : "border-border/50 bg-muted/20 hover:border-primary/40 hover:bg-muted/40",
                )}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={cn(
                      "w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs uppercase tracking-tight",
                      selected
                        ? "bg-primary text-primary-foreground"
                        : "bg-background text-foreground/70 border border-border/50",
                    )}
                  >
                    {intg.slice(0, 2)}
                  </div>
                  {selected ? (
                    <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                      <CheckCircle2 className="w-3 h-3 text-primary-foreground" />
                    </div>
                  ) : (
                    <div className="w-5 h-5 rounded-full border-2 border-border/50" />
                  )}
                </div>
                <div className="space-y-0.5">
                  <div className="text-xs font-black tracking-tight">{intg}</div>
                  <div className="text-[10px] text-muted-foreground/80">
                    {selected ? "Pending connection" : "Tap to queue"}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        <p className="text-[10px] text-muted-foreground/70 leading-relaxed">
          Selected integrations are queued — finish onboarding, then complete OAuth from the
          Integration Hub.
        </p>
      </div>
    </div>
  );
}

function TeamSetupStep({
  data,
  update,
}: {
  data: StepData["team_setup"];
  update: (f: keyof StepData["team_setup"], v: any) => void;
}) {
  const addMember = () =>
    update("members", [...data.members, { name: "", email: "", role: "viewer" }]);
  const removeMember = (idx: number) =>
    update(
      "members",
      data.members.filter((_, i) => i !== idx),
    );
  const updateMember = (idx: number, field: string, value: string) => {
    const updated = data.members.map((m, i) => (i === idx ? { ...m, [field]: value } : m));
    update("members", updated);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          Governance Team
        </Label>
        <Button variant="outline" size="sm" onClick={addMember} className="font-black text-[10px]">
          <Plus className="w-3 h-3 mr-1" /> ADD NODE
        </Button>
      </div>
      {data.members.map((member, idx) => (
        <div
          key={idx}
          className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_auto] gap-3 p-4 rounded-2xl bg-muted/30 border border-border/50 items-end"
        >
          <div className="space-y-1">
            <Label className="text-[9px] font-black tracking-widest uppercase">Name</Label>
            <Input
              value={member.name}
              onChange={(e) => updateMember(idx, "name", e.target.value)}
              className="h-9 bg-background/50"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[9px] font-black tracking-widest uppercase">Email</Label>
            <Input
              type="email"
              value={member.email}
              onChange={(e) => updateMember(idx, "email", e.target.value)}
              className="h-9 bg-background/50"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[9px] font-black tracking-widest uppercase">Role</Label>
            <Select value={member.role} onValueChange={(v) => updateMember(idx, "role", v)}>
              <SelectTrigger className="h-9 bg-background/50 shadow-none border-none px-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TEAM_ROLES.map((r) => (
                  <SelectItem key={r.value} value={r.value}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => removeMember(idx)}
            className="h-9 w-9 text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      ))}
      <div className="flex gap-4 flex-wrap pt-4">
        {[{ key: "email" as const, label: "Enable Email Sync" }].map((n) => (
          <div
            key={n.key}
            className="flex items-center gap-2 p-3 rounded-xl bg-primary/5 border border-primary/10"
          >
            <Checkbox
              checked={data.notifications[n.key]}
              onCheckedChange={() =>
                update("notifications", {
                  ...data.notifications,
                  [n.key]: !data.notifications[n.key],
                })
              }
            />
            <span className="text-[10px] font-black uppercase tracking-widest">{n.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Industry Template Picker ────────────────────────────────────────────────

function IndustryTemplatePicker({
  applied,
  onApply,
}: {
  applied: string | null;
  onApply: (tpl: IndustryTemplate) => void;
}) {
  return (
    <PremiumCard className="border-primary/20">
      <PremiumCardContent className="p-5 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
            <Wand2 className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-black tracking-tight">
                Quick-start with an industry template
              </h3>
              {applied && (
                <Badge
                  variant="secondary"
                  className="text-[9px] font-black uppercase tracking-widest"
                  data-testid="badge-applied-template"
                >
                  Applied
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              One click pre-fills jurisdictions, frameworks, priority areas, and certification
              goals. Keep editing — nothing is locked.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {INDUSTRY_TEMPLATES.map((tpl) => {
            const Icon = tpl.icon;
            const active = applied === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onApply(tpl)}
                data-testid={`button-template-${tpl.id}`}
                className={cn(
                  "group flex items-start gap-3 p-3 rounded-xl border-2 text-left transition-all",
                  active
                    ? "border-primary bg-primary/5 shadow-md shadow-primary/10"
                    : "border-border/50 bg-muted/20 hover:border-primary/40 hover:bg-muted/40",
                )}
              >
                <div
                  className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "bg-background border border-border/50 text-foreground/70",
                  )}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-black tracking-tight">{tpl.label}</div>
                  <div className="text-[10px] text-muted-foreground/80 leading-snug mt-0.5">
                    {tpl.tagline}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </PremiumCardContent>
    </PremiumCard>
  );
}

// ─── Workspace Setup Step (merged Mission Control wizard) ─────────────────────

function WorkspaceSetupStep({
  data,
  orgData,
  update,
  toggle,
}: {
  data: StepData["workspace_setup"];
  orgData: StepData["org_profile"];
  update: (f: keyof StepData["workspace_setup"], v: any) => void;
  toggle: (f: keyof StepData["workspace_setup"], i: string) => void;
}) {
  const allFeatures = featureRegistry;
  const visibleDomains = Array.from(new Set(allFeatures.map((f) => f.domain)));
  const showBlockchain = orgData.handlesBlockchain;

  // Recommended pins based on org profile
  const recommendedDomains: string[] = showBlockchain
    ? ["audit_workspace", "market_intelligence", "sovereign_data"]
    : ["audit_workspace", "sovereign_data", "tprm_hub"];
  const recommended = allFeatures.filter((f) => recommendedDomains.includes(f.domain)).slice(0, 8);

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-2xl bg-primary/5 border border-primary/15 flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-sm font-black tracking-tight">Make Mission Control feel like home</p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Pin the features you use daily and choose which domains expand by default. You can
            always change this later from the dashboard.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          Expanded Domains
        </Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {visibleDomains.map((d) => {
            const checked = data.expandedDomains.includes(d);
            const label = d
              .split("_")
              .map((s) => s[0].toUpperCase() + s.slice(1))
              .join(" ");
            const count = allFeatures.filter((f) => f.domain === d).length;
            return (
              <button
                key={d}
                type="button"
                onClick={() => toggle("expandedDomains", d)}
                data-testid={`toggle-domain-${d}`}
                className={cn(
                  "flex items-center justify-between p-3 rounded-xl border-2 text-left transition-all",
                  checked
                    ? "border-primary bg-primary/5"
                    : "border-border/50 bg-muted/20 hover:border-primary/40",
                )}
              >
                <div>
                  <div className="text-xs font-black tracking-tight">{label}</div>
                  <div className="text-[10px] text-muted-foreground">{count} features</div>
                </div>
                <Checkbox checked={checked} className="pointer-events-none" />
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
            Pinned Features
          </Label>
          <span className="text-[10px] font-bold text-muted-foreground/70">
            {data.pinnedFeatures.length} selected
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {recommended.map((f) => {
            const checked = data.pinnedFeatures.includes(f.id);
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => toggle("pinnedFeatures", f.id)}
                data-testid={`toggle-feature-${f.id}`}
                className={cn(
                  "flex items-start gap-3 p-3 rounded-xl border-2 text-left transition-all",
                  checked
                    ? "border-primary bg-primary/5"
                    : "border-border/50 bg-muted/20 hover:border-primary/40",
                )}
              >
                <Star
                  className={cn(
                    "w-4 h-4 shrink-0 mt-0.5",
                    checked ? "fill-primary text-primary" : "text-muted-foreground/50",
                  )}
                />
                <div className="min-w-0">
                  <div className="text-xs font-black tracking-tight truncate">
                    {f.shortTitle || f.title}
                  </div>
                  <div className="text-[10px] text-muted-foreground/80 leading-snug line-clamp-2">
                    {f.description}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border/50">
        <Bell className="w-4 h-4 text-primary" />
        <div className="flex-1">
          <div className="text-xs font-black tracking-tight">Daily compliance digest</div>
          <div className="text-[10px] text-muted-foreground">
            Email summary of risks, gaps, and pending tasks
          </div>
        </div>
        <Checkbox
          checked={data.notificationsEnabled}
          onCheckedChange={(v) => update("notificationsEnabled", !!v)}
          data-testid="checkbox-notifications-enabled"
        />
      </div>
    </div>
  );
}
